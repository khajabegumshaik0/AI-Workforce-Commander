import {
  Dataset,
  DatasetSummary,
  DatasetValidationReport,
  NetworkResponse,
  CentralityOverviewResponse,
  CommunityResponse,
  KeywordAnalysisResponse,
  TopsisRequest,
  TopsisResponse,
  LLMStatusResponse,
  LLMChatResponse,
  ReportResponse,
} from '../types';

const API_BASE = '/api/v1';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    let errorDetail = `HTTP ${res.status}: ${res.statusText}`;
    try {
      const errorJson = await res.json();
      errorDetail = errorJson.detail || errorDetail;
    } catch {
      // ignore
    }
    throw new Error(errorDetail);
  }

  return res.json();
}

export const api = {
  // Health
  checkHealth: () => request<{ status: string; service: string }>('/health'),

  // Datasets
  getDatasets: () => request<Dataset[]>('/datasets'),
  loadSampleDataset: () =>
    request<Dataset>('/datasets/sample', { method: 'POST' }),
  uploadDataset: async (file: File): Promise<Dataset> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/datasets/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },
  getDataset: (id: number) => request<Dataset>(`/datasets/${id}`),
  validateDataset: (id: number, mapping?: any) =>
    request<DatasetValidationReport>(`/datasets/${id}/validate`, {
      method: 'POST',
      body: JSON.stringify(mapping || {}),
    }),
  preprocessDataset: (id: number, options?: any) =>
    request<Dataset>(`/datasets/${id}/preprocess`, {
      method: 'POST',
      body: JSON.stringify(options || {}),
    }),
  getDatasetSummary: (id: number) =>
    request<DatasetSummary>(`/datasets/${id}/summary`),
  getDatasetPreview: (id: number, limit: number = 20) =>
    request<any[]>(`/datasets/${id}/preview?limit=${limit}`),
  getCleanedDownloadUrl: (id: number) => `${API_BASE}/datasets/${id}/download-cleaned`,

  // Analysis
  runAnalysis: (datasetId: number, params: { year_min?: number; year_max?: number; min_collaborations?: number } = {}) => {
    const query = new URLSearchParams();
    if (params.year_min) query.append('year_min', params.year_min.toString());
    if (params.year_max) query.append('year_max', params.year_max.toString());
    if (params.min_collaborations) query.append('min_collaborations', params.min_collaborations.toString());
    return request<{ analysis_id: number; dataset_id: number; stats: any; modularity: number; community_count: number }>(
      `/analysis/${datasetId}/run?${query.toString()}`,
      { method: 'POST' }
    );
  },
  getNetwork: (analysisId: number) => request<NetworkResponse>(`/analysis/${analysisId}/network`),
  getCentrality: (analysisId: number) => request<CentralityOverviewResponse>(`/analysis/${analysisId}/centrality`),
  getCommunities: (analysisId: number) => request<CommunityResponse>(`/analysis/${analysisId}/communities`),
  getKeywords: (analysisId: number) => request<KeywordAnalysisResponse>(`/analysis/${analysisId}/keywords`),
  runTopsis: (analysisId: number, payload: TopsisRequest) =>
    request<TopsisResponse>(`/analysis/${analysisId}/topsis`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getExportCsvUrl: (analysisId: number) => `${API_BASE}/analysis/${analysisId}/export-csv`,

  // LLM Assistant
  getLLMStatus: () => request<LLMStatusResponse>('/llm/status'),
  askAssistant: (question: string, analysisId?: number) =>
    request<LLMChatResponse>('/llm/chat', {
      method: 'POST',
      body: JSON.stringify({ question, analysis_id: analysisId }),
    }),

  // Reports
  generateReport: (analysisId: number, title?: string, includeAiNarrative: boolean = true) =>
    request<ReportResponse>(`/reports/${analysisId}/generate`, {
      method: 'POST',
      body: JSON.stringify({
        analysis_id: analysisId,
        title: title || 'Research Collaboration & Social Network Analysis Report',
        include_ai_narrative: includeAiNarrative,
      }),
    }),
};
