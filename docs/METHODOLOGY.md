# AI Workforce Commander — Research Methodology & Mathematical Formulations

This document formalizes the analytical and mathematical models implemented in this prototype, replicating the core methodology described in:
*“Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration”* (Maghsoudi et al., 2023).

---

## 1. Co-Authorship Network Formulation

The collaboration network is modeled as an undirected, weighted graph:
$$G = (V, E, W)$$
- **Vertices ($V$):** Distinct authors normalized from bibliographic publication records.
- **Edges ($E$):** An undirected link $(u, v)$ exists if author $u$ and author $v$ co-authored at least one publication in the corpus.
- **Edge Weight ($W$):** The integer count of shared publications between $u$ and $v$:
  $$w(u, v) = \sum_{p \in P} \mathbb{I}(u \in \text{authors}(p) \land v \in \text{authors}(p))$$

---

## 2. Social Network Centrality Metrics

### 2.1 Degree Centrality ($C_D$)
Measures immediate collaborative activity and local connectivity:
$$C_D(v) = \frac{\deg(v)}{|V| - 1}$$
*Interpretation:* Authors with high degree centrality maintain extensive direct co-authorship relationships.

### 2.2 Betweenness Centrality ($C_B$)
Quantifies the extent to which an author controls information flow between disconnected clusters:
$$C_B(v) = \sum_{s \neq v \neq t \in V} \frac{\sigma_{st}(v)}{\sigma_{st}}$$
Where $\sigma_{st}$ is the total number of shortest paths from $s$ to $t$, and $\sigma_{st}(v)$ is the number of those paths passing through $v$.
*Interpretation:* Scholars with high betweenness serve as critical "knowledge brokers" or boundary spanners connecting disparate research subfields.

### 2.3 Closeness Centrality ($C_C$)
Measures the reciprocal of the total geodesic distance from an author to all other reachable scholars:
$$C_C(v) = \frac{|V| - 1}{\sum_{u \neq v} d(v, u)}$$
*Interpretation:* Indicates structural proximity to the entire discipline and potential speed of knowledge dissemination.

### 2.4 Eigenvector Centrality ($x_v$)
Measures influence based on the recursive premise that connections to highly connected scholars confer greater centrality:
$$x_v = \frac{1}{\lambda} \sum_{t \in \mathcal{N}(v)} x_t$$
Where $\mathcal{N}(v)$ denotes the neighbors of $v$ and $\lambda$ is the principal eigenvalue.
*Convergence Guard:* If power iteration fails to converge due to network sparsity, the algorithm falls back transparently to Katz centrality with parameter $\alpha = 0.01$.

---

## 3. Community Detection (Louvain Algorithm)

The network is partitioned into non-overlapping collaboration communities by maximizing the modularity index $Q$:
$$Q = \frac{1}{2m} \sum_{i,j} \left[ A_{ij} - \frac{k_i k_j}{2m} \right] \delta(c_i, c_j)$$
Where:
- $A_{ij}$ is the collaboration edge weight between authors $i$ and $j$.
- $k_i = \sum_j A_{ij}$ is the sum of weights attached to vertex $i$.
- $m = \frac{1}{2} \sum_{i,j} A_{ij}$ is the total network edge weight.
- $c_i$ is the community assigned to node $i$.
- $\delta(c_i, c_j) = 1$ if $c_i = c_j$, and $0$ otherwise.

---

## 4. Keyword Co-Occurrence Network

Keywords extracted from publications are normalized (lowercased, punctuation-trimmed). The co-occurrence strength between keyword $k_a$ and keyword $k_b$ counts publications mentioning both terms:
$$\text{Weight}(k_a, k_b) = |\{ p \in P \mid k_a \in \text{keywords}(p) \land k_b \in \text{keywords}(p) \}|$$

---

## 5. Technique for Order Preference by Similarity to Ideal Solution (TOPSIS)

Authors are evaluated across an $m \times n$ decision matrix $X$, where $m$ is the number of scholars and $n$ is the number of selected centrality criteria (Degree, Betweenness, Closeness, Eigenvector).

### Step 1: Vector Normalization
To render metrics with disparate numerical ranges comparable:
$$r_{ij} = \frac{x_{ij}}{\sqrt{\sum_{k=1}^m x_{kj}^2}}, \quad \forall i=1,\dots,m; \; j=1,\dots,n$$

### Step 2: Weighted Normalized Decision Matrix
Given non-negative user weights $w_j$ satisfying $\sum_{j=1}^n w_j = 1$:
$$v_{ij} = w_j \cdot r_{ij}$$

### Step 3: Ideal Positive ($A^+$) and Ideal Negative ($A^-$) Solutions
For benefit criteria (centrality measures where higher indicates greater prestige):
$$A_j^+ = \max_{i} (v_{ij}), \quad A_j^- = \min_{i} (v_{ij})$$

### Step 4: Euclidean Separation Distances
Distance to the Ideal Positive benchmark ($A^+$):
$$S_i^+ = \sqrt{\sum_{j=1}^n (v_{ij} - A_j^+)^2}$$
Distance to the Ideal Negative benchmark ($A^-$):
$$S_i^- = \sqrt{\sum_{j=1}^n (v_{ij} - A_j^-)^2}$$

### Step 5: Closeness Coefficient ($C_i$)
The composite ranking index is the relative proximity to the ideal solution:
$$C_i = \frac{S_i^-}{S_i^+ + S_i^-}, \quad 0 \le C_i \le 1$$
Scholars are ranked in descending order of $C_i$ ($1$ = highest academic ranking).
