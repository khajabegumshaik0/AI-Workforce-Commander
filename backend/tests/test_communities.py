from app.analysis.coauthorship import build_coauthorship_graph
from app.analysis.communities import detect_communities
from app.analysis.keywords import build_keyword_cooccurrence_network

def test_community_detection_two_cliques():
    """Verify community detection on two distinct collaborative research teams."""
    pubs = [
        # Team 1 (Alice, Bob, Carol)
        {"publication_id": "P1", "title": "Paper 1", "authors": "Alice; Bob; Carol"},
        # Team 2 (David, Eve, Frank)
        {"publication_id": "P2", "title": "Paper 2", "authors": "David; Eve; Frank"},
    ]
    
    G, _ = build_coauthorship_graph(pubs)
    node_to_comm, meta = detect_communities(G)
    
    # 2 separate communities
    assert meta["community_count"] == 2
    # Alice and Bob must be in the same community
    assert node_to_comm["Alice"] == node_to_comm["Bob"]
    # David and Eve must be in the same community
    assert node_to_comm["David"] == node_to_comm["Eve"]
    # Alice and David must be in different communities
    assert node_to_comm["Alice"] != node_to_comm["David"]

def test_keyword_cooccurrence_network():
    """Verify keyword normalization, frequency counting, and co-occurrence edges."""
    pubs = [
        {"publication_id": "P1", "title": "T1", "keywords": "Artificial Intelligence; Machine Learning; Human Resource Management"},
        {"publication_id": "P2", "title": "T2", "keywords": "Machine Learning; Workforce Analytics"},
    ]
    
    G, meta = build_keyword_cooccurrence_network(pubs)
    
    # "machine learning" appeared in both P1 and P2 -> frequency = 2
    assert G.nodes["machine learning"]["frequency"] == 2
    # "artificial intelligence" and "machine learning" co-occurred in P1
    assert G.has_edge("artificial intelligence", "machine learning")
    assert G["artificial intelligence"]["machine learning"]["weight"] == 1
