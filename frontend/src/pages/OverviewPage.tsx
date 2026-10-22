import React, { useEffect, useState } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { DatasetSummary, NetworkResponse } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { NetworkGraph } from '../components/network/NetworkGraph';
import {
  FileText,
  Users,
  Share2,
  Boxes,
  Tag,
  Play,
  ArrowRight,
  TrendingUp,
  Award,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

export const OverviewPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId, loadSampleDataset } = useDataset();
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [network, setNetwork] = useState<NetworkResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load summary and network data
  useEffect(() => {
    if (!activeDataset) return;
    setIsLoading(true);

    api.getDatasetSummary(activeDataset.id)
      .then(setSummary)
      .catch(console.error);

    // If an analysis exists, fetch its network
    if (activeAnalysisId) {
      api.getNetwork(activeAnalysisId)
        .then(setNetwork)
        .catch(() => setNetwork(null))
        .finally(() => setIsLoading(false));
    } else {
      // Auto-run analysis if first time loading sample
      api.runAnalysis(activeDataset.id)
        .then(res => {
          setActiveAnalysisId(res.analysis_id);
          return api.getNetwork(res.analysis_id);
        })
        .then(setNetwork)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [activeDataset, activeAnalysisId]);

  const handleRunPipeline = async () => {
    if (!activeDataset) return;
    setIsAnalyzing(true);
    try {
      const res = await api.runAnalysis(activeDataset.id);
      setActiveAnalysisId(res.analysis_id);
      const net = await api.getNetwork(res.analysis_id);
      setNetwork(net);
    } catch (err: any) {
      alert(`Pipeline execution failed: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!activeDataset) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-teal-950/60 border border-teal-500/30 flex items-center justify-center mb-4 text-teal-400">
          <Share2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-100">No Dataset Active</h2>
        <p className="text-sm text-slate-400 max-w-md mt-2 mb-6">
          Load our illustrative AI-HRM research publications sample to immediately explore the SNA replication workflow.
        </p>
        <Button onClick={loadSampleDataset} icon={<Play className="w-4 h-4 fill-current" />}>
          Load Sample Dataset (Instant Demo)
        </Button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Publications',
      value: summary?.row_count ?? activeDataset.row_count,
      sub: summary?.year_range ?? 'N/A',
      icon: FileText,
      color: 'text-teal-400',
    },
    {
      title: 'Unique Authors',
      value: network?.stats.unique_authors ?? summary?.unique_authors_count ?? activeDataset.unique_authors_count,
      sub: 'Network nodes (|V|)',
      icon: Users,
      color: 'text-blue-400',
    },
    {
      title: 'Collaboration Edges',
      value: network?.stats.collaboration_edges ?? 0,
      sub: `Density: ${network?.stats.density.toFixed(4) ?? '0.0000'}`,
      icon: Share2,
      color: 'text-purple-400',
    },
    {
      title: 'Communities (Louvain)',
      value: network ? new Set(network.nodes.map(n => n.community_id)).size : 0,
      sub: 'Structural research clusters',
      icon: Boxes,
      color: 'text-amber-400',
    },
    {
      title: 'Total Keywords',
      value: summary?.top_keywords.length ? '25+' : '15+',
      sub: 'Thematic domains',
      icon: Tag,
      color: 'text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight">Research Analytics Dashboard</h1>
            {activeDataset.is_sample && (
              <Badge variant="teal">Illustrative Sample Dataset</Badge>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Replication of Maghsoudi et al. (2023): Social Network Analysis of AI in Human Resource Management.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleRunPipeline}
            isLoading={isAnalyzing}
            icon={<Play className="w-3.5 h-3.5 fill-current" />}
          >
            Re-run Analysis Pipeline
          </Button>
          <Link to="/reports">
            <Button size="sm" variant="secondary" icon={<FileText className="w-3.5 h-3.5" />}>
              Generate Report
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="p-4 bg-slate-900/80 border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">{stat.title}</span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold text-white tracking-tight">
                  {isLoading ? <Skeleton className="w-12 h-7" /> : stat.value}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">{stat.sub}</div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Interactive Network Graph Preview */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 pb-2 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Co-authorship Collaboration Network</h3>
            <p className="text-xs text-slate-400">
              Interactive force-directed graph. Node size = Degree, Color = Detected Community.
            </p>
          </div>
          <Link to="/network" className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 font-medium">
            Full Network Explorer <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {network ? (
          <NetworkGraph
            nodes={network.nodes}
            edges={network.edges}
            height="460px"
          />
        ) : (
          <div className="h-96 flex items-center justify-center">
            <Skeleton className="w-full h-full" />
          </div>
        )}
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Publication Trends */}
        <Card>
          <CardHeader
            title="Publication Trends by Year"
            subtitle="Annual production volume in AI-HRM research literature"
          />
          <div className="h-56 w-full">
            {summary?.publications_by_year ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.publications_by_year}>
                  <XAxis dataKey="year" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  />
                  <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} name="Publications" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="w-full h-full" />
            )}
          </div>
        </Card>

        {/* Most Prolific Authors */}
        <Card>
          <CardHeader
            title="Most Productive Scholars"
            subtitle="Authors with highest publication count in dataset"
            action={
              <Link to="/centrality" className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1">
                View SNA Centralities <ArrowRight className="w-3 h-3" />
              </Link>
            }
          />
          <div className="h-56 w-full">
            {summary?.top_authors ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.top_authors.slice(0, 6)} layout="vertical">
                  <XAxis type="number" stroke="#64748b" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={90} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Publications" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="w-full h-full" />
            )}
          </div>
        </Card>

        {/* Top Keywords */}
        <Card>
          <CardHeader
            title="Dominant Research Keywords"
            subtitle="Most frequent thematic concepts across publications"
            action={
              <Link to="/keywords" className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1">
                Keyword Graph <ArrowRight className="w-3 h-3" />
              </Link>
            }
          />
          <div className="h-56 w-full">
            {summary?.top_keywords ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.top_keywords.slice(0, 6)} layout="vertical">
                  <XAxis type="number" stroke="#64748b" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={120} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Occurrences" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="w-full h-full" />
            )}
          </div>
        </Card>

        {/* Quick Links & Methodology Notice */}
        <Card className="flex flex-col justify-between">
          <div>
            <CardHeader
              title="Methodology Replication Summary"
              subtitle="Analytical pipeline parameters and execution state"
            />
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Co-authorship Graph:</span>
                <span className="font-medium text-emerald-400">Undirected weighted</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Community Detection:</span>
                <span className="font-medium text-blue-400">Louvain Modularity</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Author Ranking Method:</span>
                <span className="font-medium text-amber-400">TOPSIS Multi-Criteria</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Local AI Assistant:</span>
                <span className="font-medium text-teal-400">Ollama / Grounded Fallback</span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
            <Link to="/methodology" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
              Read Base-Paper Methodology Comparison <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/topsis">
              <Button size="sm" variant="primary" icon={<Award className="w-3.5 h-3.5" />}>
                Inspect TOPSIS
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
