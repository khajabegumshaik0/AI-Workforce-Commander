import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { NetworkNode, NetworkResponse } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { NetworkGraph } from '../components/network/NetworkGraph';
import {
  Share2,
  Sliders,
  Users,
  Layers,
  Activity,
  Play,
  RotateCcw,
  Sparkles,
  Search,
} from 'lucide-react';

export const CoauthorshipPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId } = useDataset();
  const [network, setNetwork] = useState<NetworkResponse | null>(null);
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [minCollabs, setMinCollabs] = useState<number>(1);
  const [selectedMetric, setSelectedMetric] = useState<'degree' | 'betweenness' | 'closeness' | 'eigenvector'>('degree');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!activeDataset) return;
    setIsLoading(true);

    if (activeAnalysisId) {
      api.getNetwork(activeAnalysisId)
        .then(setNetwork)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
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

  const handleApplyFilter = async () => {
    if (!activeDataset) return;
    setIsLoading(true);
    try {
      const res = await api.runAnalysis(activeDataset.id, { min_collaborations: minCollabs });
      setActiveAnalysisId(res.analysis_id);
      const net = await api.getNetwork(res.analysis_id);
      setNetwork(net);
    } catch (err: any) {
      alert(`Filtering failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (!activeDataset) {
    return <div className="text-center py-20 text-slate-400">Please select an active dataset.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Co-authorship Network Analysis</h1>
          <p className="text-xs text-slate-400 mt-1">
            Undirected collaboration graph where nodes represent scholars and edges represent co-authored papers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Min collaborations filter */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
            <span className="text-slate-400 font-medium">Min Collaborations:</span>
            <select
              value={minCollabs}
              onChange={e => setMinCollabs(Number(e.target.value))}
              className="bg-transparent text-teal-400 font-semibold focus:outline-none"
            >
              <option value={1} className="bg-slate-900 text-slate-100">≥ 1 paper (All)</option>
              <option value={2} className="bg-slate-900 text-slate-100">≥ 2 papers</option>
              <option value={3} className="bg-slate-900 text-slate-100">≥ 3 papers (Core)</option>
            </select>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleApplyFilter}
            isLoading={isLoading}
            icon={<Sliders className="w-3.5 h-3.5" />}
          >
            Apply Filter
          </Button>
        </div>
      </div>

      {/* Network Topological Statistics Grid */}
      {network && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <Card className="p-3 bg-slate-900/70">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Unique Authors</span>
            <span className="text-xl font-bold text-white mt-0.5 block">{network.stats.unique_authors}</span>
          </Card>
          <Card className="p-3 bg-slate-900/70">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Edges</span>
            <span className="text-xl font-bold text-white mt-0.5 block">{network.stats.collaboration_edges}</span>
          </Card>
          <Card className="p-3 bg-slate-900/70">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Density</span>
            <span className="text-xl font-bold text-teal-400 mt-0.5 block">{network.stats.density.toFixed(4)}</span>
          </Card>
          <Card className="p-3 bg-slate-900/70">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Avg Degree</span>
            <span className="text-xl font-bold text-blue-400 mt-0.5 block">{network.stats.avg_degree.toFixed(2)}</span>
          </Card>
          <Card className="p-3 bg-slate-900/70">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Avg Clustering</span>
            <span className="text-xl font-bold text-purple-400 mt-0.5 block">{network.stats.avg_clustering_coefficient.toFixed(3)}</span>
          </Card>
          <Card className="p-3 bg-slate-900/70">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Largest Component</span>
            <span className="text-xl font-bold text-amber-400 mt-0.5 block">{network.stats.largest_component_size} authors</span>
          </Card>
        </div>
      )}

      {/* Full Network Graph Visualizer */}
      <Card className="p-0 overflow-hidden">
        {network ? (
          <NetworkGraph
            nodes={network.nodes}
            edges={network.edges}
            height="620px"
            selectedMetric={selectedMetric}
            onNodeSelect={setSelectedNode}
          />
        ) : (
          <div className="h-[620px] flex items-center justify-center text-slate-500">
            Loading interactive co-authorship graph...
          </div>
        )}
      </Card>
    </div>
  );
};
