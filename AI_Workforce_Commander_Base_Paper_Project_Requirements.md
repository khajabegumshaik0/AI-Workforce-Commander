# AI Workforce Commander --- Base-Paper Replication Prototype

## Project Requirements, Dataset Resources, Modules, Architecture, and Build Plan

**Research paper:** *Mapping the Landscape of AI-Driven Human Resource
Management: A Social Network Analysis of Research Collaboration*\
**Authors:** Mehrdad Maghsoudi, Motahareh Kamrani Shahri, Mehrdad Agha
Mohammad Ali Kermani, and Rahim Khanizad.

> **Project scope:** This is a research-analysis prototype based on the
> paper's analytical workflow. It is not an employee attendance,
> recruitment, payroll, or general HR management application. The
> paper's main methods include bibliographic-data analysis,
> co-authorship social network analysis, centrality measures, community
> detection, keyword network analysis, and TOPSIS ranking.

------------------------------------------------------------------------

## 1. Project Goal

Build a complete full-stack web application that imports bibliographic
research records, cleans and validates them, constructs author
collaboration networks, calculates social network metrics, identifies
communities, analyzes keyword co-occurrence, ranks authors using TOPSIS,
and displays reproducible results in a dashboard.

The system should follow the paper's methods as closely as possible.
**Do not claim exact reproduction of the original numerical results**
unless the original records and exact processing settings are available
and verified.

### Main outcomes

-   Import real research metadata from a documented source.
-   Analyze author collaboration patterns.
-   Calculate degree, betweenness, closeness, and eigenvector
    centrality.
-   Detect collaboration communities.
-   Analyze keyword co-occurrence and trends.
-   Calculate TOPSIS rankings from explicit criteria and weights.
-   Visualize results in an interactive dashboard.
-   Generate CSV/PDF reports with dataset provenance and methodology
    settings.
-   Optionally use a local LLM to explain results without paid API keys.

------------------------------------------------------------------------

## 2. Technology Stack

### Frontend

-   React.js
-   Vite
-   TypeScript
-   Tailwind CSS
-   shadcn/ui
-   React Router
-   TanStack Query
-   Recharts
-   Cytoscape.js (recommended for co-authorship networks)
-   Lucide React
-   React Hook Form and Zod

### Backend

-   Python 3.11+ (or a compatible version supported by dependencies)
-   FastAPI
-   Pydantic
-   Pandas
-   NumPy
-   SciPy
-   NetworkX
-   scikit-learn where appropriate
-   SQLAlchemy or SQLModel
-   Alembic migrations
-   pytest
-   python-multipart for file uploads

### Database

**Recommended:** Supabase PostgreSQL.

Use PostgreSQL for structured publication, author, keyword,
analysis-run, and results data. Keep the data-access layer modular.
MongoDB is possible but is not required for the first version.

Provide: - Supabase configuration through environment variables. - A
local PostgreSQL option using Docker Compose. - A demo/sample-data mode
that can run without Supabase credentials. - `.env.example` with
placeholders only---never commit secrets.

### Local LLM

-   Ollama
-   A configurable locally installed open-weight model compatible with
    the user's hardware.

LLM requirements: - No paid API keys. - No mandatory cloud LLM. - No
automatic fallback to a paid/remote service. - Show whether Ollama is
available and which local model is configured. - Core analysis must work
when Ollama is unavailable. - Use the LLM only for optional summaries,
explanations, and report narration. Mathematical calculations must be
performed by deterministic Python algorithms.

------------------------------------------------------------------------

## 3. Dataset Resources

The project needs **bibliographic metadata**, especially
publication-to-author relationships. Employee attendance, salary, or
recruitment datasets are not suitable for the base-paper replication
workflow.

### Recommended free or openly accessible sources

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Priority    Resource        Link                                                                                                                   Useful fields      Best use         Important notes
  ----------- --------------- ---------------------------------------------------------------------------------------------------------------------- ------------------ ---------------- ----------------------------
  1           OpenAlex        https://explore.openalex.org/                                                                                          Works, authors,    Primary source   OpenAlex data is available
                                                                                                                                                     institutions,      for building     under CC0; check current API
                                                                                                                                                     publication dates, author           documentation, access rules,
                                                                                                                                                     identifiers,       collaboration    and rate limits before
                                                                                                                                                     topics and some    networks         collection
                                                                                                                                                     keyword/abstract                    
                                                                                                                                                     information                         
                                                                                                                                                     depending on                        
                                                                                                                                                     record                              

  2           OpenAlex API    https://help.openalex.org/api/                                                                                         API usage          Reproducible     API behavior and
              documentation                                                                                                                          instructions       data acquisition requirements may change;
                                                                                                                                                                                         follow current documentation

  3           OpenAlex sample https://api.openalex.org/works?search=artificial%20intelligence%20human%20resource%20management&per-page=25            Sample search      Test the         This is a small sample
              query                                                                                                                                  results            acquisition      query, not a complete
                                                                                                                                                                        pipeline         research dataset

  4           Hugging Face    https://huggingface.co/datasets/ritikraj2425/ai-research-papers                                                        Reported dataset   Larger-scale     Broad AI coverage, not
              --- AI Research                                                                                                                        includes AI        pipeline testing specifically AI-HRM. Review
              Papers                                                                                                                                 research metadata                   the dataset card, version,
                                                                                                                                                     such as titles,                     schema, and CC BY 4.0
                                                                                                                                                     abstracts,                          attribution requirements
                                                                                                                                                     authors,                            before use
                                                                                                                                                     institutions,                       
                                                                                                                                                     topics/keywords                     
                                                                                                                                                     and other fields                    

  5           Crossref REST   https://www.crossref.org/documentation/retrieve-metadata/rest-api/                                                     Titles,            Supplement or    Not all records have
              API                                                                                                                                    contributors, DOI, cross-check      abstracts or complete author
              documentation                                                                                                                          dates, venue and   bibliographic    metadata
                                                                                                                                                     abstracts where    metadata         
                                                                                                                                                     deposited                           

  6           Crossref sample https://api.crossref.org/works?query.bibliographic=artificial%20intelligence%20human%20resource%20management&rows=20   Small sample of    Test Crossref    A sample query, not the
              query                                                                                                                                  search results     import           original paper's dataset

  7           Kaggle datasets https://www.kaggle.com/datasets                                                                                        Varies by dataset  Discover         Inspect each dataset's
                                                                                                                                                                        additional       schema, provenance, license,
                                                                                                                                                                        research-paper   and upload date
                                                                                                                                                                        metadata         

  8           Kaggle arXiv    https://www.kaggle.com/dsv/6015950                                                                                     Broad STEM         Stress-test the  Not an AI-HRM-specific
              dataset listing                                                                                                                        research metadata, pipeline on many dataset. Verify the current
                                                                                                                                                     depending on the   papers           listing, files, schema, and
                                                                                                                                                     published dataset                   license before use
                                                                                                                                                     version                             

  9           Web of Science  https://www.webofscience.com/                                                                                          Bibliographic      Closest match to May require
                                                                                                                                                     records and        the paper's      institutional/subscription
                                                                                                                                                     citation metadata, stated source if access. Do not bypass access
                                                                                                                                                     depending on       authorized       restrictions
                                                                                                                                                     institutional      access exists    
                                                                                                                                                     access                              
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

### Dataset selection recommendation

1.  Start with **OpenAlex** for the main real dataset.
2.  Search for records relating to:
    -   artificial intelligence in human resource management
    -   AI-driven HRM
    -   HR analytics
    -   workforce analytics
    -   AI-based performance management
    -   human resource information systems and AI
    -   machine learning in human resource management
3.  Collect approximately **500--2,000 relevant publications if the
    search results support it**. Do not invent records to reach a
    target.
4.  Use the Hugging Face AI research dataset or a permitted arXiv
    metadata dataset for pipeline testing at larger scale, but clearly
    label the different scope.
5.  Use the sample CSV only to test the software. Never label
    illustrative or synthetic rows as real publications.
6.  If authorized Web of Science records can be obtained, use them for a
    closer comparison with the paper.
7.  Save the source, access date, query, license/access notes, and
    dataset checksum with each dataset version.

### Important data limitation

The paper describes a Web of Science Core Collection analysis and
reports large-scale author/collaboration figures. Those original records
may not be publicly downloadable. Unless the exact source records and
methodology settings are obtained, this project is a
**methodology-inspired replication prototype using an available
dataset**, not an exact numerical reproduction.

### Suggested internal CSV schema

Support these fields when available:

``` csv
publication_id,title,authors,author_ids,affiliations,publication_year,abstract,keywords,doi,source,document_type,citation_count
```

Requirements: - Accept alternative column names and provide a
column-mapping screen. - Support semicolon, pipe, or configurable
delimiters for multi-value fields. - Preserve raw/original author names
and keywords alongside normalized values. - Allow missing abstracts,
keywords, and author IDs without blocking all analysis. - Keep synthetic
demo records visibly marked as illustrative. - Do not automatically
merge authors solely because names are similar.

### Dataset acquisition procedure

-   Create a reproducible Python script for collecting records from a
    permitted source.
-   Use the source's current API documentation and terms.
-   Filter by topic and publication date where appropriate.
-   Paginate safely and respect rate limits.
-   Save raw metadata separately from cleaned output.
-   Record the exact query, source, date collected, and data version.
-   Do not bypass paywalls or scrape sources in violation of their
    terms.
-   Include a `data/README.md` explaining the origin and license of
    every included dataset.

------------------------------------------------------------------------

## 4. Required Application Modules

### Module 1 --- Dataset Management

-   Upload CSV.
-   Preview the first 100 rows.
-   Map source columns to internal fields.
-   Validate required fields.
-   Show row count, unique authors, missing values, duplicates, and year
    range.
-   Display data-source and license notes.
-   Import history and dataset selection.
-   Download sample CSV and cleaned CSV.
-   Provide clear success, warning, loading, and error states.
-   Enforce file-size and row limits.

### Module 2 --- Data Preprocessing

-   Normalize whitespace, punctuation, and case where appropriate.
-   Detect duplicate publications using DOI and normalized title.
-   Validate publication years.
-   Parse author lists and keyword lists.
-   Preserve original values for traceability.
-   Report missing fields and excluded records.
-   Provide transparent author-disambiguation rules and manual
    correction.
-   Export the cleaned dataset.

### Module 3 --- Co-authorship Network

-   Nodes represent authors.
-   An edge connects authors who co-authored at least one publication.
-   Edge weight represents shared-publication count when weighted
    analysis is selected.
-   Calculate node and edge counts, connected components, density,
    average degree, clustering coefficient where defined, isolated
    authors, and largest connected component.
-   Provide interactive network visualization.
-   Allow node size by selected metric, edge thickness by collaboration
    strength, author search, year filtering, and minimum-edge-weight
    filtering.
-   Use efficient filtering or graph sampling for large networks.

### Module 4 --- Social Network Analysis

Calculate: 1. Degree centrality. 2. Betweenness centrality. 3. Closeness
centrality. 4. Eigenvector centrality.

For each metric: - Explain the metric in simple language. - Show
sortable author rankings. - Visualize results. - Export results to
CSV. - Save algorithm parameters and graph configuration. - Handle
disconnected graphs and convergence failures transparently.

### Module 5 --- Community Detection

-   Implement a documented algorithm such as Louvain when available and
    suitable.
-   Assign community IDs to authors.
-   Display communities in the network view.
-   Show community sizes and prominent authors.
-   Filter by community.
-   Calculate modularity where supported.
-   Save parameters and random seed when relevant.
-   Explain that graph communities are structural collaboration patterns
    and do not automatically prove formal research groups.

### Module 6 --- Keyword Network Analysis

-   Create a node for each normalized keyword.
-   Connect keywords that occur in the same publication.
-   Weight edges by co-occurrence count.
-   Display keyword frequencies, co-occurrence matrix, strongest
    relationships, and interactive network.
-   Filter by year range.
-   Compare keyword trends across periods where data supports it.
-   Export keyword counts and edges.
-   Keep publisher-provided keywords separate from any locally extracted
    keywords.
-   Optional abstract-based extraction may be added, but must be
    labelled by method and must not be required for core analysis.

### Module 7 --- TOPSIS Author Ranking

Implement the Technique for Order Preference by Similarity to Ideal
Solution (TOPSIS).

Possible decision criteria: - Degree centrality. - Betweenness
centrality. - Closeness centrality. - Eigenvector centrality.

Requirements: - Let users choose available criteria. - Let users
configure non-negative weights with a positive total. - Specify
benefit/cost direction for each criterion. - Calculate the normalized
decision matrix, weighted matrix, ideal best/worst solutions, distances,
closeness coefficients, and ranks. - Show intermediate calculations. -
Export results to CSV. - Handle constant columns, missing values,
invalid weights, and ties. - Label default weights as illustrative
unless the paper explicitly specifies them. - Do not claim exact
reproduction of the paper's TOPSIS results unless its exact criteria,
weights, normalization, and preprocessing are verified.

### Module 8 --- Research Dashboard

Show live backend-calculated summary cards: - Publications. - Unique
authors. - Collaboration edges. - Detected communities. - Unique
keywords. - Latest analysis status.

Charts: - Publications by year. - Most productive authors. - Authors
ranked by selected centrality. - Community sizes. - Keyword frequency. -
Network preview. - Recent analysis runs.

Provide dataset and date filters. Do not hardcode results into the
dashboard.

### Module 9 --- Local LLM Research Assistant

Use Ollama with a configurable local model.

Possible questions: - What does betweenness centrality mean in this
dataset? - Which authors have the highest degree centrality? - What are
the largest collaboration communities? - Which keywords are most
frequent? - What does the TOPSIS ranking indicate? - What are the
limitations of this analysis? - Summarize the current analysis for a
project review.

Requirements: - Retrieve verified metrics and relevant records from the
backend. - Ground answers in the supplied context. - Distinguish
measured facts from interpretation. - Acknowledge unavailable data. -
Never invent statistics, authors, citations, or findings. - Never
silently modify raw data or analysis settings. - Display local model
status. - Continue to support all core modules when Ollama is
unavailable. - Provide setup instructions that account for available
RAM, CPU, and GPU.

### Module 10 --- Reports and Exports

Generate PDF and CSV outputs containing: - Dataset provenance and
description. - Preprocessing decisions. - Analysis configuration. -
Network statistics. - Centrality metrics. - Community results. -
Keyword-network findings. - TOPSIS criteria, weights, intermediate
calculations, and rankings. - Charts where practical. - Limitations and
reproducibility information. - AI-generated narrative clearly labelled
as interpretation if used.

### Module 11 --- Base Paper Comparison and Methodology

Create a page comparing the paper's documented method with the
implementation: - Method described in the paper. - Method implemented. -
Dataset source and coverage. - Preprocessing differences. - Algorithm
parameters. - Results that can be compared. - Results that cannot be
verified. - Limitations and future work.

Do not silently fill in undocumented details or claim that different
datasets yield the paper's exact results.

### Module 12 --- Settings and System Status

-   Backend health.
-   Database connection status.
-   Ollama availability and configured model.
-   Dataset limits.
-   API/frontend configuration.
-   Version and reproducibility information.
-   Clear troubleshooting messages.

**Do not add employee face recognition, attendance, payroll,
recruitment, or employee-task allocation to this base-paper replication
version.** These are separate product features and are not the core
analytical methods of the selected paper.

------------------------------------------------------------------------

## 5. Suggested Architecture

``` text
React + Vite Frontend
        |
        | REST API / JSON
        v
FastAPI Backend
        |
        +--> Dataset Import and Validation
        |
        +--> Preprocessing Service
        |
        +--> NetworkX Co-authorship Graph
        |
        +--> Centrality Metrics
        |
        +--> Community Detection
        |
        +--> Keyword Co-occurrence
        |
        +--> TOPSIS Ranking
        |
        +--> Report Generation
        |
        +--> Optional Ollama Local LLM
        |
        v
Supabase PostgreSQL / Local PostgreSQL
```

### Suggested frontend navigation

1.  Overview
2.  Datasets
3.  Data Preprocessing
4.  Co-authorship Network
5.  Social Network Analysis
6.  Community Detection
7.  Keyword Analysis
8.  TOPSIS Ranking
9.  Local Research Assistant
10. Reports
11. Methodology Comparison
12. Settings

### UI/UX direction

-   Professional research-analytics SaaS design.
-   Dark navy/slate theme with restrained teal or blue accents.
-   Accessible contrast and responsive layout.
-   Sidebar navigation and top bar with dataset/system status.
-   Clear tables, filters, charts, tooltips, and detail panels.
-   Loading skeletons, empty states, validation feedback, and error
    messages.
-   No non-functional buttons or decorative controls that pretend to
    work.

------------------------------------------------------------------------

## 6. Suggested Database Entities

Use normalized tables or equivalent models for: - `datasets` -
`publications` - `authors` - `publication_authors` - `affiliations` -
`publication_keywords` - `keywords` - `analysis_runs` -
`network_metrics` - `author_communities` - `keyword_cooccurrences` -
`topsis_configurations` - `topsis_rankings` - `report_metadata` -
`users` if authentication is enabled

Include: - Primary and foreign keys. - Appropriate indexes and unique
constraints. - Creation/update timestamps. - Dataset version/checksum. -
Analysis configuration and provenance. - Database migrations.

Avoid storing all analysis results only in a single unstructured JSON
blob.

------------------------------------------------------------------------

## 7. Suggested REST API

Use `/api/v1` as the API prefix. Adapt endpoints to the final
implementation.

``` text
GET    /api/v1/health
GET    /api/v1/datasets
POST   /api/v1/datasets/upload
GET    /api/v1/datasets/{dataset_id}
POST   /api/v1/datasets/{dataset_id}/validate
POST   /api/v1/datasets/{dataset_id}/preprocess
GET    /api/v1/datasets/{dataset_id}/summary
POST   /api/v1/analysis/{dataset_id}/network
GET    /api/v1/analysis/{analysis_id}/network
POST   /api/v1/analysis/{analysis_id}/centrality
POST   /api/v1/analysis/{analysis_id}/communities
POST   /api/v1/analysis/{analysis_id}/keywords
POST   /api/v1/analysis/{analysis_id}/topsis
GET    /api/v1/analysis/{analysis_id}/results
GET    /api/v1/analysis/{analysis_id}/export
GET    /api/v1/llm/status
POST   /api/v1/llm/chat
POST   /api/v1/reports/{analysis_id}/generate
```

Use request validation, structured error responses, configured CORS
origins, and background jobs/status polling for expensive analyses where
needed.

------------------------------------------------------------------------

## 8. Recommended Repository Structure

``` text
ai-workforce-commander/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── features/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── lib/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── analysis/
│   │   ├── llm/
│   │   ├── repositories/
│   │   └── utils/
│   └── tests/
├── data/
│   ├── sample/
│   ├── raw/
│   └── processed/
├── scripts/
├── docs/
├── docker-compose.yml
├── .env.example
└── README.md
```

------------------------------------------------------------------------

## 9. Reproducibility and Research Integrity

For every analysis run, record: - Dataset ID/version/checksum. - Source,
collection date, and query. - Preprocessing options. - Selected
publication-year range. - Graph construction and weighting settings. -
Centrality implementation settings. - Community-detection algorithm,
parameters, and random seed if applicable. - TOPSIS criteria, weights,
and benefit/cost directions. - Software/library versions where
practical. - Timestamp and analysis status.

Distinguish the following in the UI and reports: 1. Original paper
dataset, only if actually obtained. 2. Real external bibliographic
dataset. 3. Synthetic or illustrative demo data.

Do not claim that an external dataset reproduces the original paper's
reported numbers. If the original Web of Science records or exact
settings are unavailable, explicitly describe the project as a
replication prototype using available bibliographic data.

------------------------------------------------------------------------

## 10. Testing Requirements

Create automated tests for: - CSV parsing and column mapping. - Missing
values and duplicate detection. - Author parsing and publication-author
relationships. - Graph construction on a small known dataset. -
Centrality values on known graphs. - Community detection behavior. -
Keyword co-occurrence counts. - TOPSIS intermediate calculations and
rankings. - Invalid weights, constant columns, missing data, and ties. -
API request validation. - Database persistence. - Ollama-unavailable
fallback. - CSV/PDF exports.

Include a deterministic test dataset with known expected values. Run the
tests and fix failures rather than merely creating test files.

------------------------------------------------------------------------

## 11. Build Plan

### Phase 1 --- Foundation

-   Create repository and architecture.
-   Configure React/Vite and FastAPI.
-   Add `.env.example`.
-   Set up PostgreSQL models and migrations.
-   Add clearly labelled illustrative CSV.

### Phase 2 --- Data pipeline

-   Implement upload, preview, column mapping, validation, and
    preprocessing.
-   Create reproducible OpenAlex/Crossref acquisition scripts.
-   Store dataset provenance and checksums.

### Phase 3 --- Core research algorithms

-   Build the co-authorship graph.
-   Implement centrality measures.
-   Implement community detection.
-   Implement keyword co-occurrence.
-   Implement TOPSIS and intermediate calculation output.
-   Validate with deterministic tests.

### Phase 4 --- Frontend

-   Build dataset pages and dashboard.
-   Connect every chart and table to real backend endpoints.
-   Add interactive network exploration and filters.
-   Add loading, empty, and error states.

### Phase 5 --- Persistence and local AI

-   Connect Supabase or local PostgreSQL.
-   Save datasets and analysis runs.
-   Add optional Ollama status and grounded research assistant.
-   Verify the core application works with Ollama disabled.

### Phase 6 --- Reports and verification

-   Generate CSV/PDF reports.
-   Add methodology comparison.
-   Run tests and fix integration bugs.
-   Document setup and limitations.

------------------------------------------------------------------------

## 12. Final Acceptance Checklist

The project is ready for Review 2 demonstration when:

-   [ ] Frontend and backend start using documented commands.
-   [ ] Sample data loads and is labelled correctly.
-   [ ] A user can upload and validate a real bibliographic CSV.
-   [ ] The application builds a graph from publication-author
    relationships.
-   [ ] Centrality metrics are calculated from the graph.
-   [ ] Communities are detected and visualized.
-   [ ] Keyword co-occurrence analysis works.
-   [ ] TOPSIS rankings use configurable criteria and weights.
-   [ ] Dashboard metrics come from backend calculations, not hardcoded
    values.
-   [ ] Results and analysis settings can be saved.
-   [ ] CSV exports work; PDF reports are implemented.
-   [ ] Ollama is optional and no paid LLM API key is required.
-   [ ] Tests cover core algorithms.
-   [ ] Dataset provenance, licensing notes, and limitations are
    documented.
-   [ ] The system does not claim exact reproduction without the
    original data and settings.

------------------------------------------------------------------------

## 13. Master Instruction for an AI Coding Agent

Act as a senior full-stack engineer, React developer, Python/FastAPI
developer, data scientist, and UI/UX engineer. Build the complete **AI
Workforce Commander --- Base-Paper Replication Prototype** according to
this document.

Do not stop after generating a plan or static mockup. Create the project
files, implement the core workflow, connect the frontend to the backend,
run available tests, and fix errors. Start with a working vertical
slice:

**Upload CSV → validate/preprocess → build co-authorship network →
calculate centrality → display results.**

Then implement community detection, keyword analysis, TOPSIS,
persistence, reports, and the optional Ollama assistant.

Generate complete files rather than disconnected snippets. Provide exact
terminal commands, setup instructions, and troubleshooting guidance. If
a step needs credentials, external access, or manual configuration,
identify it explicitly. Never fabricate research records, metrics,
citations, or results.
