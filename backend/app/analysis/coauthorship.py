import itertools
from typing import Any, Dict, List, Tuple
import networkx as nx

def build_coauthorship_graph(
    publications: List[Dict[str, Any]],
    year_min: int | None = None,
    year_max: int | None = None,
    min_collaborations: int = 1
) -> Tuple[nx.Graph, Dict[str, Any]]:
    """
    Constructs an undirected co-authorship network from publication records.
    Nodes = Authors
    Edges = Co-authored at least one paper
    Weight = Number of co-authored papers
    """
    G = nx.Graph()
    author_pub_counts: Dict[str, int] = {}
    author_affiliations: Dict[str, str] = {}
    
    # Filter publications by year range if specified
    filtered_pubs = []
    for pub in publications:
        year = pub.get("publication_year")
        if year is not None:
            if year_min is not None and year < year_min:
                continue
            if year_max is not None and year > year_max:
                continue
        filtered_pubs.append(pub)

    # Accumulate nodes and edges
    for pub in filtered_pubs:
        raw_authors = pub.get("authors", [])
        if isinstance(raw_authors, str):
            raw_authors = [a.strip() for a in raw_authors.split(";") if a.strip()]
            
        affiliations = pub.get("affiliations", "")
        
        # Track publication count per author
        for author in raw_authors:
            if not author:
                continue
            author_pub_counts[author] = author_pub_counts.get(author, 0) + 1
            if author not in author_affiliations and affiliations:
                author_affiliations[author] = affiliations

            if not G.has_node(author):
                G.add_node(
                    author,
                    label=author,
                    publication_count=1,
                    affiliation=author_affiliations.get(author, "")
                )
            else:
                G.nodes[author]["publication_count"] = author_pub_counts[author]

        # Add co-authorship edges between all author pairs in this publication
        for author_a, author_b in itertools.combinations(set(raw_authors), 2):
            if not author_a or not author_b or author_a == author_b:
                continue
            if G.has_edge(author_a, author_b):
                G[author_a][author_b]["weight"] += 1
            else:
                G.add_edge(author_a, author_b, weight=1)

    # Filter edges by minimum collaboration weight if min_collaborations > 1
    if min_collaborations > 1:
        remove_edges = [
            (u, v) for u, v, d in G.edges(data=True) if d.get("weight", 1) < min_collaborations
        ]
        G.remove_edges_from(remove_edges)

    # Compute network summary statistics
    n_nodes = G.number_of_nodes()
    n_edges = G.number_of_edges()
    
    density = nx.density(G) if n_nodes > 1 else 0.0
    degrees = dict(G.degree())
    avg_degree = (sum(degrees.values()) / n_nodes) if n_nodes > 0 else 0.0
    
    try:
        avg_clustering = nx.average_clustering(G) if n_nodes > 0 else 0.0
    except Exception:
        avg_clustering = 0.0
        
    num_components = nx.number_connected_components(G) if n_nodes > 0 else 0
    largest_component_size = len(max(nx.connected_components(G), key=len)) if n_nodes > 0 else 0
    isolated_nodes = len(list(nx.isolates(G))) if n_nodes > 0 else 0

    stats = {
        "unique_authors": n_nodes,
        "collaboration_edges": n_edges,
        "density": round(float(density), 5),
        "avg_degree": round(float(avg_degree), 3),
        "avg_clustering_coefficient": round(float(avg_clustering), 4),
        "connected_components": num_components,
        "largest_component_size": largest_component_size,
        "isolated_nodes": isolated_nodes
    }

    return G, stats
