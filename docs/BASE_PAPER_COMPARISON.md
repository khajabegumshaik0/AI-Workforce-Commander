# Base Paper Comparison & Research Limitations Report

**Target Paper:** *Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration*  
**Authors:** Mehrdad Maghsoudi, Motahareh Kamrani Shahri, Mehrdad Agha Mohammad Ali Kermani, and Rahim Khanizad.

---

## 1. Methodological Comparison Matrix

| Analysis Dimension | Base Paper Methodology | Prototype Software Implementation | Alignment & Integrity Status |
| :--- | :--- | :--- | :--- |
| **Data Source** | Web of Science (WoS) Core Collection (Clarivate Analytics) | OpenAlex REST API (CC0) & Curated Illustrative Sample CSV | **Methodological Match / Data Scope Differs** (Proprietary WoS data cannot be bundled without institutional subscription) |
| **Network Type** | Undirected co-authorship network | Undirected weighted graph via NetworkX $G = (V, E, W)$ | **Exact Algorithmic Match** |
| **Centrality Metrics** | Degree, Betweenness, Closeness, Eigenvector | Degree, Betweenness, Closeness, Eigenvector (with Katz fallback) | **Exact Algorithmic Match** |
| **Community Detection** | Louvain modularity optimization | Louvain modularity optimization (`nx.community.louvain_communities`) | **Exact Algorithmic Match** |
| **Keyword Analysis** | Keyword co-occurrence network and frequency ranking | Normalized keyword co-occurrence matrix & frequency ranking | **Exact Algorithmic Match** |
| **Author Ranking** | TOPSIS multi-criteria decision method | Vector-normalized TOPSIS on network centrality measures | **Exact Algorithmic Match** with full intermediate matrix transparency |
| **Generative AI** | Not part of original paper (pure scientometrics) | Optional local open-weight Ollama assistant grounded strictly in computed metrics | **Value-Added Extension** (Works 100% with Ollama offline) |

---

## 2. Proprietary Data Access & Replication Scope

1. **Web of Science Licensing:** The base paper utilizes bibliometric data exported from Web of Science. Commercial distribution or unauthorized scraping of WoS records violates publisher terms.
2. **Replication Integrity:** In accordance with academic honesty guidelines, this prototype **does not claim exact reproduction of original historical counts** unless the user supplies the exact authorized WoS export. Instead, it provides a functional implementation of the paper's analytical methods that can be executed on real open research corpora (such as OpenAlex) or curated datasets.

---

## 3. Methodological Differences & Enhancements

1. **Disambiguation Transparency:** The prototype exposes author normalization rules and deduplication statistics in the UI rather than performing opaque merges.
2. **Interactive Intermediate TOPSIS Matrix:** While published papers typically report only the final closeness scores, this prototype visualizes the raw matrix, vector-normalized matrix, weighted matrix, and ideal positive/negative benchmarks.
3. **Local Privacy-Preserving AI:** An optional local research assistant powered by Ollama interprets the generated network metrics without transmitting research records to external cloud providers.
