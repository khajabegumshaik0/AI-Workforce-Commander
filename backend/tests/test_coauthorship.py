import networkx as nx
from app.analysis.coauthorship import build_coauthorship_graph
from app.analysis.centrality import calculate_centrality_metrics

def test_coauthorship_graph_construction():
    """Verify co-authorship graph construction and collaboration edge weights."""
    sample_pubs = [
        {"publication_id": "P1", "title": "Paper 1", "authors": "Alice; Bob", "publication_year": 2021},
        {"publication_id": "P2", "title": "Paper 2", "authors": "Bob; Charlie", "publication_year": 2022},
        {"publication_id": "P3", "title": "Paper 3", "authors": "Alice; Bob; Charlie", "publication_year": 2023},
    ]
    
    G, stats = build_coauthorship_graph(sample_pubs)
    
    # 3 unique authors: Alice, Bob, Charlie
    assert G.number_of_nodes() == 3
    assert stats["unique_authors"] == 3
    
    # Alice-Bob co-authored in P1 and P3 -> weight = 2
    assert G.has_edge("Alice", "Bob")
    assert G["Alice"]["Bob"]["weight"] == 2
    
    # Bob-Charlie co-authored in P2 and P3 -> weight = 2
    assert G.has_edge("Bob", "Charlie")
    assert G["Bob"]["Charlie"]["weight"] == 2
    
    # Alice-Charlie co-authored in P3 -> weight = 1
    assert G.has_edge("Alice", "Charlie")
    assert G["Alice"]["Charlie"]["weight"] == 1
    
    assert stats["collaboration_edges"] == 3
    assert stats["connected_components"] == 1

def test_centrality_on_star_graph():
    """
    On a star graph S_n with center node C and peripheral nodes P_1, P_2, P_3:
    Center node must have the highest degree, betweenness, and closeness.
    """
    star_pubs = [
        {"publication_id": "P1", "title": "Paper 1", "authors": "Center; Leaf1"},
        {"publication_id": "P2", "title": "Paper 2", "authors": "Center; Leaf2"},
        {"publication_id": "P3", "title": "Paper 3", "authors": "Center; Leaf3"},
    ]
    
    G, _ = build_coauthorship_graph(star_pubs)
    metrics, meta = calculate_centrality_metrics(G)
    
    # Center must have highest degree centrality = 1.0 (connected to all other 3 nodes)
    assert metrics["degree"]["Center"] == 1.0
    assert metrics["degree"]["Leaf1"] < 1.0
    
    # Center must have highest betweenness centrality (all paths between leaves pass through Center)
    assert metrics["betweenness"]["Center"] > 0.0
    assert metrics["betweenness"]["Leaf1"] == 0.0
    
    # Center has highest closeness centrality
    assert metrics["closeness"]["Center"] > metrics["closeness"]["Leaf1"]
