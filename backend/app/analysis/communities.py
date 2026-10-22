from typing import Any, Dict, List, Tuple
import networkx as nx

COMMUNITY_COLORS = [
    "#14b8a6",  # Teal
    "#3b82f6",  # Blue
    "#8b5cf6",  # Purple
    "#f59e0b",  # Amber
    "#ec4899",  # Pink
    "#10b981",  # Emerald
    "#6366f1",  # Indigo
    "#f97316",  # Orange
    "#06b6d4",  # Cyan
    "#e11d48",  # Rose
]

def detect_communities(
    G: nx.Graph,
    seed: int = 42,
    resolution: float = 1.0
) -> Tuple[Dict[str, int], Dict[str, Any]]:
    """
    Detects collaboration communities in the co-authorship network using Louvain modularity optimization.
    Returns:
      node_to_community: Dict mapping author_name -> community_id (0-indexed)
      metadata: Modularity, community sizes, key authors, and cluster details
    """
    n_nodes = G.number_of_nodes()
    if n_nodes == 0:
        return {}, {
            "modularity": 0.0,
            "community_count": 0,
            "communities": [],
            "algorithm": "Louvain",
            "seed": seed
        }

    # Louvain algorithm from networkx.community
    try:
        communities_sets = nx.community.louvain_communities(
            G,
            weight="weight",
            resolution=resolution,
            seed=seed
        )
    except Exception:
        # Fallback to greedy modularity
        communities_sets = list(nx.community.greedy_modularity_communities(G, weight="weight"))

    # Calculate Modularity Q
    try:
        modularity_score = nx.community.modularity(G, communities_sets, weight="weight")
    except Exception:
        modularity_score = 0.0

    # Sort communities by size descending
    sorted_communities = sorted(communities_sets, key=len, reverse=True)

    node_to_community: Dict[str, int] = {}
    community_details = []

    for comm_idx, members in enumerate(sorted_communities):
        color = COMMUNITY_COLORS[comm_idx % len(COMMUNITY_COLORS)]
        # Map each member to community index
        for author in members:
            node_to_community[author] = comm_idx

        # Find key authors in this community by degree in the subgraph
        subgraph = G.subgraph(members)
        sub_degrees = dict(subgraph.degree())
        top_member_names = sorted(sub_degrees, key=sub_degrees.get, reverse=True)[:5]

        key_authors = []
        for name in top_member_names:
            key_authors.append({
                "author": name,
                "subgraph_degree": sub_degrees[name],
                "publication_count": G.nodes[name].get("publication_count", 1),
                "affiliation": G.nodes[name].get("affiliation", "")
            })

        community_details.append({
            "community_id": comm_idx,
            "author_count": len(members),
            "members": list(members),
            "key_authors": key_authors,
            "color": color
        })

    metadata = {
        "modularity": round(float(modularity_score), 4),
        "community_count": len(sorted_communities),
        "algorithm": "Louvain modularity optimization",
        "resolution": resolution,
        "seed": seed,
        "communities": community_details,
        "interpretive_note": (
            "Detected communities reflect dense structural co-authorship patterns. "
            "They signify high collaborative cohesion but do not inherently denote "
            "formal institutional departments or officially organized research labs."
        )
    }

    return node_to_community, metadata
