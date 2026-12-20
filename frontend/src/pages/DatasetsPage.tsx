import React, { useState, useRef } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Upload,
  Database,
  Table as TableIcon,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DatasetsPage: React.FC = () => {
  const { datasets, activeDataset, selectDataset, refreshDatasets, loadSampleDataset } = useDataset();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'datasets' | 'openalex'>('datasets');
  const [previewDatasetId, setPreviewDatasetId] = useState<number | null>(null);
  const [previewRecords, setPreviewRecords] = useState<any[]>([]);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTogglePreview = async (datasetId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (previewDatasetId === datasetId) {
      setPreviewDatasetId(null);
      return;
    }
    setPreviewDatasetId(datasetId);
    setIsPreviewLoading(true);
    try {
      const records = await api.getDatasetPreview(datasetId, 10);
      setPreviewRecords(records);
    } catch (err) {
      console.error(err);
      setPreviewRecords([]);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      const newDataset = await api.uploadDataset(file);
      await refreshDatasets();
      selectDataset(newDataset);
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Dataset Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Import, inspect, and manage bibliographic metadata records for AI-HRM research analysis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadSampleDataset}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Load Illustrative Sample Dataset
          </Button>

          <Button
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            isLoading={isUploading}
            icon={<Upload className="w-3.5 h-3.5" />}
          >
            Upload CSV Dataset
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {uploadError && (
        <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-lg text-xs text-rose-300">
          Upload Error: {uploadError}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-800 text-xs font-medium">
        <button
          onClick={() => setActiveTab('datasets')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'datasets'
              ? 'border-teal-500 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Available Datasets ({datasets.length})
        </button>
        <button
          onClick={() => setActiveTab('openalex')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'openalex'
              ? 'border-teal-500 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Acquire Real Data (OpenAlex CLI Guide)
        </button>
      </div>

      {activeTab === 'datasets' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Datasets List */}
          <div className="md:col-span-2 space-y-4">
            {datasets.length === 0 ? (
              <Card className="text-center py-12">
                <Database className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-200">No Datasets Available</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                  Upload a research bibliographic CSV or load the provided illustrative sample to begin.
                </p>
                <Button size="sm" onClick={loadSampleDataset}>
                  Load Illustrative Sample
                </Button>
              </Card>
            ) : (
              datasets.map(d => {
                const isSelected = activeDataset?.id === d.id;
                return (
                  <Card
                    key={d.id}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? 'border-teal-500/60 bg-slate-900 shadow-md shadow-teal-950/20'
                        : 'hover:border-slate-700'
                    }`}
                    onClick={() => selectDataset(d)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{d.name}</h4>
                          {d.is_sample && <Badge variant="teal">Illustrative Demo</Badge>}
                          {isSelected && <Badge variant="emerald">Active</Badge>}
                        </div>
                        <p className="text-xs text-slate-400">{d.source}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs"
                          icon={<TableIcon className="w-3.5 h-3.5" />}
                          onClick={(e) => handleTogglePreview(d.id, e)}
                        >
                          {previewDatasetId === d.id ? 'Hide Records' : 'Preview Records'}
                        </Button>
                        <Link to="/preprocessing" onClick={(e) => e.stopPropagation()}>
                          <Button size="sm" variant="outline" className="text-xs">
                            Preprocess & Clean
                          </Button>
                        </Link>
                      </div>
                    </div>

                    {previewDatasetId === d.id && (
                      <div className="mt-4 pt-3 border-t border-slate-800" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-slate-300">
                            Publication Records Preview ({previewRecords.length} records)
                          </span>
                          <span className="text-[10px] text-teal-400 font-mono">Sample rows</span>
                        </div>
                        {isPreviewLoading ? (
                          <div className="text-xs text-slate-400 py-4 text-center">Loading preview records...</div>
                        ) : previewRecords.length === 0 ? (
                          <div className="text-xs text-slate-400 py-3 text-center">No preview records available</div>
                        ) : (
                          <div className="overflow-x-auto max-h-60 rounded border border-slate-800 bg-slate-950/60">
                            <table className="w-full text-left text-[11px] text-slate-300">
                              <thead className="bg-slate-900 text-slate-400 uppercase text-[9px] sticky top-0">
                                <tr>
                                  <th className="px-3 py-1.5">ID</th>
                                  <th className="px-3 py-1.5">Title</th>
                                  <th className="px-3 py-1.5">Authors</th>
                                  <th className="px-3 py-1.5">Year</th>
                                  <th className="px-3 py-1.5">Citations</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/60">
                                {previewRecords.map((r, i) => (
                                  <tr key={i} className="hover:bg-slate-900/50">
                                    <td className="px-3 py-1.5 font-mono text-slate-400">{r.publication_id || `PUB${i+1}`}</td>
                                    <td className="px-3 py-1.5 font-medium text-slate-200 max-w-xs truncate">{r.title}</td>
                                    <td className="px-3 py-1.5 text-slate-400 max-w-xs truncate">{r.authors}</td>
                                    <td className="px-3 py-1.5">{r.publication_year || '—'}</td>
                                    <td className="px-3 py-1.5 font-mono text-teal-400">{r.citation_count ?? 0}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-3 my-4 pt-3 border-t border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Records</span>
                        <span className="font-semibold text-slate-200">{d.row_count} publications</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Authors</span>
                        <span className="font-semibold text-slate-200">
                          {d.unique_authors_count > 0 ? d.unique_authors_count : 'Pending preprocessing'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Publication Span</span>
                        <span className="font-semibold text-slate-200">
                          {d.year_min ? `${d.year_min} – ${d.year_max}` : 'All years'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/60 font-mono">
                      <span>Checksum: {d.checksum ? `${d.checksum.slice(0, 16)}...` : 'N/A'}</span>
                      <span>License: {d.license}</span>
                    </div>
                  </Card>
                );
              })
            )}
          </div>

          {/* Right Info Card */}
          <div className="space-y-4">
            <Card>
              <CardHeader title="CSV Schema Guidelines" subtitle="Required & supported fields" />
              <div className="space-y-2 text-xs text-slate-300">
                <p className="text-slate-400 leading-relaxed">
                  The analytical pipeline accepts bibliographic exports with the following schema:
                </p>
                <div className="p-2.5 rounded bg-slate-950 font-mono text-[11px] text-teal-300 space-y-1">
                  <div>• title <span className="text-slate-500">(required)</span></div>
                  <div>• authors <span className="text-slate-500">(required, semicolon delimited)</span></div>
                  <div>• publication_year <span className="text-slate-500">(integer)</span></div>
                  <div>• keywords <span className="text-slate-500">(semicolon delimited)</span></div>
                  <div>• doi <span className="text-slate-500">(for deduplication)</span></div>
                  <div>• affiliations, abstract, citation_count</div>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Research Integrity Notice" subtitle="Base paper comparison" />
              <p className="text-xs text-slate-400 leading-relaxed">
                The original paper by Maghsoudi et al. (2023) analyzed Web of Science Core Collection records.
                Due to publisher licensing, proprietary WoS records cannot be bundled. This platform replicates
                the exact mathematical and SNA methodology on real OpenAlex or illustrative datasets.
              </p>
            </Card>
          </div>
        </div>
      ) : (
        /* OpenAlex Acquisition Tab */
        <Card className="space-y-4">
          <CardHeader
            title="Real Bibliographic Data Acquisition (OpenAlex)"
            subtitle="Fetch 500 – 2,000 real research works freely under CC0 license"
          />
          <p className="text-xs text-slate-300 leading-relaxed">
            We provide a pre-built data collector in <code className="text-teal-300">scripts/fetch_openalex_data.py</code> that
            queries the official OpenAlex REST API for scholarly publications at the intersection of Artificial Intelligence and
            Human Resource Management.
          </p>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 space-y-2">
            <div className="text-slate-500"># In your terminal, run the acquisition script:</div>
            <div className="text-teal-400 selection:bg-teal-500 selection:text-white">
              python scripts/fetch_openalex_data.py --records 250 --output data/raw/openalex_ai_hrm.csv
            </div>
            <div className="text-slate-500 pt-2"># Then upload the resulting CSV via the 'Upload CSV Dataset' button above!</div>
          </div>

          <div className="text-xs text-slate-400 space-y-1 pt-2">
            <div>• <b>API License:</b> Dedicated to the public domain under Creative Commons CC0.</div>
            <div>• <b>Fields Captured:</b> Works, Authors, Affiliations, Publication Years, Abstracts, Keywords, DOIs, Citations.</div>
          </div>
        </Card>
      )}
    </div>
  );
};
