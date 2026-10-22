import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { DatasetValidationReport } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Filter,
  CheckCircle2,
  AlertTriangle,
  Download,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const PreprocessingPage: React.FC = () => {
  const { activeDataset, refreshDatasets } = useDataset();
  const [report, setReport] = useState<DatasetValidationReport | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanSuccess, setCleanSuccess] = useState(false);

  // Preprocessing Options state
  const [delimiter, setDelimiter] = useState(';');
  const [cleanAuthorNames, setCleanAuthorNames] = useState(true);
  const [cleanKeywords, setCleanKeywords] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [filterMinYear, setFilterMinYear] = useState<number | ''>('');
  const [filterMaxYear, setFilterMaxYear] = useState<number | ''>('');

  useEffect(() => {
    if (!activeDataset) return;
    setIsValidating(true);
    setCleanSuccess(false);

    api.validateDataset(activeDataset.id)
      .then(setReport)
      .catch(console.error)
      .finally(() => setIsValidating(false));
  }, [activeDataset]);

  const handleRunPreprocessing = async () => {
    if (!activeDataset) return;
    setIsCleaning(true);
    try {
      await api.preprocessDataset(activeDataset.id, {
        delimiter,
        clean_author_names: cleanAuthorNames,
        clean_keywords: cleanKeywords,
        remove_duplicates: removeDuplicates,
        filter_min_year: filterMinYear ? Number(filterMinYear) : null,
        filter_max_year: filterMaxYear ? Number(filterMaxYear) : null,
      });
      await refreshDatasets();
      setCleanSuccess(true);
    } catch (err: any) {
      alert(`Preprocessing failed: ${err.message}`);
    } finally {
      setIsCleaning(false);
    }
  };

  if (!activeDataset) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-slate-400">Please select or upload a dataset first.</p>
        <Link to="/datasets" className="mt-3 inline-block">
          <Button size="sm">Go to Datasets</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Data Preprocessing & Validation</h1>
          <p className="text-xs text-slate-400 mt-1">
            Validate bibliographic integrity, resolve duplicates, and normalize author names and keywords.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={api.getCleanedDownloadUrl(activeDataset.id)}
            download
            className={cleanSuccess || activeDataset.cleaned_file_path ? '' : 'pointer-events-none opacity-50'}
          >
            <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />}>
              Download Cleaned CSV
            </Button>
          </a>
          <Link to="/network">
            <Button size="sm" variant="primary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
              Construct Network
            </Button>
          </Link>
        </div>
      </div>

      {cleanSuccess && (
        <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <div>
            <p className="font-semibold text-emerald-200">Preprocessing & Normalization Complete!</p>
            <p className="text-emerald-400/90 mt-0.5">
              Cleaned dataset updated. You can proceed to co-authorship network construction and SNA metrics.
            </p>
          </div>
        </div>
      )}

      {/* Validation Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-[11px] text-slate-400 block">Total Records Inspected</span>
          <span className="text-2xl font-bold text-white mt-1 block">
            {report?.total_rows ?? activeDataset.row_count}
          </span>
          <span className="text-[10px] text-emerald-400 block mt-1">
            ✓ {report?.valid_rows ?? activeDataset.row_count} valid rows
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] text-slate-400 block">Duplicate DOIs Detected</span>
          <span className="text-2xl font-bold text-amber-400 mt-1 block">
            {report?.duplicate_dois ?? 0}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Exact DOI collisions</span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] text-slate-400 block">Duplicate Titles</span>
          <span className="text-2xl font-bold text-amber-400 mt-1 block">
            {report?.duplicate_titles ?? 0}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Normalized text matches</span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] text-slate-400 block">Missing Critical Fields</span>
          <span className="text-2xl font-bold text-slate-200 mt-1 block">
            {(report?.missing_titles ?? 0) + (report?.missing_authors ?? 0)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">
            {report?.missing_titles ?? 0} titles, {report?.missing_authors ?? 0} authors
          </span>
        </Card>
      </div>

      {/* Preprocessing Options Form */}
      <Card>
        <CardHeader
          title="Data Cleaning Decisions & Parameters"
          subtitle="Configure standardization rules before graph construction"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Checkboxes */}
          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={removeDuplicates}
                onChange={e => setRemoveDuplicates(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-teal-600 focus:ring-teal-500 bg-slate-950"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Deduplicate Publications</span>
                <span className="text-slate-400 block text-[11px] mt-0.5">
                  Removes duplicate records identified through identical DOI or normalized title string.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={cleanAuthorNames}
                onChange={e => setCleanAuthorNames(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-teal-600 focus:ring-teal-500 bg-slate-950"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Standardize Author Names</span>
                <span className="text-slate-400 block text-[11px] mt-0.5">
                  Converts 'Last, First M.' to 'First M. Last' while avoiding arbitrary similarity merges.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={cleanKeywords}
                onChange={e => setCleanKeywords(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-teal-600 focus:ring-teal-500 bg-slate-950"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Clean & Normalize Keywords</span>
                <span className="text-slate-400 block text-[11px] mt-0.5">
                  Trims whitespace, converts to lowercase, and strips trailing punctuation marks.
                </span>
              </div>
            </label>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Multi-value Delimiter</label>
              <select
                value={delimiter}
                onChange={e => setDelimiter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-teal-500"
              >
                <option value=";">Semicolon (;) — Standard Academic Export</option>
                <option value="|">Pipe (|) — OpenAlex / WoS Alternative</option>
                <option value=",">Comma (,) — Single-line values</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Min Publication Year</label>
                <input
                  type="number"
                  placeholder="e.g. 2018"
                  value={filterMinYear}
                  onChange={e => setFilterMinYear(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Max Publication Year</label>
                <input
                  type="number"
                  placeholder="e.g. 2024"
                  value={filterMaxYear}
                  onChange={e => setFilterMaxYear(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-slate-800 flex justify-end">
          <Button
            onClick={handleRunPreprocessing}
            isLoading={isCleaning}
            icon={<Filter className="w-3.5 h-3.5" />}
          >
            Apply Preprocessing & Save Cleaned Dataset
          </Button>
        </div>
      </Card>
    </div>
  );
};
