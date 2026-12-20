from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field

# Dataset Schemas
class ColumnMapping(BaseModel):
    title: str = "title"
    authors: str = "authors"
    publication_year: str = "publication_year"
    keywords: str = "keywords"
    doi: str = "doi"
    abstract: str = "abstract"
    affiliations: str = "affiliations"
    author_ids: str = "author_ids"
    source: str = "source"
    document_type: str = "document_type"
    citation_count: str = "citation_count"

class PreprocessingOptions(BaseModel):
    delimiter: str = ";"
    clean_author_names: bool = True
    clean_keywords: bool = True
    remove_duplicates: bool = True
    filter_min_year: Optional[int] = None
    filter_max_year: Optional[int] = None

class ValidationIssue(BaseModel):
    row_index: int
    field: str
    issue: str
    severity: str = "warning"  # warning, error

class DatasetValidationReport(BaseModel):
    total_rows: int
    valid_rows: int
    missing_titles: int
    missing_authors: int
    invalid_years: int
    duplicate_dois: int
    duplicate_titles: int
    issues: List[ValidationIssue] = []
    is_valid_for_analysis: bool

class DatasetResponse(BaseModel):
    id: int
    name: str
    source: str
    license: str
    row_count: int
    unique_authors_count: int
    year_min: Optional[int] = None
    year_max: Optional[int] = None
    is_sample: bool
    checksum: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class DatasetSummary(BaseModel):
    id: int
    name: str
    source: str
    license: str
    row_count: int
    unique_authors_count: int
    year_range: str
    top_authors: List[Dict[str, Any]]
    top_keywords: List[Dict[str, Any]]
    publications_by_year: List[Dict[str, Any]]
    document_types: List[Dict[str, Any]]
    is_sample: bool

# Graph & Network Schemas
class NetworkNode(BaseModel):
    id: str
    label: str
    affiliation: Optional[str] = None
    publication_count: int = 1
    degree: int = 0
    degree_centrality: float = 0.0
    betweenness_centrality: float = 0.0
    closeness_centrality: float = 0.0
    eigenvector_centrality: float = 0.0
    community_id: int = 0
    topsis_score: Optional[float] = None
    topsis_rank: Optional[int] = None

class NetworkEdge(BaseModel):
    source: str
    target: str
    weight: int = 1

class NetworkStats(BaseModel):
    unique_authors: int
    collaboration_edges: int
    density: float
    avg_degree: float
    avg_clustering_coefficient: float
    connected_components: int
    largest_component_size: int
    isolated_nodes: int
    diameter: Optional[int] = None

class NetworkResponse(BaseModel):
    analysis_id: int
    stats: NetworkStats
    nodes: List[NetworkNode]
    edges: List[NetworkEdge]

# Centrality Schemas
class CentralityAuthorRank(BaseModel):
    rank: int
    author: str
    score: float
    publication_count: int = 0
    community_id: int = 0

class CentralityMetricDetail(BaseModel):
    metric_key: str
    metric_name: str
    description: str
    mathematical_formula: str
    interpretation: str
    rankings: List[CentralityAuthorRank]

class CentralityOverviewResponse(BaseModel):
    analysis_id: int
    degree: CentralityMetricDetail
    betweenness: CentralityMetricDetail
    closeness: CentralityMetricDetail
    eigenvector: CentralityMetricDetail

# Community Detection Schemas
class CommunityDetail(BaseModel):
    community_id: int
    author_count: int
    key_authors: List[Dict[str, Any]]
    top_keywords: List[Dict[str, Any]]
    color: str

class CommunityResponse(BaseModel):
    analysis_id: int
    modularity: float
    algorithm: str
    community_count: int
    communities: List[CommunityDetail]

# Keyword Analysis Schemas
class KeywordNode(BaseModel):
    id: str
    label: str
    frequency: int

class KeywordEdge(BaseModel):
    source: str
    target: str
    weight: int

class KeywordAnalysisResponse(BaseModel):
    analysis_id: int
    total_keywords: int
    nodes: List[KeywordNode]
    edges: List[KeywordEdge]
    frequent_keywords: List[Dict[str, Any]]
    strongest_relationships: List[Dict[str, Any]]

# TOPSIS Schemas
class TopsisCriterionConfig(BaseModel):
    criterion_key: str
    criterion_name: str
    weight: float = Field(gt=0.0)
    is_benefit: bool = True  # True for benefit, False for cost

class TopsisRequest(BaseModel):
    criteria: List[TopsisCriterionConfig]

class TopsisAuthorResult(BaseModel):
    rank: int
    author: str
    closeness_score: float
    distance_to_ideal_best: float
    distance_to_ideal_worst: float
    raw_values: Dict[str, float]
    normalized_values: Dict[str, float]
    weighted_values: Dict[str, float]

class TopsisResponse(BaseModel):
    analysis_id: int
    criteria_used: List[TopsisCriterionConfig]
    ideal_best: Dict[str, float]
    ideal_worst: Dict[str, float]
    rankings: List[TopsisAuthorResult]
    summary_insight: str

# LLM Assistant Schemas
class LLMStatusResponse(BaseModel):
    is_available: bool
    model_name: str
    ollama_url: str
    status_message: str
    system_capabilities: str

class LLMChatRequest(BaseModel):
    question: str
    analysis_id: Optional[int] = None
    dataset_id: Optional[int] = None

class LLMChatResponse(BaseModel):
    question: str
    answer: str
    is_local_ai: bool
    is_fallback: bool
    model_used: str
    verified_context_used: List[str]

# Reports Schemas
class ReportGenerateRequest(BaseModel):
    analysis_id: int
    title: str = "Research Collaboration & Social Network Analysis Report"
    include_ai_narrative: bool = True

class ReportResponse(BaseModel):
    report_id: int
    title: str
    download_url: str
    created_at: datetime
    summary: str
