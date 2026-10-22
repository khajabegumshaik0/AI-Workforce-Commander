import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KeywordAnalysisResponse } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Tag, Search, Share2, Layers } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

export const KeywordAnalysisPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId } = useDataset();
  const [keywordData, setKeywordData] = useState<KeywordAnalysisResponse | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!activeDataset) return;
    setIsLoading(true);

    if (activeAnalysisId) {
      api.getKeywords(activeAnalysisId)
        .then(setKeywordData)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      api.runAnalysis(activeDataset.id)
        .then(res => {
          setActiveAnalysisId(res.analysis_id);
          return api.getKeywords(res.analysis_id);
        })
        .then(setKeywordData)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [activeDataset, activeAnalysisId]);

  if (!keywordData) {
    return <div className="text-center py-20 text-slate-400">Constructing keyword co-occurrence network...</div>;
  }

  const filteredPairs = keywordData.strongest_relationships.filter(
    p =>
      p.keyword1.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.keyword2.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const freqChartData = keywordData.frequent_keywords.slice(0, 10).map(k => ({
    keyword: k.keyword.length > 20 ? `${k.keyword.slice(0, 18)}...` : k.keyword,
    frequency: k.frequency,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Keyword Co-occurrence Analysis</h1>
          <p className="text-xs text-slate-400 mt-1">
            Thematic network mapping knowledge domains and conceptual convergence in AI-HRM research.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="teal">{keywordData.total_keywords} Unique Keywords</Badge>
          <Badge variant="blue">{keywordData.edges.length} Co-occurrence Links</Badge>
        </div>
      </div>

      {/* Grid: Frequency Chart & Searchable Relationships */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Keyword Frequency Chart */}
        <Card>
          <CardHeader
            title="Most Frequent Keywords"
            subtitle="Normalized occurrence frequency across publications"
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={freqChartData} layout="vertical">
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="keyword" type="category" stroke="#64748b" fontSize={10} width={120} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                  formatter={(val: any) => [val, 'Occurrences']}
                />
                <Bar dataKey="frequency" fill="#14b8a6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Strongest Relationships Table */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-white">Strongest Co-occurrence Pairs</h3>
              <p className="text-xs text-slate-400">Terms appearing together in the same papers</p>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Filter keywords..."
                value={searchFilter}
                onChange={e => setSearchFilter(e.target.value)}
                className="w-36 pl-7 pr-2.5 py-1 text-xs bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-teal-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-72 pr-1">
            <table className="w-full text-xs text-left">
              <thead className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800 sticky top-0 bg-slate-900">
                <tr>
                  <th className="py-2 px-3">Keyword A</th>
                  <th className="py-2 px-3">Keyword B</th>
                  <th className="py-2 px-3 text-right">Co-occurrences</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredPairs.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2 px-3 font-medium text-slate-200">{p.keyword1}</td>
                    <td className="py-2 px-3 text-slate-300">{p.keyword2}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-teal-400">
                      {p.cooccurrence_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Thematic Clusters Card */}
      <Card>
        <CardHeader
          title="Thematic Convergence Insights"
          subtitle="Observed conceptual intersections in the research corpus"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
            <h4 className="font-bold text-teal-300">Cluster 1: Talent & Recruitment</h4>
            <p className="text-slate-400 leading-relaxed">
              High co-occurrence between <i>talent acquisition</i>, <i>predictive modeling</i>, and <i>deep learning</i> resume screening.
            </p>
          </div>
          <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
            <h4 className="font-bold text-blue-300">Cluster 2: Algorithmic Ethics & Bias</h4>
            <p className="text-slate-400 leading-relaxed">
              Intersection of <i>algorithmic bias</i>, <i>fairness metrics</i>, and <i>performance appraisal</i> transparency.
            </p>
          </div>
          <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
            <h4 className="font-bold text-purple-300">Cluster 3: Social Networks & Analytics</h4>
            <p className="text-slate-400 leading-relaxed">
              Bridging <i>social network analysis</i>, <i>centrality measures</i>, and <i>TOPSIS multi-criteria</i> evaluation.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
