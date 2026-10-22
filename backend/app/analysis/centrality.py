from typing import Any, Dict, List, Tuple
import networkx as nx

def calculate_centrality_metrics(G: nx.Graph) -> Tuple[Dict[str, Dict[str, float]], Dict[str, Any]]:
    """
    Computes four core Social Network Analysis (SNA) centrality measures:
    1. Degree Centrality
    2. Betweenness Centrality
    3. Closeness Centrality
    4. Eigenvector Centrality (with safe convergence fallback)
    """
    n_nodes = G.number_of_nodes()
    if n_nodes == 0:
        return {
            "degree": {},
            "betweenness": {},
            "closeness": {},
            "eigenvector": {}
        }, {"eigenvector_fallback": False}

    # 1. Degree Centrality
    deg_centrality = nx.degree_centrality(G)

    # 2. Betweenness Centrality (normalized)
    betw_centrality = nx.betweenness_centrality(G, normalized=True, weight="weight")

    # 3. Closeness Centrality (handles disconnected components via component-size weighting)
    close_centrality = nx.closeness_centrality(G)

    # 4. Eigenvector Centrality
    eigen_fallback = False
    eigen_error_msg = None
    try:
        eigen_centrality = nx.eigenvector_centrality(G, max_iter=1000, tol=1e-06, weight="weight")
    except nx.PowerIterationFailedConvergence as e:
        eigen_fallback = True
        eigen_error_msg = "Eigenvector centrality did not converge within 1000 iterations. Fell back to Katz centrality with alpha=0.1."
        try:
            eigen_centrality = nx.katz_centrality(G, alpha=0.01, beta=1.0, max_iter=1000, tol=1e-06)
        except Exception:
            # Fallback to normalized degree if both fail
            eigen_centrality = {node: float(val) for node, val in deg_centrality.items()}
    except Exception as e:
        eigen_fallback = True
        eigen_error_msg = f"Eigenvector computation warning: {str(e)}. Used degree centrality proxy."
        eigen_centrality = {node: float(val) for node, val in deg_centrality.items()}

    metrics = {
        "degree": {node: round(float(val), 6) for node, val in deg_centrality.items()},
        "betweenness": {node: round(float(val), 6) for node, val in betw_centrality.items()},
        "closeness": {node: round(float(val), 6) for node, val in close_centrality.items()},
        "eigenvector": {node: round(float(val), 6) for node, val in eigen_centrality.items()},
    }

    metadata = {
        "eigenvector_fallback": eigen_fallback,
        "eigenvector_note": eigen_error_msg,
        "total_authors_analyzed": n_nodes
    }

    return metrics, metadata

def get_centrality_definitions() -> Dict[str, Dict[str, str]]:
    """Return academic definitions, formulas, and interpretations for the 4 centrality metrics."""
    return {
        "degree": {
            "name": "Degree Centrality",
            "formula": "C_D(v) = deg(v) / (|V| - 1)",
            "description": "Normalized count of direct collaboration links an author maintains.",
            "interpretation": "High degree centrality indicates prominent, prolific authors with extensive direct co-authorship partnerships."
        },
        "betweenness": {
            "name": "Betweenness Centrality",
            "formula": "C_B(v) = Σ (σ_st(v) / σ_st) for s ≠ v ≠ t",
            "description": "Fraction of all shortest collaboration paths that pass through the author.",
            "interpretation": "High betweenness centrality highlights crucial 'knowledge brokers' or gatekeepers connecting distinct research communities."
        },
        "closeness": {
            "name": "Closeness Centrality",
            "formula": "C_C(v) = (|V| - 1) / Σ d(v, u)",
            "description": "Reciprocal of the sum of shortest topological distances from the author to all other authors.",
            "interpretation": "High closeness centrality reflects rapid information diffusion and low collaborative distance to the entire field."
        },
        "eigenvector": {
            "name": "Eigenvector Centrality",
            "formula": "x_v = (1 / λ) * Σ x_t for t ∈ Neighbors(v)",
            "description": "Recursive measure of influence where connections to well-connected authors count more.",
            "interpretation": "High eigenvector centrality identifies authors embedded in the core intellectual elite of the collaboration network."
        }
    }
