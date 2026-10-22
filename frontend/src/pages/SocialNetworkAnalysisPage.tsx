import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { CentralityOverviewResponse, CentralityMetricDetail } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { GitBranch, Download, Info, BarChart2, Award } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

export const SocialNetworkAnalysisPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId } = useDataset();
  const [centralityData, setCentralityData] = useState<CentralityOverviewResponse | null>(null);
  const [selectedKey, setSelectedKey] = useState<'degree' | 'betweenness' | 'closeness' | 'eigenvector'>('degree');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!activeDataset) return;
    setIsLoading(true);

    if (activeAnalysisId) {
      api.getCentrality(activeAnalysisId)
        .then(setCentralityData)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      api.runAnalysis(activeDataset.id)
        .then(res => {
          setActiveAnalysisId(res.analysis_id);
          return api.getCentrality(res.analysis_id);
        })
        .then(setCentralityData)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [activeDataset, activeAnalysisId]);

  if (!centralityData) {
    return <div className="text-center py-20 text-slate-400">Loading SNA Centrality metrics...</div>;
  }

  const activeMetric: CentralityMetricDetail = centralityData[selectedKey];
  const chartData = activeMetric.rankings.slice(0, 10).map(r => ({
    author: r.author.length > 18 ? `${r.author.slice(0, 16)}...` : r.author,
    score: r.score,
  }));

  const metricTabs = [
    { key: 'degree', label: 'Degree Centrality', desc: 'Direct collaboration volume' },
    { key: 'betweenness', label: 'Betweenness Centrality', desc: 'Knowledge brokering & bridge roles' },
    { key: 'closeness', label: 'Closeness Centrality', desc: 'Global information reach' },
    { key: 'eigenvector', label: 'Eigenvector Centrality', desc: 'Connection to influential scholars' },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Social Network Centrality Metrics</h1>
          <p className="text-xs text-slate-400 mt-1">
            Empirical calculation of Degree, Betweenness, Closeness, and Eigenvector centralities across research scholars.
          </p>
        </div>

        {activeAnalysisId && (
          <a href={api.getExportCsvUrl(activeAnalysisId)} download>
            <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />}>
              Export All Centralities (CSV)
            </Button>
          </a>
        )}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {metricTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setSelectedKey(tab.key)}
            className={`text-left p-3.5 rounded-xl border transition-all ${
              selectedKey === tab.key
                ? 'bg-slate-900 border-teal-500/70 shadow-md shadow-teal-950/20'
                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <span className={`text-xs font-bold block ${selectedKey === tab.key ? 'text-teal-400' : 'text-slate-200'}`}>
              {tab.label}
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">{tab.desc}</span>
          </button>
        ))}
      </div>

      {/* Metric Detail Card & Formula */}
      <Card className="border-teal-500/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-2">
            <h3 className="text-base font-bold text-white">{activeMetric.metric_name}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{activeMetric.description}</p>
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-teal-400 block uppercase tracking-wider">
                Research Interpretation:
              </span>
              <p className="text-xs text-slate-400 mt-0.5">{activeMetric.interpretation}</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-center">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">
              Mathematical Formulation
            </span>
            <code className="text-xs font-mono text-teal-300 mt-2 block break-all">
              {activeMetric.mathematical_formula}
            </code>
          </div>
        </div>
      </Card>

      {/* Comparative Chart & Rankings Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top 10 Bar Chart */}
        <Card>
          <CardHeader
            title={`Top Scholars: ${activeMetric.metric_name}`}
            subtitle="Normalized scores for the highest ranked researchers"
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <XAxis type="number" stroke="#64748b" fontSize={11} domain={[0, 'auto']} />
                <YAxis dataKey="author" type="category" stroke="#64748b" fontSize={10} width={100} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  formatter={(val: any) => [Number(val).toFixed(5), 'Centrality Score']}
                />
                <Bar dataKey="score" fill="#14b8a6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Sortable Table */}
        <Card className="flex flex-col">
          <CardHeader
            title="Complete Author Rankings"
            subtitle={`${activeMetric.rankings.length} total scholars evaluated`}
          />
          <div className="flex-1 overflow-y-auto max-h-72 pr-1">
            <table className="w-full text-xs text-left">
              <thead className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800 sticky top-0 bg-slate-900">
                <tr>
                  <th className="py-2 px-3">Rank</th>
                  <th className="py-2 px-3">Author</th>
                  <th className="py-2 px-3">Community</th>
                  <th className="py-2 px-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {activeMetric.rankings.map(r => (
                  <tr key={r.rank} className="hover:bg-slate-800/40 transition">
                    <td className="py-2 px-3 font-semibold text-slate-400">#{r.rank}</td>
                    <td className="py-2 px-3 font-medium text-slate-200">{r.author}</td>
                    <td className="py-2 px-3">
                      <Badge variant="slate" size="sm">Cluster {r.community_id}</Badge>
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-teal-400">
                      {r.score.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
