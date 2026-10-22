import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { TopsisResponse, TopsisCriterionConfig } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Award, Sliders, Download, Sparkles, RefreshCw, Layers } from 'lucide-react';

export const TopsisRankingPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId } = useDataset();
  const [topsisData, setTopsisData] = useState<TopsisResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'rankings' | 'matrix'>('rankings');
  const [isCalculating, setIsCalculating] = useState(false);

  // Criteria configuration state
  const [criteria, setCriteria] = useState<TopsisCriterionConfig[]>([
    { criterion_key: 'degree', criterion_name: 'Degree Centrality', weight: 0.25, is_benefit: true },
    { criterion_key: 'betweenness', criterion_name: 'Betweenness Centrality', weight: 0.25, is_benefit: true },
    { criterion_key: 'closeness', criterion_name: 'Closeness Centrality', weight: 0.25, is_benefit: true },
    { criterion_key: 'eigenvector', criterion_name: 'Eigenvector Centrality', weight: 0.25, is_benefit: true },
  ]);

  useEffect(() => {
    if (!activeDataset) return;
    setIsCalculating(true);

    if (activeAnalysisId) {
      api.runTopsis(activeAnalysisId, { criteria })
        .then(setTopsisData)
        .catch(console.error)
        .finally(() => setIsCalculating(false));
    } else {
      api.runAnalysis(activeDataset.id)
        .then(res => {
          setActiveAnalysisId(res.analysis_id);
          return api.runTopsis(res.analysis_id, { criteria });
        })
        .then(setTopsisData)
        .catch(console.error)
        .finally(() => setIsCalculating(false));
    }
  }, [activeDataset, activeAnalysisId]);

  const handleUpdateWeight = (index: number, newWeight: number) => {
    const updated = [...criteria];
    updated[index].weight = Math.max(0.01, newWeight);
    setCriteria(updated);
  };

  const handleToggleBenefit = (index: number) => {
    const updated = [...criteria];
    updated[index].is_benefit = !updated[index].is_benefit;
    setCriteria(updated);
  };

  const handleRecalculate = async () => {
    if (!activeAnalysisId) return;
    setIsCalculating(true);
    try {
      const res = await api.runTopsis(activeAnalysisId, { criteria });
      setTopsisData(res);
    } catch (err: any) {
      alert(`TOPSIS recalculation error: ${err.message}`);
    } finally {
      setIsCalculating(false);
    }
  };

  if (!topsisData) {
    return <div className="text-center py-20 text-slate-400">Computing TOPSIS multi-criteria rankings...</div>;
  }

  const top3 = topsisData.rankings.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">TOPSIS Multi-Criteria Author Ranking</h1>
          <p className="text-xs text-slate-400 mt-1">
            Technique for Order Preference by Similarity to Ideal Solution based on social network centralities.
          </p>
        </div>

        {activeAnalysisId && (
          <a href={api.getExportCsvUrl(activeAnalysisId)} download>
            <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />}>
              Export Rankings CSV
            </Button>
          </a>
        )}
      </div>

      {/* Criteria & Weight Configuration Card */}
      <Card>
        <CardHeader
          title="Analytical Criteria & Relative Weights"
          subtitle="Configure importance weights and benefit/cost directions. Weights are normalized automatically."
          action={
            <Button
              size="sm"
              onClick={handleRecalculate}
              isLoading={isCalculating}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Recalculate TOPSIS
            </Button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          {criteria.map((c, idx) => (
            <div key={c.criterion_key} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">{c.criterion_name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleBenefit(idx)}
                  className={`text-[10px] px-2 py-0.5 rounded font-semibold transition ${
                    c.is_benefit
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-950 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {c.is_benefit ? 'Benefit (+)' : 'Cost (-)'}
                </button>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Weight</span>
                  <span className="font-mono text-teal-400">{c.weight.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1.0"
                  step="0.05"
                  value={c.weight}
                  onChange={e => handleUpdateWeight(idx, parseFloat(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Podium Cards for Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {top3.map((author, index) => {
          const medals = ['text-amber-400 border-amber-500/40', 'text-slate-300 border-slate-500/40', 'text-amber-600 border-amber-700/40'];
          return (
            <Card key={author.author} className={`p-5 text-center relative overflow-hidden ${medals[index]}`}>
              <div className="text-3xl font-extrabold text-teal-400 mb-1">#{author.rank}</div>
              <h4 className="text-base font-bold text-white truncate">{author.author}</h4>
              <div className="text-xs text-slate-400 mt-1">Closeness Coefficient (C_i)</div>
              <div className="text-2xl font-mono font-bold text-white mt-1">
                {author.closeness_score.toFixed(4)}
              </div>
              <div className="flex justify-center gap-3 text-[10px] text-slate-400 mt-3 pt-3 border-t border-slate-800">
                <span>Dist to Best (S+): <b>{author.distance_to_ideal_best.toFixed(3)}</b></span>
                <span>Dist to Worst (S-): <b>{author.distance_to_ideal_worst.toFixed(3)}</b></span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Tab Switcher: Rankings vs Intermediate Matrix */}
      <div className="flex border-b border-slate-800 text-xs font-medium">
        <button
          onClick={() => setActiveTab('rankings')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'rankings'
              ? 'border-teal-500 text-teal-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Author Ranking Table ({topsisData.rankings.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'matrix'
              ? 'border-teal-500 text-teal-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Intermediate Calculation Matrix (Scientific Transparency)
        </button>
      </div>

      {activeTab === 'rankings' ? (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800 bg-slate-900/90">
                <tr>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Scholar Name</th>
                  <th className="py-3 px-4 text-center">Closeness (C_i)</th>
                  <th className="py-3 px-4 text-center">Distance S+ (Best)</th>
                  <th className="py-3 px-4 text-center">Distance S- (Worst)</th>
                  <th className="py-3 px-4 text-right">Degree</th>
                  <th className="py-3 px-4 text-right">Betweenness</th>
                  <th className="py-3 px-4 text-right">Closeness</th>
                  <th className="py-3 px-4 text-right">Eigenvector</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {topsisData.rankings.map(r => (
                  <tr key={r.rank} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-4 font-bold text-teal-400">#{r.rank}</td>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-200">{r.author}</td>
                    <td className="py-2.5 px-4 text-center font-bold text-white">{r.closeness_score.toFixed(4)}</td>
                    <td className="py-2.5 px-4 text-center text-slate-400">{r.distance_to_ideal_best.toFixed(4)}</td>
                    <td className="py-2.5 px-4 text-center text-slate-400">{r.distance_to_ideal_worst.toFixed(4)}</td>
                    <td className="py-2.5 px-4 text-right text-slate-300">{r.raw_values['degree']?.toFixed(4)}</td>
                    <td className="py-2.5 px-4 text-right text-slate-300">{r.raw_values['betweenness']?.toFixed(4)}</td>
                    <td className="py-2.5 px-4 text-right text-slate-300">{r.raw_values['closeness']?.toFixed(4)}</td>
                    <td className="py-2.5 px-4 text-right text-slate-300">{r.raw_values['eigenvector']?.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Intermediate Matrix View */
        <Card className="space-y-4">
          <CardHeader
            title="Vector-Normalized & Weighted Decision Matrix"
            subtitle="r_ij = x_ij / sqrt(sum x_kj^2) followed by v_ij = w_j * r_ij"
          />

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-xs text-left font-mono">
              <thead className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800 bg-slate-900 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Author</th>
                  <th className="py-2.5 px-3">Norm Degree</th>
                  <th className="py-2.5 px-3">Norm Betweenness</th>
                  <th className="py-2.5 px-3">Norm Closeness</th>
                  <th className="py-2.5 px-3">Norm Eigenvector</th>
                  <th className="py-2.5 px-3">Weighted Degree</th>
                  <th className="py-2.5 px-3">Weighted Betweenness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {topsisData.rankings.slice(0, 20).map(r => (
                  <tr key={r.author} className="hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-sans font-semibold text-slate-200">{r.author}</td>
                    <td className="py-2 px-3 text-slate-400">{r.normalized_values['degree']?.toFixed(4)}</td>
                    <td className="py-2 px-3 text-slate-400">{r.normalized_values['betweenness']?.toFixed(4)}</td>
                    <td className="py-2 px-3 text-slate-400">{r.normalized_values['closeness']?.toFixed(4)}</td>
                    <td className="py-2 px-3 text-slate-400">{r.normalized_values['eigenvector']?.toFixed(4)}</td>
                    <td className="py-2 px-3 text-teal-400 font-semibold">{r.weighted_values['degree']?.toFixed(4)}</td>
                    <td className="py-2 px-3 text-teal-400 font-semibold">{r.weighted_values['betweenness']?.toFixed(4)}</td>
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
