import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { LLMStatusResponse } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Settings,
  Cpu,
  Database,
  Server,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [apiHealth, setApiHealth] = useState<{ status: string; service: string } | null>(null);
  const [llmStatus, setLlmStatus] = useState<LLMStatusResponse | null>(null);
  const [isPinging, setIsPinging] = useState(false);

  const fetchStatus = async () => {
    setIsPinging(true);
    try {
      const [h, l] = await Promise.all([
        api.checkHealth().catch(() => null),
        api.getLLMStatus().catch(() => null),
      ]);
      setApiHealth(h);
      setLlmStatus(l);
    } finally {
      setIsPinging(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">System Configuration & Health</h1>
          <p className="text-xs text-slate-400 mt-1">
            Environment status, database connections, and local open-weight language model configurations.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={fetchStatus}
          isLoading={isPinging}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Ping Services
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Backend API Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Server className="w-5 h-5 text-teal-400" />
              <h3 className="text-sm font-bold text-white">FastAPI Backend</h3>
            </div>
            <Badge variant={apiHealth ? 'emerald' : 'rose'}>
              {apiHealth ? 'Operational' : 'Unreachable'}
            </Badge>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Endpoint:</span>
              <span className="font-mono text-slate-200">http://127.0.0.1:8000</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">API Prefix:</span>
              <span className="font-mono text-teal-400">/api/v1</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">SNA Algorithms:</span>
              <span className="text-slate-200 font-medium">NetworkX 3.7 & NumPy</span>
            </div>
          </div>

          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1.5 pt-2"
          >
            Open Interactive Swagger Docs <ExternalLink className="w-3 h-3" />
          </a>
        </Card>

        {/* Database Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold text-white">Database Layer</h3>
            </div>
            <Badge variant="emerald">Connected</Badge>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Engine:</span>
              <span className="text-slate-200 font-semibold">SQLite (Zero-Setup Demo)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">PostgreSQL / Supabase:</span>
              <span className="text-slate-400">Configurable via .env</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">ORM:</span>
              <span className="text-slate-200">SQLAlchemy 2.0</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
            Persistence holds publications, metrics, community clusters, and TOPSIS rankings without crashing.
          </p>
        </Card>

        {/* Ollama Local AI Card */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Local Ollama LLM</h3>
            </div>
            <Badge variant={llmStatus?.is_available ? 'teal' : 'slate'}>
              {llmStatus?.is_available ? 'Active' : 'Fallback Active'}
            </Badge>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Configured Model:</span>
              <span className="font-mono text-teal-300">{llmStatus?.model_name || 'llama3.2'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Ollama Host:</span>
              <span className="font-mono text-slate-400">{llmStatus?.ollama_url || 'http://127.0.0.1:11434'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">External Paid API:</span>
              <span className="text-emerald-400 font-semibold">None (100% Local)</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
            {llmStatus?.status_message || 'Checking local LLM state...'}
          </p>
        </Card>
      </div>

      {/* Setup Guide for Ollama */}
      <Card>
        <CardHeader
          title="Local Open-Weight LLM Setup Guide (Optional)"
          subtitle="Run Llama 3.2 or Mistral locally on your hardware with zero API subscriptions"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-teal-400 font-bold block text-sm">Step 1</span>
            <h4 className="font-semibold text-slate-200">Download Ollama</h4>
            <p className="text-slate-400 leading-relaxed">
              Download the free installer for Windows from{' '}
              <a href="https://ollama.com" target="_blank" rel="noreferrer" className="text-teal-400 underline">
                ollama.com
              </a>.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-teal-400 font-bold block text-sm">Step 2</span>
            <h4 className="font-semibold text-slate-200">Pull Model</h4>
            <p className="text-slate-400 leading-relaxed">
              Open your PowerShell and run: <br />
              <code className="text-teal-300 bg-slate-900 px-1 py-0.5 rounded">ollama run llama3.2</code>
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-teal-400 font-bold block text-sm">Step 3</span>
            <h4 className="font-semibold text-slate-200">Automatic Detection</h4>
            <p className="text-slate-400 leading-relaxed">
              Click 'Ping Services' above. The Research Assistant will instantly switch from deterministic fallback to the local neural model.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
