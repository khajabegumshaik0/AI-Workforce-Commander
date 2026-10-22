# AI Workforce Commander — Datasets Documentation

## Provenance, Taxonomy, and Licensing

This research prototype strictly adheres to scientific integrity standards and distinguishes between illustrative test data, real external bibliographic data, and the original base paper's dataset.

### 1. Illustrative Sample Dataset (`data/sample/sample_ai_hrm_publications.csv`)
- **Type**: Synthetic Demonstration & Illustrative Data.
- **Purpose**: Immediate software pipeline testing, unit testing, and instant prototype demonstration without requiring external internet or API access.
- **Records**: 25 curated academic publication records modeling AI-driven Human Resource Management (AI-HRM) research.
- **Features**: Realistic co-authorship clusters, overlapping author networks (Elena Rostova, David K. Miller, Chen Wei, etc.), diverse academic institutions, and rich domain keywords.
- **License**: Creative Commons Zero (CC0 1.0 Universal) / Public Domain dedication.

### 2. Real External Research Dataset (OpenAlex Acquisition)
- **Source**: [OpenAlex](https://openalex.org/) (an open and comprehensive catalog of scholarly papers, authors, and institutions).
- **Access / License**: All OpenAlex data is dedicated to the public domain under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Acquisition Script**: Run `python scripts/fetch_openalex_data.py --records 500 --output data/raw/openalex_ai_hrm.csv` to fetch up to 2,000 real research works via the OpenAlex REST API.
- **Query Filter**: Works mentioning "artificial intelligence" AND ("human resource management" OR "talent acquisition" OR "workforce analytics" OR "algorithmic recruitment").

### 3. Original Paper Dataset Notice
- **Base Paper**: *“Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration”*
- **Authors**: Mehrdad Maghsoudi, Motahareh Kamrani Shahri, Mehrdad Agha Mohammad Ali Kermani, Rahim Khanizad.
- **Original Source**: Web of Science Core Collection (Clarivate Analytics).
- **Access Constraint**: Web of Science records require institutional subscription credentials and cannot be redistributed without publisher licensing.
- **Methodological Statement**: This application replicates the analytical methods (centrality measures, Louvain community detection, keyword co-occurrence graph, and TOPSIS ranking) described in the paper. Numerical values calculated on different datasets will reflect those datasets' specific network topology and should not be claimed as an exact numerical match of the paper's original proprietary dataset.
