# AI Workforce Commander — System Architecture

## Overview

The **AI Workforce Commander Prototype** is a full-stack academic research software platform replicating the social network analysis (SNA) and multi-criteria decision-making workflow of:
*“Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration”* (Maghsoudi et al., 2023).

```mermaid
graph TD
    Client[React + Vite Frontend\nTailwind CSS • Cytoscape.js • Recharts] -->|REST API / JSON| API[FastAPI Backend\nPython 3.12 • Pydantic v2]
    
    subgraph Backend Pipeline
        API --> DB[(SQLAlchemy ORM\nSQLite Demo / Supabase PostgreSQL)]
        API --> Preproc[Dataset Preprocessing\nValidation & Deduplication]
        Preproc --> SNA[NetworkX Graph Engine\nUndirected Co-authorship G]
        SNA --> Cent[Centrality Module\nDegree • Betweenness • Closeness • Eigenvector]
        SNA --> Comm[Community Detection\nLouvain Modularity Q Optimization]
        Preproc --> Keyw[Keyword Co-occurrence\nMatrix & Thematic Clusters]
        Cent --> TOPSIS[TOPSIS Ranking Engine\nVector Normalization & Euclidean Benchmarks]
        TOPSIS --> Report[ReportLab Engine\nAcademic PDF & CSV Reports]
        API --> Ollama[Local Ollama LLM\nOpen-Weight Inference or Grounded Fallback]
    end
```

## Architectural Layers

### 1. Presentation Layer (`frontend/`)
- **React 18 + Vite + TypeScript**: Fast single-page application with modular routing.
- **Cytoscape.js (`NetworkGraph.tsx`)**: Physics-based interactive force-directed graph with `cose` layout, real-time node drag, pan/zoom controls, and cluster coloring.
- **Recharts**: Responsive statistical visualizations for publication trends, author distributions, and keyword co-occurrence frequencies.
- **Lucide React & Tailwind CSS**: Professional dark navy/slate academic aesthetic (`#090d16`, `#0f172a`, `#151e2e`) with restrained teal accents (`#14b8a6`).

### 2. API & Application Layer (`backend/app/`)
- **FastAPI**: Asynchronous REST API prefix `/api/v1` with Pydantic v2 data models.
- **`app/services/dataset_service.py`**: Safe CSV parsing, multi-value parsing, DOI/title deduplication, and author name standardization.
- **`app/analysis/`**: Pure Python and NumPy mathematical implementations:
  - `coauthorship.py`: Builds undirected collaboration networks and computes topological metrics.
  - `centrality.py`: Degree, Betweenness, Closeness, and Eigenvector centralities with safe Katz fallback.
  - `communities.py`: Louvain modularity clustering and prominent scholar identification.
  - `keywords.py`: Normalized keyword frequency and co-occurrence edge extraction.
  - `topsis.py`: Multi-criteria decision analysis with full intermediate matrix transparency.

### 3. Persistence Layer (`backend/app/models/`)
- **SQLAlchemy 2.0 ORM**:
  - `datasets`: Metadata, row count, checksums, and file paths.
  - `publications`: Titles, authors, DOIs, years, keywords, and citations.
  - `authors`: Unique normalized scholar profiles.
  - `analysis_runs`: Run parameters, random seeds, and topological summaries.
  - `author_metrics`: Stored centrality measures, community IDs, and TOPSIS closeness scores.
  - `report_metadata`: Archival report logs.
- **Zero-Setup Demo Mode**: Uses local SQLite (`./data/ai_workforce.db`) by default. Seamlessly switches to Supabase or PostgreSQL via `DATABASE_URL`.

### 4. Local AI & Privacy Layer (`backend/app/llm/`)
- **Ollama Client**: Queries local open-weight models (`llama3.2` or `mistral`) via HTTP.
- **Grounded Verification**: System prompts inject strictly measured network metrics.
- **Deterministic Fallback**: If Ollama is offline, a rule-based scientific inference engine answers research questions deterministically without crashing and without cloud API costs.
