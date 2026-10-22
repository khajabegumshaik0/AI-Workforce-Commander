import React, { useState, useEffect } from 'react';
import { useDataset } from '../../context/DatasetContext';
import { api } from '../../services/api';
import { Database, Play, CheckCircle2, AlertCircle, RefreshCw, Cpu } from 'lucide-react';
import { Button } from '../ui/Button';

export const Header: React.FC = () => {
  const { datasets, activeDataset, selectDataset, activeAnalysisId, setActiveAnalysisId, refreshDatasets } =
    useDataset();
  const [isRunning, setIsRunning] = useState(false);
  const [llmOnline, setLlmOnline] = useState<boolean>(false);
  const [backendHealth, setBackendHealth] = useState<boolean>(true);

  // Check backend health & Ollama status on mount
  useEffect(() => {
    api.checkHealth()
      .then(() => setBackendHealth(true))
      .catch(() => setBackendHealth(false));

    api.getLLMStatus()
      .then(res => setLlmOnline(res.is_available))
      .catch(() => setLlmOnline(false));
  }, []);

  const handleRunAnalysis = async () => {
    if (!activeDataset) return;
    setIsRunning(true);
    try {
      const res = await api.runAnalysis(activeDataset.id);
      setActiveAnalysisId(res.analysis_id);
    } catch (err: any) {
      alert(`Analysis run failed: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <header className="h-16 bg-slate-900/80 border-b border-slate-800/80 px-6 flex items-center justify-between sticky top-0 backdrop-blur-md z-20">
      {/* Active Dataset Selector */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <Database className="w-4 h-4 text-teal-400" />
          <span>Active Dataset:</span>
        </div>

        {datasets.length === 0 ? (
          <span className="text-xs text-amber-400 italic">No dataset selected</span>
        ) : (
          <select
            value={activeDataset?.id || ''}
            onChange={e => {
              const selected = datasets.find(d => d.id === Number(e.target.value));
              if (selected) selectDataset(selected);
            }}
            className="bg-slate-950 border border-slate-700/80 text-xs text-slate-100 rounded-lg px-3 py-1.5 focus:outline-none focus:border-teal-500 font-medium"
          >
            {datasets.map(d => (
              <option key={d.id} value={d.id}>
                {d.name} {d.is_sample ? '(Sample)' : ''} ({d.row_count} records)
              </option>
            ))}
          </select>
        )}
      </div>

      {/* System Status Indicators & Quick Actions */}
      <div className="flex items-center gap-4">
        {/* Backend & Local AI status chips */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full border ${
              backendHealth
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30'
                : 'bg-rose-950/60 text-rose-300 border-rose-500/30'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${backendHealth ? 'bg-emerald-400' : 'bg-rose-400'}`}
            />
            FastAPI: {backendHealth ? 'Online' : 'Offline'}
          </div>

          <div
            className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full border ${
              llmOnline
                ? 'bg-teal-950/60 text-teal-300 border-teal-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title={
              llmOnline
                ? 'Local Ollama LLM is active and ready'
                : 'Ollama is offline. Deterministic research assistant fallback is active.'
            }
          >
            <Cpu className="w-3 h-3" />
            Ollama: {llmOnline ? 'Local LLM Ready' : 'Fallback Active'}
          </div>
        </div>

        {/* Global Run Analysis button */}
        <Button
          size="sm"
          variant="primary"
          icon={<Play className="w-3.5 h-3.5 fill-current" />}
          isLoading={isRunning}
          disabled={!activeDataset}
          onClick={handleRunAnalysis}
        >
          {activeAnalysisId ? 'Re-run Analysis' : 'Run Pipeline'}
        </Button>
      </div>
    </header>
  );
};
