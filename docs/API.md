# AI Workforce Commander — REST API Documentation

Base prefix: `/api/v1`

---

## 1. System Health & Status

### `GET /health` / `GET /api/v1/health`
Checks backend connectivity.
- **Response `200`:**
  ```json
  {
    "status": "online",
    "service": "AI Workforce Commander — Base-Paper Replication",
    "version": "1.0.0",
    "database": "connected",
    "local_ai_status": "enabled"
  }
  ```

---

## 2. Dataset Management

### `GET /api/v1/datasets`
Lists all uploaded and sample datasets.

### `POST /api/v1/datasets/sample`
Instantly loads the illustrative AI-HRM sample dataset for demo testing.

### `POST /api/v1/datasets/upload`
Uploads a bibliographic CSV file (multipart/form-data).

### `POST /api/v1/datasets/{dataset_id}/validate`
Validates CSV records against expected fields and flags duplicate DOIs or titles.

### `POST /api/v1/datasets/{dataset_id}/preprocess`
Executes deduplication, author name standardization, and keyword cleaning.

### `GET /api/v1/datasets/{dataset_id}/summary`
Returns aggregated overview stats (publication trends, top scholars, top keywords).

### `GET /api/v1/datasets/{dataset_id}/download-cleaned`
Downloads the cleaned CSV.

---

## 3. Research Analysis & SNA Engine

### `POST /api/v1/analysis/{dataset_id}/run`
Executes co-authorship network construction, centralities, Louvain communities, keywords, and default TOPSIS.
- **Query Parameters:**
  - `year_min` (int, optional)
  - `year_max` (int, optional)
  - `min_collaborations` (int, default=1)

### `GET /api/v1/analysis/{analysis_id}/network`
Returns serialized Cytoscape-compatible nodes and edges with topological metrics.

### `GET /api/v1/analysis/{analysis_id}/centrality`
Returns Degree, Betweenness, Closeness, and Eigenvector metrics with academic formulas and author rankings.

### `GET /api/v1/analysis/{analysis_id}/communities`
Returns Louvain community partition clusters and modularity score $Q$.

### `GET /api/v1/analysis/{analysis_id}/keywords`
Returns keyword co-occurrence network, frequent terms, and strongest pairwise relationships.

### `POST /api/v1/analysis/{analysis_id}/topsis`
Runs TOPSIS with user-customized criteria weights and benefit/cost directions.
- **Request Body:**
  ```json
  {
    "criteria": [
      { "criterion_key": "degree", "criterion_name": "Degree Centrality", "weight": 0.35, "is_benefit": true },
      { "criterion_key": "betweenness", "criterion_name": "Betweenness Centrality", "weight": 0.35, "is_benefit": true },
      { "criterion_key": "closeness", "criterion_name": "Closeness Centrality", "weight": 0.15, "is_benefit": true },
      { "criterion_key": "eigenvector", "criterion_name": "Eigenvector Centrality", "weight": 0.15, "is_benefit": true }
    ]
  }
  ```

### `GET /api/v1/analysis/{analysis_id}/export-csv`
Downloads a complete CSV of all scholars with centrality metrics, community assignment, and TOPSIS closeness scores.

---

## 4. Local AI & Reports

### `GET /api/v1/llm/status`
Checks local Ollama service and installed models.

### `POST /api/v1/llm/chat`
Submits research questions grounded in computed network context.

### `POST /api/v1/reports/{analysis_id}/generate`
Compiles an academic PDF report using ReportLab.

### `GET /api/v1/reports/{report_id}/download`
Downloads the compiled PDF document.
