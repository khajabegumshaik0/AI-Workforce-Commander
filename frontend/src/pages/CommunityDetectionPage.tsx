import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { CommunityResponse, CommunityDetail } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Boxes, Users, Award, Info, Download } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';

export const CommunityDetectionPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId } = useDataset();
  const [commData, setCommData] = useState<CommunityResponse | null>(null);
  const [selectedCommId, setSelectedCommId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!activeDataset) return;
    setIsLoading(true);

    if (activeAnalysisId) {
      api.getCommunities(activeAnalysisId)
        .then(res => {
          setCommData(res);
          if (res.communities.length > 0) setSelectedCommId(res.communities[0].community_id);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      api.runAnalysis(activeDataset.id)
        .then(res => {
          setActiveAnalysisId(res.analysis_id);
          return api.getCommunities(res.analysis_id);
        })
        .then(res => {
          setCommData(res);
          if (res.communities.length > 0) setSelectedCommId(res.communities[0].community_id);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [activeDataset, activeAnalysisId]);

  if (!commData) {
    return <div className="text-center py-20 text-slate-400">Detecting collaboration communities...</div>;
  }

  const pieData = commData.communities.map(c => ({
    name: `Community ${c.community_id}`,
    value: c.author_count,
    color: c.color,
  }));

  const selectedComm = commData.communities.find(c => c.community_id === selectedCommId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white tracking-tight">Community Detection (Louvain)</h1>
            <Badge variant="teal">Modularity Q = {commData.modularity.toFixed(4)}</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Partitions the co-authorship network into structural collaboration clusters optimizing modularity.
          </p>
        </div>

        {activeAnalysisId && (
          <a href={api.getExportCsvUrl(activeAnalysisId)} download>
            <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />}>
              Export Community Assignments (CSV)
            </Button>
          </a>
        )}
      </div>

      {/* Louvain Modularity Explanation Banner */}
      <Card className="bg-slate-900/60 border-slate-800 p-4">
        <div className="flex items-start gap-3 text-xs">
          <Info className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
          <div className="text-slate-300 leading-relaxed">
            <span className="font-semibold text-white">Academic Interpretation: </span>
            A modularity score of <b>Q = {commData.modularity.toFixed(4)}</b> indicates{' '}
            {commData.modularity > 0.3
              ? 'statistically pronounced community division with dense intra-group collaboration and sparse cross-group bridges.'
              : 'moderate clustering with diffuse inter-group collaboration.'}
            These communities represent empirical research collaboration schools rather than formal administrative departments.
          </div>
        </div>
      </Card>

      {/* Community Overview Cards & Pie Chart */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pie Chart Distribution */}
        <Card>
          <CardHeader title="Community Size Breakdown" subtitle="Distribution of scholars across clusters" />
          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  formatter={(val: any) => [`${val} authors`, 'Size']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Communities List */}
        <div className="md:col-span-2 space-y-3">
          {commData.communities.map(c => {
            const isSelected = selectedCommId === c.community_id;
            return (
              <Card
                key={c.community_id}
                className={`cursor-pointer transition-all p-4 ${
                  isSelected ? 'border-teal-500/70 bg-slate-900' : 'hover:border-slate-700'
                }`}
                onClick={() => setSelectedCommId(c.community_id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full inline-block"
                      style={{ backgroundColor: c.color }}
                    />
                    <h4 className="text-sm font-bold text-white">Community {c.community_id}</h4>
                    <span className="text-xs text-slate-400">({c.author_count} scholars)</span>
                  </div>

                  {isSelected && <Badge variant="teal">Selected</Badge>}
                </div>

                <div className="text-xs text-slate-400 mt-2">
                  <span className="font-semibold text-slate-300">Prominent Scholars: </span>
                  {c.key_authors.length > 0
                    ? c.key_authors.map(a => a.author).join(', ')
                    : 'Collaborative authors'}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Selected Community Scholar Detail Table */}
      {selectedComm && (
        <Card>
          <CardHeader
            title={`Scholars in Community ${selectedComm.community_id}`}
            subtitle={`${selectedComm.author_count} members identified through Louvain graph partitioning`}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Scholar Name</th>
                  <th className="py-2.5 px-3">Affiliation / Institution</th>
                  <th className="py-2.5 px-3">Publications in Dataset</th>
                  <th className="py-2.5 px-3 text-right">Subgraph Degree</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {selectedComm.key_authors.map((a, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 font-semibold text-slate-200">{a.author}</td>
                    <td className="py-2.5 px-3 text-slate-400">{a.affiliation || 'Academic Institution'}</td>
                    <td className="py-2.5 px-3 text-slate-300">{a.publication_count}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-teal-400">
                      {a.subgraph_degree} links
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
