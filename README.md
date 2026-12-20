# AI Workforce Commander — Base-Paper Replication Prototype

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![NetworkX](https://img.shields.io/badge/NetworkX-3.7-blue)](https://networkx.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

A full-stack, research-oriented web application replicating the analytical scientometrics workflow of the research paper:

> **Paper Title:** *“Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration”*  
> **Authors:** Mehrdad Maghsoudi, Motahareh Kamrani Shahri, Mehrdad Agha Mohammad Ali Kermani, and Rahim Khanizad.

---

## Key Features

1. **Dataset Management & Ingestion:**
   - One-click instant loading of an illustrative 25-publication AI-HRM sample dataset.
   - Drag-and-drop CSV uploader with schema validation.
   - OpenAlex acquisition script (`scripts/fetch_openalex_data.py`) to fetch 500–2,000 real CC0-licensed publications via public API.
2. **Preprocessing & Disambiguation:**
   - Detection of duplicate DOIs and normalized titles.
   - Author name standardization (`Last, First M.` $\to$ `First M. Last`).
   - Keyword normalization and publication year bounds filtering.
   - Downloadable cleaned CSV.
3. **Co-Authorship Network Analysis:**
   - Undirected weighted graph construction using NetworkX.
   - Interactive force-directed Cytoscape.js network visualizer with node drag, zoom, pan, search, and cluster coloring.
   - Topological metrics: Density, Average Degree, Clustering Coefficient, Connected Components, Largest Component Size.
4. **Social Network Centrality Metrics:**
   - Degree Centrality ($C_D$)
   - Betweenness Centrality ($C_B$)
   - Closeness Centrality ($C_C$)
   - Eigenvector Centrality ($x_v$, with safe Katz fallback)
   - Academic mathematical formulas, definitions, and sortable author tables.
5. **Community Detection (Louvain Algorithm):**
   - Louvain modularity optimization ($Q$) partitioning the network into collaborative research clusters.
   - Community size distribution and prominent scholar identification.
6. **Keyword Co-Occurrence Network:**
   - Thematic network mapping conceptual intersections in AI-HRM scholarship.
   - Most frequent keywords and strongest co-occurrence relationships.
7. **TOPSIS Author Ranking:**
   - Technique for Order Preference by Similarity to Ideal Solution.
   - Interactive criteria weighting and benefit/cost direction toggles.
   - Full intermediate calculation matrix (raw, vector-normalized, weighted, and Euclidean distances).
8. **Local Privacy-Preserving AI Assistant (Ollama):**
   - Natural language research assistant grounded strictly in verified network metrics.
   - 100% local open-weight inference (`llama3.2` / `mistral`).
   - Automatic fallback to deterministic rule engine when Ollama is offline (zero external paid API dependencies).
9. **Archival Report Generation:**
   - One-click academic PDF report generation using ReportLab.
   - Structured CSV rankings export.

---

## Repository Structure

```text
d:/major project/
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── main.py          # App entrypoint & CORS
│   │   ├── api/v1/          # REST endpoints (datasets, analysis, llm, reports)
│   │   ├── core/            # Config & SQLAlchemy database setup
│   │   ├── models/          # Entity models (Dataset, Publication, Metrics)
│   │   ├── schemas/         # Pydantic v2 validation models
│   │   ├── services/        # Dataset cleaning & ReportLab PDF generator
│   │   ├── analysis/        # Co-authorship, Centralities, Louvain, Keywords, TOPSIS
│   │   └── llm/             # Ollama client & grounded assistant
│   ├── tests/               # Pytest automated test suite (13 tests)
│   ├── requirements.txt     # Python dependencies
│   ├── run.py               # Local server runner
│   └── pytest.ini           # Pytest configuration
├── frontend/                 # React + Vite Application
│   ├── src/
│   │   ├── pages/           # 12 Research modules & pages
│   │   ├── components/      # Cytoscape NetworkGraph, Cards, Badges, Layout
│   │   ├── services/        # REST API client
│   │   ├── context/         # Dataset & analysis state context
│   │   └── types/           # TypeScript domain definitions
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── data/
│   ├── sample/              # Illustrative AI-HRM sample CSV
│   ├── raw/                 # Uploaded/fetched datasets
│   ├── processed/           # Cleaned datasets
│   └── README.md            # Data provenance & licensing notes
├── scripts/
│   └── fetch_openalex_data.py # Reproducible OpenAlex API acquisition script
├── docs/
│   ├── ARCHITECTURE.md      # Architecture diagrams & component design
│   ├── METHODOLOGY.md       # Mathematical formulas & scientometric models
│   ├── BASE_PAPER_COMPARISON.md # Paper comparison & limitations disclosure
│   └── API.md               # REST API endpoints reference
├── start.bat                # 1-Click Windows Native Launcher
├── start.ps1                # PowerShell Native Launcher
├── .env.example             # Environment template
└── README.md
```


---

## Quickstart & Installation

### Prerequisites
- Python 3.11+ (Python 3.12 supported)
- Node.js 18+ and npm
- (Optional) [Ollama](https://ollama.com) for local AI assistant features

---

### 1. Backend Setup

Open a terminal in the `backend/` directory:

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run the automated test suite (13 tests verifying math & SNA algorithms)
python -m pytest -v

# Start the FastAPI backend server (runs on http://127.0.0.1:8000)
python run.py
```

*Interactive Swagger documentation is accessible at: `http://127.0.0.1:8000/docs`*

---

### 2. Frontend Setup

Open a second terminal in the `frontend/` directory:

```bash
cd frontend

# Install Node dependencies
npm install

# Run TypeScript compilation & production build check
npm run build

# Start the local development server (runs on http://localhost:3000)
npm run dev
```

Open your browser to `http://localhost:3000`.

---

### 3. Immediate 1-Click Verification

1. Navigate to `http://localhost:3000`.
2. Click **"Load Sample Dataset (Instant Demo)"**.
3. The platform will automatically load the curated sample, construct the co-authorship network, detect Louvain communities, compute 4 centrality metrics, and rank scholars with TOPSIS!
4. Navigate through the sidebar:
   - **Co-authorship Network**: Inspect the interactive Cytoscape network.
   - **SNA Centrality**: View rankings across Degree, Betweenness, Closeness, and Eigenvector.
   - **TOPSIS Ranking**: Adjust criterion weights and inspect intermediate calculations.
   - **Reports & Exports**: Click "Generate PDF Research Report" to download the report document.

---

### 4. Acquiring Real Bibliographic Data (OpenAlex)

To acquire real research metadata without paywalls:

```bash
python scripts/fetch_openalex_data.py --records 250 --output data/raw/openalex_ai_hrm.csv
```

Then in the web interface, click **Upload CSV Dataset** and select `data/raw/openalex_ai_hrm.csv`.

---

### 5. Native 1-Click Launcher (Windows)

To launch both the FastAPI backend and the React frontend simultaneously without Docker, simply double-click or run:

```cmd
start.bat
```

Or from PowerShell:

```powershell
./start.ps1
```


---

## Automated Test Suite

Run all automated unit and integration tests:

```bash
cd backend
python -m pytest -v
```

Tests cover:
- Co-authorship graph construction and collaboration weights
- Centrality metric calculations on known star network topologies
- Louvain community detection on distinct cliques
- Keyword normalization and co-occurrence matrices
- TOPSIS vector-normalization, cost criteria, and invalid weights
- CSV validation, duplicate detection, and title normalization
- End-to-end API vertical slice verification
# AI-Workforce-Commander
