export interface Dataset {
  id: number;
  name: string;
  source: string;
  license: string;
  row_count: number;
  unique_authors_count: number;
  year_min?: number;
  year_max?: number;
  is_sample: boolean;
  checksum?: string;
  cleaned_file_path?: string;
  created_at: string;
}


export interface DatasetSummary {
  id: number;
  name: string;
  source: string;
  license: string;
  row_count: number;
  unique_authors_count: number;
  year_range: string;
  top_authors: { name: string; count: number }[];
  top_keywords: { name: string; count: number }[];
  publications_by_year: { year: number; count: number }[];
  document_types: { type: string; count: number }[];
  is_sample: boolean;
}

export interface ValidationIssue {
  row_index: number;
  field: string;
  issue: string;
  severity: 'warning' | 'error';
}

export interface DatasetValidationReport {
  total_rows: number;
  valid_rows: number;
  missing_titles: number;
  missing_authors: number;
  invalid_years: number;
  duplicate_dois: number;
  duplicate_titles: number;
  issues: ValidationIssue[];
  is_valid_for_analysis: boolean;
}

export interface NetworkNode {
  id: string;
  label: string;
  affiliation?: string;
  publication_count: number;
  degree: number;
  degree_centrality: number;
  betweenness_centrality: number;
  closeness_centrality: number;
  eigenvector_centrality: number;
  community_id: number;
  topsis_score?: number;
  topsis_rank?: number;
}

export interface NetworkEdge {
  source: string;
  target: string;
  weight: number;
}

export interface NetworkStats {
  unique_authors: number;
  collaboration_edges: number;
  density: number;
  avg_degree: number;
  avg_clustering_coefficient: number;
  connected_components: number;
  largest_component_size: number;
  isolated_nodes: number;
}

export interface NetworkResponse {
  analysis_id: number;
  stats: NetworkStats;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
}

export interface CentralityAuthorRank {
  rank: number;
  author: string;
  score: number;
  publication_count: number;
  community_id: number;
}

export interface CentralityMetricDetail {
  metric_key: string;
  metric_name: string;
  description: string;
  mathematical_formula: string;
  interpretation: string;
  rankings: CentralityAuthorRank[];
}

export interface CentralityOverviewResponse {
  analysis_id: number;
  degree: CentralityMetricDetail;
  betweenness: CentralityMetricDetail;
  closeness: CentralityMetricDetail;
  eigenvector: CentralityMetricDetail;
}

export interface CommunityDetail {
  community_id: number;
  author_count: number;
  key_authors: { author: string; subgraph_degree: number; publication_count: number; affiliation: string }[];
  top_keywords: { keyword: string; count: number }[];
  color: string;
}

export interface CommunityResponse {
  analysis_id: number;
  modularity: number;
  algorithm: string;
  community_count: number;
  communities: CommunityDetail[];
}

export interface KeywordNode {
  id: string;
  label: string;
  frequency: number;
}

export interface KeywordEdge {
  source: string;
  target: string;
  weight: number;
}

export interface KeywordAnalysisResponse {
  analysis_id: number;
  total_keywords: number;
  nodes: KeywordNode[];
  edges: KeywordEdge[];
  frequent_keywords: { keyword: string; frequency: number }[];
  strongest_relationships: { keyword1: string; keyword2: string; cooccurrence_count: number }[];
}

export interface TopsisCriterionConfig {
  criterion_key: string;
  criterion_name: string;
  weight: number;
  is_benefit: boolean;
}

export interface TopsisRequest {
  criteria: TopsisCriterionConfig[];
}


export interface TopsisAuthorResult {
  rank: number;
  author: string;
  closeness_score: number;
  distance_to_ideal_best: number;
  distance_to_ideal_worst: number;
  raw_values: Record<string, number>;
  normalized_values: Record<string, number>;
  weighted_values: Record<string, number>;
}

export interface TopsisResponse {
  analysis_id: number;
  criteria_used: TopsisCriterionConfig[];
  ideal_best: Record<string, number>;
  ideal_worst: Record<string, number>;
  rankings: TopsisAuthorResult[];
  summary_insight: string;
}

export interface LLMStatusResponse {
  is_available: boolean;
  model_name: string;
  ollama_url: string;
  status_message: string;
  system_capabilities: string;
}

export interface LLMChatResponse {
  question: string;
  answer: string;
  is_local_ai: boolean;
  is_fallback: boolean;
  model_used: string;
  verified_context_used: string[];
}

export interface ReportResponse {
  report_id: number;
  title: string;
  download_url: string;
  created_at: string;
  summary: string;
}
