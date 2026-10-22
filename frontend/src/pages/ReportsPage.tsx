import React, { useState } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { ReportResponse } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  FileText,
  Download,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Calendar,
  Layers,
  Award,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { activeDataset, activeAnalysisId, setActiveAnalysisId } = useDataset();
  const [reportTitle, setReportTitle] = useState(
    'Research Collaboration & Social Network Analysis Report'
  );
  const [includeAiNarrative, setIncludeAiNarrative] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<ReportResponse | null>(null);

  const handleGenerateReport = async () => {
    if (!activeDataset) return;
    setIsGenerating(true);
    try {
      let analysisId = activeAnalysisId;
      if (!analysisId) {
        const runRes = await api.runAnalysis(activeDataset.id);
        analysisId = runRes.analysis_id;
        setActiveAnalysisId(analysisId);
      }

      const rep = await api.generateReport(analysisId, reportTitle, includeAiNarrative);
      setGeneratedReport(rep);
    } catch (err: any) {
      alert(`Report generation failed: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!activeDataset) {
    return <div className="text-center py-20 text-slate-400">Please select an active dataset.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Research Reports & Reproducibility</h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate formal academic PDF reports and export structured CSV data with verified reproducibility tracking.
          </p>
        </div>

        {activeAnalysisId && (
          <a href={api.getExportCsvUrl(activeAnalysisId)} download>
            <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />}>
              Download CSV Data Export
            </Button>
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* PDF Generator Panel */}
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader
              title="Generate Comprehensive Academic PDF Report"
              subtitle="Produces an archival-grade PDF containing dataset provenance, topological metrics, centrality rankings, Louvain communities, and TOPSIS results."
            />

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Report Document Title</label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={e => setReportTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-slate-200 text-xs focus:outline-none focus:border-teal-500 font-medium"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={includeAiNarrative}
                  onChange={e => setIncludeAiNarrative(e.target.checked)}
                  className="mt-0.5 rounded border-slate-700 text-teal-600 focus:ring-teal-500 bg-slate-950"
                />
                <div>
                  <span className="font-semibold text-slate-200 block">Include Research Narrative Synthesis</span>
                  <span className="text-slate-400 block text-[11px] mt-0.5">
                    Embeds qualitative interpretation clearly labelled as analytical commentary alongside deterministic tables.
                  </span>
                </div>
              </label>

              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <Button
                  onClick={handleGenerateReport}
                  isLoading={isGenerating}
                  icon={<FileText className="w-4 h-4" />}
                >
                  Generate PDF Research Report
                </Button>
              </div>
            </div>
          </Card>

          {/* Generated Report Card */}
          {generatedReport && (
            <Card className="border-teal-500/40 bg-slate-900/90 p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-950 border border-teal-500/40 flex items-center justify-center text-teal-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{generatedReport.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{generatedReport.summary}</p>
                    <span className="text-[10px] text-teal-400 mt-1 block">
                      Generated at: {new Date(generatedReport.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                <a href={generatedReport.download_url} download>
                  <Button size="sm" variant="primary" icon={<Download className="w-3.5 h-3.5" />}>
                    Download PDF
                  </Button>
                </a>
              </div>
            </Card>
          )}
        </div>

        {/* Reproducibility Checklist Card */}
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Reproducibility Checklist"
              subtitle="Tracked analytical parameters for scientific verification"
            />

            <div className="space-y-3 text-xs text-slate-300">
              <div className="pb-2 border-b border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Dataset Checksum (SHA-256)</span>
                <span className="font-mono text-[11px] text-teal-300 break-all">
                  {activeDataset.checksum || 'Computed on execution'}
                </span>
              </div>

              <div className="pb-2 border-b border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Co-authorship Graph</span>
                <span className="font-semibold text-slate-200">Undirected, weighted by shared papers</span>
              </div>

              <div className="pb-2 border-b border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">Community Algorithm</span>
                <span className="font-semibold text-slate-200">Louvain Modularity (Seed = 42)</span>
              </div>

              <div className="pb-2 border-b border-slate-800/80">
                <span className="text-slate-400 block text-[10px]">TOPSIS Normalization</span>
                <span className="font-semibold text-slate-200">Vector Normalization (Euclidean norm)</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px]">Library Versions</span>
                <span className="font-mono text-[11px] text-slate-300">
                  NetworkX 3.7 • NumPy 2.2 • FastAPI 0.110
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
