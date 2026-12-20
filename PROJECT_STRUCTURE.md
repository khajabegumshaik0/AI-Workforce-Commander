# AI Workforce Commander — Complete Project Structure Inventory

## 1. Overview
- **Project Name:** AI Workforce Commander
- **Scientific Reference:** Base-Paper Replication of *Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration* (Maghsoudi et al., 2023).
- **Architecture Pattern:** Decoupled Full-Stack Architecture
  - **Frontend:** React 18, TypeScript 5.4, Vite 5, TailwindCSS 3.4, Recharts, Cytoscape.js.
  - **Backend:** FastAPI 0.110+, Python 3.12, SQLAlchemy 2.0+, NetworkX 3.2+, ReportLab 4.1+, Pydantic 2.6+.
  - **Database:** SQLite (Default zero-configuration local file: `data/ai_workforce.db`) with Supabase/PostgreSQL compatibility.
  - **AI Integration:** Local Ollama open-weight LLM (`llama3.2`) with 100% deterministic mathematical and scientific fallback.

---

## 2. Directory Tree & Inventory

```
d:\major project\
│
├── .env.example                                # Master environment variables template
├── .gitignore                                  # Git exclusion configuration
├── AI_Workforce_Commander_Base_Paper_Project_Requirements.md # Academic specifications & methodology requirements
├── README.md                                   # Root project overview and quickstart guide
├── TODO.md                                     # Live task tracker and audit execution log
├── AUDIT_REPORT.md                             # Comprehensive technical audit report
├── PROJECT_STRUCTURE.md                        # Folder & file inventory documentation
├── API_AUDIT.md                                # Detailed frontend-to-backend endpoint verification
├── TEST_REPORT.md                              # Automated test execution commands and logs
├── CHANGELOG_AUDIT.md                          # Record of all audit modifications
├── start.bat                                   # Windows Command Prompt dual-service launcher
├── start.ps1                                   # Windows PowerShell dual-service launcher
│
├── backend/                                    # Python FastAPI backend service
│   ├── .env.example                            # Backend-specific environment variables template
│   ├── pytest.ini                              # Pytest test discovery and configuration
│   ├── requirements.txt                        # Backend dependencies
│   ├── run.py                                  # Uvicorn entrypoint for development server
│   │
│   ├── app/
│   │   ├── main.py                             # FastAPI application factory, lifespan, CORS, and root endpoints
│   │   │
│   │   ├── analysis/                           # Core mathematical & SNA algorithms
│   │   │   ├── centrality.py                   # Degree, betweenness, closeness, eigenvector centralities
│   │   │   ├── coauthorship.py                 # Graph construction, edge weighting, network topology
│   │   │   ├── communities.py                  # Louvain modularity optimization & community detection
│   │   │   ├── keywords.py                     # Keyword co-occurrence network extraction & frequency
│   │   │   └── topsis.py                       # TOPSIS multi-criteria decision analysis & vector normalization
│   │   │
│   │   ├── api/
│   │   │   └── v1/                             # Version 1 REST API routers
│   │   │       ├── router.py                   # Router aggregator for v1 endpoints
│   │   │       ├── datasets.py                 # Dataset upload, preview, validation, summary, and download
│   │   │       ├── analysis.py                 # Network execution, SNA metrics, TOPSIS, CSV export
│   │   │       ├── llm.py                      # Ollama local AI status and grounded research chat
│   │   │       └── reports.py                  # PDF report generation and download
│   │   │
│   │   ├── core/                               # Core infrastructure & configuration
│   │   │   ├── config.py                       # Pydantic SettingsConfigDict, paths, and CORS settings
│   │   │   └── database.py                     # SQLAlchemy engine, session maker, get_db dependency, init_db
│   │   │
│   │   ├── llm/                                # Local open-weight LLM clients
│   │   │   └── ollama_client.py                # Ollama HTTP API client with deterministic fallback logic
│   │   │
│   │   ├── models/                             # SQLAlchemy ORM data entities
│   │   │   ├── __init__.py                     # Model exports
│   │   │   └── entities.py                     # Dataset, Publication, Author, AnalysisRun, AuthorMetric, etc.
│   │   │
│   │   ├── schemas/                            # Pydantic validation schemas
│   │   │   └── pydantic_models.py              # Request/response DTOs, network nodes, TOPSIS configurations
│   │   │
│   │   └── services/                           # Business logic service layer
│   │       ├── dataset_service.py              # CSV parsing, deduplication, relational DB ingestion
│   │       └── report_service.py               # ReportLab PDF synthesis and academic styling
│   │
│   └── tests/                                  # Automated backend test suite
│       ├── test_api.py                         # End-to-end API integration tests
│       ├── test_coauthorship.py                # Co-authorship graph topology tests
│       ├── test_communities.py                 # Louvain community & keyword network tests
│       ├── test_preprocessing.py               # Data cleaning & deduplication tests
│       └── test_topsis.py                      # TOPSIS mathematical ranking & edge cases
│
├── data/                                       # Storage directory for data files
│   ├── README.md                               # Data provenance and license notice
│   ├── ai_workforce.db                         # SQLite local database
│   ├── raw/                                    # Uploaded raw CSV files
│   ├── processed/                              # Cleaned, standardized CSV files
│   ├── reports/                                # Generated academic PDF reports
│   └── sample/                                 # Included demo data
│       └── sample_ai_hrm_publications.csv      # 25-publication illustrative AI-HRM dataset
│
├── docs/                                       # Project documentation
│   ├── API.md                                  # API documentation
│   ├── ARCHITECTURE.md                         # Architecture explanation
│   ├── BASE_PAPER_COMPARISON.md                # Base paper alignment and replication scope
│   └── METHODOLOGY.md                          # SNA & TOPSIS mathematical definitions
│
├── frontend/                                   # React + TypeScript frontend
│   ├── index.html                              # Single-page application root HTML
│   ├── package.json                            # Node dependencies and scripts
│   ├── package-lock.json                       # Exact dependency lockfile
│   ├── postcss.config.js                       # PostCSS plugins (TailwindCSS, Autoprefixer)
│   ├── tailwind.config.js                      # Tailwind theme colors, fonts, and dark mode
│   ├── tsconfig.json                           # TypeScript compiler configuration
│   ├── tsconfig.node.json                      # Node TypeScript configuration
│   ├── vite.config.ts                          # Vite build tool and API reverse proxy configuration
│   │
│   ├── dist/                                   # Production build output
│   │   ├── index.html
│   │   └── assets/
│   │
│   └── src/                                    # Frontend source code
│       ├── main.tsx                            # React DOM entry point
│       ├── App.tsx                             # Router setup for all 12 modules
│       ├── index.css                           # Tailwind CSS utilities and custom scrollbars
│       │
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Header.tsx                  # Global header with active dataset badge & health
│       │   │   ├── Layout.tsx                  # Page layout shell
│       │   │   └── Sidebar.tsx                 # 12-module navigation sidebar
│       │   ├── network/
│       │   │   └── NetworkGraph.tsx            # Interactive Cytoscape.js network visualizer
│       │   └── ui/
│       │       ├── Badge.tsx                   # Tag and status pill component
│       │       ├── Button.tsx                  # Action button with loading spinners
│       │       ├── Card.tsx                    # Glassmorphism container card
│       │       └── Skeleton.tsx                # Loading placeholder skeleton
│       │
│       ├── context/
│       │   └── DatasetContext.tsx              # React Context for active dataset & analysis run state
│       │
│       ├── pages/                              # 12 Application Module Pages
│       │   ├── OverviewPage.tsx                # Module 8: Dashboard overview & publication trends
│       │   ├── DatasetsPage.tsx                # Module 1: Dataset management, upload, and record preview
│       │   ├── PreprocessingPage.tsx           # Module 2: Deduplication, normalization, and validation
│       │   ├── CoauthorshipPage.tsx            # Module 3: Interactive co-authorship network
│       │   ├── SocialNetworkAnalysisPage.tsx   # Module 4: 4 Centrality dimensions & author rankings
│       │   ├── CommunityDetectionPage.tsx      # Module 5: Louvain clusters & modularity metrics
│       │   ├── KeywordAnalysisPage.tsx         # Module 6: Keyword co-occurrence & frequency
│       │   ├── TopsisRankingPage.tsx           # Module 7: TOPSIS multi-criteria ranking
│       │   ├── ResearchAssistantPage.tsx       # Module 10: Grounded research assistant chat
│       │   ├── ReportsPage.tsx                 # Module 9: PDF report generation & CSV exports
│       │   ├── MethodologyPage.tsx             # Academic comparison & methodology notes
│       │   └── SettingsPage.tsx                # System health, configuration, and diagnostics
│       │
│       ├── services/
│       │   └── api.ts                          # Typed API client connecting to FastAPI backend
│       │
│       └── types/
│           └── index.ts                        # TypeScript interfaces for entities and responses
│
└── scripts/
    └── fetch_openalex_data.py                  # OpenAlex REST API bibliographic data harvester
```

---

## 3. Technology Stack Inventory

| Component | Technology | Version | Purpose |
|---|---|---|---|
| Frontend Runtime | Node.js | v24.7.0 | Development tooling |
| Package Manager | npm | 11.5.1 | Frontend package management |
| Web Framework | React | ^18.2.0 | UI component library |
| Language | TypeScript | ^5.4.2 | Strict type safety |
| Build Tool | Vite | ^5.1.6 | Fast bundling & dev proxy |
| Network Graphing | Cytoscape.js | ^3.28.1 | Graph visualization |
| Charting | Recharts | ^2.12.3 | SVG metric charts |
| Backend Runtime | Python | 3.12.0 | High-performance scientific computation |
| Web Framework | FastAPI | >=0.110.0 | Asynchronous REST API |
| ASGI Server | Uvicorn | >=0.28.0 | Web server |
| Graph Computation | NetworkX | >=3.2.1 | Network topology, centrality, Louvain |
| Data Processing | Pandas & NumPy | >=2.2.1 / >=1.26.4 | Vectorized data processing |
| Database ORM | SQLAlchemy | >=2.0.28 | Database modeling and queries |
| PDF Synthesis | ReportLab | >=4.1.0 | Academic PDF generation |
| Local LLM | Ollama | HTTP API | Open-weight local AI (optional) |
| Test Framework | Pytest | >=8.1.1 | Automated testing |
