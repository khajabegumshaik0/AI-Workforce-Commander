from collections import Counter
import itertools
import re
from typing import Any, Dict, List, Tuple
import networkx as nx

def clean_keyword(raw_kw: str) -> str:
    """Normalize a keyword: trim, lowercase, remove superfluous surrounding punctuation."""
    if not raw_kw:
        return ""
    kw = raw_kw.strip().lower()
    # Remove leading/trailing quotes, dashes, periods
    kw = re.sub(r"^[\s\"'’‘\-.]+|[\s\"'’‘\-.]+$", "", kw)
    return kw

def build_keyword_cooccurrence_network(
    publications: List[Dict[str, Any]],
    top_n_keywords: int = 50,
    min_cooccurrence: int = 1
) -> Tuple[nx.Graph, Dict[str, Any]]:
    """
    Constructs an undirected keyword co-occurrence graph.
    Nodes = Unique normalized keywords
    Edges = Two keywords appeared together in at least one publication
    Weight = Frequency of co-occurrence
    """
    G = nx.Graph()
    keyword_freq: Counter[str] = Counter()
    cooccurrence_counts: Counter[Tuple[str, str]] = Counter()

    for pub in publications:
        raw_kws = pub.get("keywords", "")
        if isinstance(raw_kws, str):
            kws = [clean_keyword(k) for k in raw_kws.split(";") if clean_keyword(k)]
        elif isinstance(raw_kws, list):
            kws = [clean_keyword(k) for k in raw_kws if clean_keyword(k)]
        else:
            kws = []

        # Deduplicate keywords within the same paper
        unique_kws = sorted(list(set(kws)))

        for kw in unique_kws:
            keyword_freq[kw] += 1

        # Count pair co-occurrences
        for kw_a, kw_b in itertools.combinations(unique_kws, 2):
            pair = tuple(sorted([kw_a, kw_b]))
            cooccurrence_counts[pair] += 1

    # Keep top N most frequent keywords to ensure network clarity
    most_frequent = keyword_freq.most_common(top_n_keywords)
    selected_kws = set(kw for kw, _ in most_frequent)

    # Add nodes
    for kw, freq in most_frequent:
        G.add_node(kw, label=kw, frequency=freq)

    # Add edges between selected keywords that meet min_cooccurrence
    for (kw_a, kw_b), count in cooccurrence_counts.items():
        if kw_a in selected_kws and kw_b in selected_kws and count >= min_cooccurrence:
            G.add_edge(kw_a, kw_b, weight=count)

    # Strongest relationships list
    strongest_pairs = []
    for (kw_a, kw_b), count in cooccurrence_counts.most_common(30):
        strongest_pairs.append({
            "keyword1": kw_a,
            "keyword2": kw_b,
            "cooccurrence_count": count
        })

    frequent_list = [{"keyword": kw, "frequency": count} for kw, count in most_frequent]

    metadata = {
        "total_unique_keywords": len(keyword_freq),
        "frequent_keywords": frequent_list,
        "strongest_relationships": strongest_pairs,
        "network_node_count": G.number_of_nodes(),
        "network_edge_count": G.number_of_edges()
    }

    return G, metadata
