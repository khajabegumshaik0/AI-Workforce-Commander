# AI Workforce Commander — API Connection Audit

## 1. Overview
This document provides complete end-to-end trace verification for all frontend API calls and their corresponding backend FastAPI endpoints.

- **Frontend Base URL:** `/api/v1` (Proxied via Vite dev server to `http://127.0.0.1:8000`)
- **Backend Prefix:** `/api/v1`
- **CORS Setup:** Configured in `backend/app/main.py` allowing origins `http://localhost:3000`, `http://127.0.0.1:3000`, `http://localhost:5173`, `*`.

---

## 2. API Connection Audit Table

| Frontend Feature / Method | HTTP Method | API Endpoint | Backend Implementation | Status | Evidence |
|---|---|---|---|---|---|
| System Health Check | `GET` | `/api/v1/health` | `backend/app/main.py::health_check` | PASS | Verified in `test_api_health_check` (HTTP 200, status="online") |
| List Datasets | `GET` | `/api/v1/datasets` | `backend/app/api/v1/datasets.py::list_datasets` | PASS | Verified via test suite and frontend DatasetContext |
| Load Sample Dataset | `POST` | `/api/v1/datasets/sample` | `backend/app/api/v1/datasets.py::load_sample_dataset` | PASS | Verified in `test_api.py`; auto-populates `datasets`, `publications`, `authors` |
| Upload Bibliographic CSV | `POST` | `/api/v1/datasets/upload` | `backend/app/api/v1/datasets.py::upload_dataset` | PASS | Enforces CSV extension and 50MB size boundary |
| Get Dataset Metadata | `GET` | `/api/v1/datasets/{id}` | `backend/app/api/v1/datasets.py::get_dataset` | PASS | Retrieves dataset entity by primary key |
| Validate Dataset CSV | `POST` | `/api/v1/datasets/{id}/validate` | `backend/app/api/v1/datasets.py::validate_dataset` | PASS | Detects missing fields, duplicate DOIs, invalid years |
| Preprocess Dataset | `POST` | `/api/v1/datasets/{id}/preprocess` | `backend/app/api/v1/datasets.py::preprocess_dataset` | PASS | Cleans author names, keywords, deduplicates, syncs DB |
| Dataset Aggregated Summary | `GET` | `/api/v1/datasets/{id}/summary` | `backend/app/api/v1/datasets.py::get_dataset_summary` | PASS | Returns author trends, keyword counts, publication trends |
| Preview Dataset Records | `GET` | `/api/v1/datasets/{id}/preview` | `backend/app/api/v1/datasets.py::preview_dataset_records` | PASS | Verified in `test_api.py`; returns formatted records preview |
| Download Cleaned CSV | `GET` | `/api/v1/datasets/{id}/download-cleaned` | `backend/app/api/v1/datasets.py::download_cleaned_dataset` | PASS | Returns `text/csv` FileResponse |
| Run Full SNA & TOPSIS Pipeline | `POST` | `/api/v1/analysis/{dataset_id}/run` | `backend/app/api/v1/analysis.py::run_full_analysis` | PASS | Executes coauthorship, centralities, Louvain, TOPSIS |
| Fetch Cytoscape Network Graph | `GET` | `/api/v1/analysis/{analysis_id}/network` | `backend/app/api/v1/analysis.py::get_network_graph` | PASS | Returns nodes with metrics and weighted edges |
| Fetch 4 Centrality Measures | `GET` | `/api/v1/analysis/{analysis_id}/centrality` | `backend/app/api/v1/analysis.py::get_centrality_metrics` | PASS | Returns degree, betweenness, closeness, eigenvector ranks |
| Fetch Louvain Communities | `GET` | `/api/v1/analysis/{analysis_id}/communities` | `backend/app/api/v1/analysis.py::get_communities` | PASS | Returns modularity Q and cluster member lists |
| Fetch Keyword Co-occurrences | `GET` | `/api/v1/analysis/{analysis_id}/keywords` | `backend/app/api/v1/analysis.py::get_keywords` | PASS | Returns keyword graph and strongest co-occurrence pairs |
| Execute Custom TOPSIS Weights | `POST` | `/api/v1/analysis/{analysis_id}/topsis` | `backend/app/api/v1/analysis.py::run_topsis_ranking` | PASS | Re-ranks authors with user criteria and weights |
| Export Author Metrics to CSV | `GET` | `/api/v1/analysis/{analysis_id}/export-csv` | `backend/app/api/v1/analysis.py::export_analysis_csv` | PASS | Streams CSV with all 4 centralities and TOPSIS ranks |
| Ollama Connectivity Status | `GET` | `/api/v1/llm/status` | `backend/app/api/v1/llm.py::get_ollama_status` | PASS | Returns status whether Ollama is active or offline |
| Research Assistant Inquiry | `POST` | `/api/v1/llm/chat` | `backend/app/api/v1/llm.py::chat_with_assistant` | PASS | Uses Ollama when active or grounded deterministic engine |
| Generate Academic PDF Report | `POST` | `/api/v1/reports/{analysis_id}/generate` | `backend/app/api/v1/reports.py::generate_report` | PASS | Synthesizes PDF report with tables and checksums |
| Download Generated PDF | `GET` | `/api/v1/reports/{report_id}/download` | `backend/app/api/v1/reports.py::download_report` | PASS | Returns `application/pdf` FileResponse |

---

## 3. Request / Response Verification Evidence

### 3.1 Network Graph Endpoint (`/api/v1/analysis/{analysis_id}/network`)
- **Request:** `GET /api/v1/analysis/17/network`
- **Response Structure:**
```json
{
  "analysis_id": 17,
  "stats": {
    "unique_authors": 12,
    "collaboration_edges": 15,
    "density": 0.22727,
    "avg_degree": 2.5,
    "avg_clustering_coefficient": 0.4444,
    "connected_components": 2,
    "largest_component_size": 8,
    "isolated_nodes": 0
  },
  "nodes": [
    {
      "id": "Elena Rostova",
      "label": "Elena Rostova",
      "publication_count": 5,
      "degree": 4,
      "degree_centrality": 0.363636,
      "betweenness_centrality": 0.214286,
      "closeness_centrality": 0.52381,
      "eigenvector_centrality": 0.41235,
      "community_id": 0,
      "topsis_score": 0.7842,
      "topsis_rank": 1
    }
  ],
  "edges": [
    {
      "source": "Elena Rostova",
      "target": "Marcus Vance",
      "weight": 3
    }
  ]
}
```

### 3.2 TOPSIS Execution Endpoint (`/api/v1/analysis/{analysis_id}/topsis`)
- **Request Body:**
```json
{
  "criteria": [
    {"criterion_key": "degree", "criterion_name": "Degree Centrality", "weight": 0.25, "is_benefit": true},
    {"criterion_key": "betweenness", "criterion_name": "Betweenness Centrality", "weight": 0.25, "is_benefit": true},
    {"criterion_key": "closeness", "criterion_name": "Closeness Centrality", "weight": 0.25, "is_benefit": true},
    {"criterion_key": "eigenvector", "criterion_name": "Eigenvector Centrality", "weight": 0.25, "is_benefit": true}
  ]
}
```
- **Response Status:** `HTTP 200 OK`
- **Response:**
  - `rankings`: Array of sorted author objects with `rank`, `closeness_score`, `distance_to_ideal_best`, `distance_to_ideal_worst`, `raw_values`, `normalized_values`, `weighted_values`.
  - `ideal_best`: `Dict[str, float]`
  - `ideal_worst`: `Dict[str, float]`
  - `summary_insight`: String describing the top ranked author and closeness score.

### 3.3 Research Assistant Endpoint (`/api/v1/llm/chat`)
- **Request Body:**
```json
{
  "question": "Who are the key knowledge brokers in this research network?",
  "analysis_id": 17
}
```
- **Response Status:** `HTTP 200 OK`
- **Response:**
  - `question`: "Who are the key knowledge brokers in this research network?"
  - `answer`: Grounded explanation citing betweenness centrality scores of top authors in the active dataset.
  - `is_local_ai`: `false` (when Ollama offline) / `true` (when Ollama active).
  - `is_fallback`: `true` (when deterministic fallback active).
  - `model_used`: "Deterministic Research Logic Engine" (or "llama3.2").
  - `verified_context_used`: List of verified dataset facts.
