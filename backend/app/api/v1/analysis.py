import csv
import io
import json
import os
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.analysis.centrality import calculate_centrality_metrics, get_centrality_definitions
from app.analysis.coauthorship import build_coauthorship_graph
from app.analysis.communities import detect_communities
from app.analysis.keywords import build_keyword_cooccurrence_network
from app.analysis.topsis import calculate_topsis
from app.core.database import get_db
from app.models.entities import AnalysisRun, AuthorMetric, Dataset, KeywordCooccurrence
from app.schemas.pydantic_models import (
    CentralityMetricDetail,
    CentralityOverviewResponse,
    CommunityDetail,
    CommunityResponse,
    KeywordAnalysisResponse,
    KeywordEdge,
    KeywordNode,
    NetworkEdge,
    NetworkNode,
    NetworkResponse,
    NetworkStats,
    TopsisCriterionConfig,
    TopsisRequest,
    TopsisResponse,
)

router = APIRouter(prefix="/analysis", tags=["Research Analysis"])

def load_records_from_csv(file_path: str) -> List[Dict[str, Any]]:
    """Helper to parse publications CSV."""
    if not os.path.exists(file_path):
        return []
    records = []
    with open(file_path, "r", encoding="utf-8", errors="replace") as f:
        reader = csv.DictReader(f)
        for row in reader:
            y_val = None
            if row.get("publication_year"):
                try:
                    y_val = int(float(row["publication_year"]))
                except ValueError:
                    pass
            records.append({
                "publication_id": row.get("publication_id", ""),
                "title": row.get("title", ""),
                "authors": row.get("authors", ""),
                "affiliations": row.get("affiliations", ""),
                "publication_year": y_val,
                "keywords": row.get("keywords", ""),
                "doi": row.get("doi", ""),
                "citation_count": int(float(row.get("citation_count", 0) or 0))
            })
    return records

@router.post("/{dataset_id}/run")
def run_full_analysis(
    dataset_id: int,
    year_min: Optional[int] = None,
    year_max: Optional[int] = None,
    min_collaborations: int = Query(default=1, ge=1),
    db: Session = Depends(get_db)
):
    """
    Executes the complete research methodology pipeline:
    1. Co-authorship graph construction
    2. Topological network metrics
    3. Social network centrality (Degree, Betweenness, Closeness, Eigenvector)
    4. Louvain community detection & Modularity
    5. Keyword co-occurrence network
    6. TOPSIS author ranking
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    target_file = dataset.cleaned_file_path or dataset.file_path
    if not os.path.exists(target_file):
        raise HTTPException(status_code=400, detail="Dataset file missing. Please preprocess first.")

    publications = load_records_from_csv(target_file)
    if not publications:
        raise HTTPException(status_code=400, detail="No publication records found in dataset.")

    # 1. Build Co-authorship Graph
    G, net_stats = build_coauthorship_graph(
        publications,
        year_min=year_min,
        year_max=year_max,
        min_collaborations=min_collaborations
    )

    if G.number_of_nodes() == 0:
        raise HTTPException(status_code=400, detail="Co-authorship graph is empty with selected filters.")

    # 2. Centrality Metrics
    centrality_metrics, cent_meta = calculate_centrality_metrics(G)

    # 3. Community Detection
    node_to_comm, comm_meta = detect_communities(G)

    # 4. Keyword Co-occurrence Network
    K_graph, kw_meta = build_keyword_cooccurrence_network(publications)

    # 5. TOPSIS Ranking (Equal default weights across 4 centrality metrics)
    author_list = sorted(list(G.nodes()))
    criteria_keys = ["degree", "betweenness", "closeness", "eigenvector"]
    decision_matrix = [
        [
            centrality_metrics["degree"].get(a, 0.0),
            centrality_metrics["betweenness"].get(a, 0.0),
            centrality_metrics["closeness"].get(a, 0.0),
            centrality_metrics["eigenvector"].get(a, 0.0)
        ]
        for a in author_list
    ]
    weights = [0.25, 0.25, 0.25, 0.25]
    is_benefit = [True, True, True, True]

    topsis_res = calculate_topsis(
        candidates=author_list,
        decision_matrix=decision_matrix,
        criteria_names=criteria_keys,
        weights=weights,
        is_benefit=is_benefit
    )

    # Map TOPSIS results for persistence
    topsis_map = {item["author"]: item for item in topsis_res["rankings"]}

    # Create AnalysisRun entity
    config = {
        "year_min": year_min,
        "year_max": year_max,
        "min_collaborations": min_collaborations,
        "topsis_criteria": criteria_keys,
        "topsis_weights": weights,
        "topsis_is_benefit": is_benefit,
        "eigenvector_fallback": cent_meta.get("eigenvector_fallback", False)
    }

    analysis_run = AnalysisRun(
        dataset_id=dataset.id,
        name=f"SNA Run on {dataset.name}",
        status="completed",
        config_json=json.dumps(config),
        network_stats_json=json.dumps(net_stats)
    )
    db.add(analysis_run)
    db.flush()  # get analysis_run.id

    # Store author metrics
    metrics_to_add = []
    for author in author_list:
        top_data = topsis_map.get(author, {})
        metrics_to_add.append(
            AuthorMetric(
                analysis_id=analysis_run.id,
                author_name=author,
                degree_centrality=centrality_metrics["degree"].get(author, 0.0),
                betweenness_centrality=centrality_metrics["betweenness"].get(author, 0.0),
                closeness_centrality=centrality_metrics["closeness"].get(author, 0.0),
                eigenvector_centrality=centrality_metrics["eigenvector"].get(author, 0.0),
                community_id=node_to_comm.get(author, 0),
                topsis_score=top_data.get("closeness_score", 0.0),
                topsis_rank=top_data.get("rank", 0)
            )
        )
    db.bulk_save_objects(metrics_to_add)

    # Store top keyword co-occurrences
    kw_edges_to_add = []
    for u, v, d in K_graph.edges(data=True):
        kw_edges_to_add.append(
            KeywordCooccurrence(
                analysis_id=analysis_run.id,
                keyword1=u,
                keyword2=v,
                weight=d.get("weight", 1)
            )
        )
    db.bulk_save_objects(kw_edges_to_add)

    db.commit()

    return {
        "analysis_id": analysis_run.id,
        "dataset_id": dataset.id,
        "stats": net_stats,
        "community_count": comm_meta["community_count"],
        "modularity": comm_meta["modularity"],
        "total_authors_analyzed": len(author_list)
    }

@router.get("/{analysis_id}/network", response_model=NetworkResponse)
def get_network_graph(analysis_id: int, db: Session = Depends(get_db)):
    """Returns nodes, edges, and statistics for interactive Cytoscape network visualization."""
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found")

    dataset = db.query(Dataset).filter(Dataset.id == run.dataset_id).first()
    target_file = dataset.cleaned_file_path or dataset.file_path
    publications = load_records_from_csv(target_file)

    config = json.loads(run.config_json or "{}")
    G, stats = build_coauthorship_graph(
        publications,
        year_min=config.get("year_min"),
        year_max=config.get("year_max"),
        min_collaborations=config.get("min_collaborations", 1)
    )

    # Fetch stored author metrics
    metrics = db.query(AuthorMetric).filter(AuthorMetric.analysis_id == analysis_id).all()
    metrics_by_author = {m.author_name: m for m in metrics}

    nodes: List[NetworkNode] = []
    for node_name in G.nodes():
        node_attr = G.nodes[node_name]
        m = metrics_by_author.get(node_name)
        nodes.append(
            NetworkNode(
                id=node_name,
                label=node_name,
                affiliation=node_attr.get("affiliation", ""),
                publication_count=node_attr.get("publication_count", 1),
                degree=G.degree(node_name),
                degree_centrality=m.degree_centrality if m else 0.0,
                betweenness_centrality=m.betweenness_centrality if m else 0.0,
                closeness_centrality=m.closeness_centrality if m else 0.0,
                eigenvector_centrality=m.eigenvector_centrality if m else 0.0,
                community_id=m.community_id if m else 0,
                topsis_score=m.topsis_score if m else None,
                topsis_rank=m.topsis_rank if m else None
            )
        )

    edges: List[NetworkEdge] = []
    for u, v, d in G.edges(data=True):
        edges.append(NetworkEdge(source=u, target=v, weight=d.get("weight", 1)))

    return NetworkResponse(
        analysis_id=analysis_id,
        stats=NetworkStats(**stats),
        nodes=nodes,
        edges=edges
    )

@router.get("/{analysis_id}/centrality", response_model=CentralityOverviewResponse)
def get_centrality_metrics(analysis_id: int, db: Session = Depends(get_db)):
    """Returns the 4 centrality metrics with definitions, formulas, and ranked author tables."""
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found")

    metrics = db.query(AuthorMetric).filter(AuthorMetric.analysis_id == analysis_id).all()
    defs = get_centrality_definitions()

    # Sort rankings for each dimension
    by_deg = sorted(metrics, key=lambda x: x.degree_centrality, reverse=True)
    by_bet = sorted(metrics, key=lambda x: x.betweenness_centrality, reverse=True)
    by_clo = sorted(metrics, key=lambda x: x.closeness_centrality, reverse=True)
    by_eig = sorted(metrics, key=lambda x: x.eigenvector_centrality, reverse=True)

    def to_ranks(items, key_fn):
        return [
            {
                "rank": idx,
                "author": m.author_name,
                "score": round(key_fn(m), 6),
                "publication_count": 1,
                "community_id": m.community_id
            }
            for idx, m in enumerate(items, start=1)
        ]

    return CentralityOverviewResponse(
        analysis_id=analysis_id,
        degree=CentralityMetricDetail(
            metric_key="degree",
            metric_name=defs["degree"]["name"],
            description=defs["degree"]["description"],
            mathematical_formula=defs["degree"]["formula"],
            interpretation=defs["degree"]["interpretation"],
            rankings=to_ranks(by_deg, lambda x: x.degree_centrality)
        ),
        betweenness=CentralityMetricDetail(
            metric_key="betweenness",
            metric_name=defs["betweenness"]["name"],
            description=defs["betweenness"]["description"],
            mathematical_formula=defs["betweenness"]["formula"],
            interpretation=defs["betweenness"]["interpretation"],
            rankings=to_ranks(by_bet, lambda x: x.betweenness_centrality)
        ),
        closeness=CentralityMetricDetail(
            metric_key="closeness",
            metric_name=defs["closeness"]["name"],
            description=defs["closeness"]["description"],
            mathematical_formula=defs["closeness"]["formula"],
            interpretation=defs["closeness"]["interpretation"],
            rankings=to_ranks(by_clo, lambda x: x.closeness_centrality)
        ),
        eigenvector=CentralityMetricDetail(
            metric_key="eigenvector",
            metric_name=defs["eigenvector"]["name"],
            description=defs["eigenvector"]["description"],
            mathematical_formula=defs["eigenvector"]["formula"],
            interpretation=defs["eigenvector"]["interpretation"],
            rankings=to_ranks(by_eig, lambda x: x.eigenvector_centrality)
        )
    )

@router.get("/{analysis_id}/communities", response_model=CommunityResponse)
def get_communities(analysis_id: int, db: Session = Depends(get_db)):
    """Returns detected Louvain research collaboration communities and modularity score."""
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found")

    dataset = db.query(Dataset).filter(Dataset.id == run.dataset_id).first()
    target_file = dataset.cleaned_file_path or dataset.file_path
    publications = load_records_from_csv(target_file)

    config = json.loads(run.config_json or "{}")
    G, _ = build_coauthorship_graph(
        publications,
        year_min=config.get("year_min"),
        year_max=config.get("year_max")
    )

    _, meta = detect_communities(G)

    comm_details = [
        CommunityDetail(
            community_id=c["community_id"],
            author_count=c["author_count"],
            key_authors=c["key_authors"],
            top_keywords=[],
            color=c["color"]
        )
        for c in meta["communities"]
    ]

    return CommunityResponse(
        analysis_id=analysis_id,
        modularity=meta["modularity"],
        algorithm=meta["algorithm"],
        community_count=meta["community_count"],
        communities=comm_details
    )

@router.get("/{analysis_id}/keywords", response_model=KeywordAnalysisResponse)
def get_keywords(analysis_id: int, db: Session = Depends(get_db)):
    """Returns keyword co-occurrence network, frequent terms, and strongest relationships."""
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found")

    dataset = db.query(Dataset).filter(Dataset.id == run.dataset_id).first()
    target_file = dataset.cleaned_file_path or dataset.file_path
    publications = load_records_from_csv(target_file)

    K_graph, meta = build_keyword_cooccurrence_network(publications)

    nodes = [
        KeywordNode(id=n, label=n, frequency=K_graph.nodes[n].get("frequency", 1))
        for n in K_graph.nodes()
    ]
    edges = [
        KeywordEdge(source=u, target=v, weight=d.get("weight", 1))
        for u, v, d in K_graph.edges(data=True)
    ]

    return KeywordAnalysisResponse(
        analysis_id=analysis_id,
        total_keywords=meta["total_unique_keywords"],
        nodes=nodes,
        edges=edges,
        frequent_keywords=meta["frequent_keywords"],
        strongest_relationships=meta["strongest_relationships"]
    )

@router.post("/{analysis_id}/topsis", response_model=TopsisResponse)
def run_topsis_ranking(
    analysis_id: int,
    request: TopsisRequest,
    db: Session = Depends(get_db)
):
    """
    Ranks authors using TOPSIS with custom weights and benefit/cost directions.
    Returns full intermediate calculations for scientific inspection.
    """
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found")

    metrics = db.query(AuthorMetric).filter(AuthorMetric.analysis_id == analysis_id).all()
    if not metrics:
        raise HTTPException(status_code=400, detail="No author metrics found for this analysis.")

    candidates = [m.author_name for m in metrics]
    criteria_keys = [c.criterion_key for c in request.criteria]
    weights = [c.weight for c in request.criteria]
    is_benefit = [c.is_benefit for c in request.criteria]

    # Build decision matrix
    def get_val(m, key):
        if key == "degree":
            return m.degree_centrality
        elif key == "betweenness":
            return m.betweenness_centrality
        elif key == "closeness":
            return m.closeness_centrality
        elif key == "eigenvector":
            return m.eigenvector_centrality
        return 0.0

    decision_matrix = [
        [get_val(m, k) for k in criteria_keys]
        for m in metrics
    ]

    topsis_res = calculate_topsis(
        candidates=candidates,
        decision_matrix=decision_matrix,
        criteria_names=criteria_keys,
        weights=weights,
        is_benefit=is_benefit
    )

    # Update database metrics with new ranks and closeness scores
    rank_map = {item["author"]: item for item in topsis_res["rankings"]}
    for m in metrics:
        if m.author_name in rank_map:
            m.topsis_score = rank_map[m.author_name]["closeness_score"]
            m.topsis_rank = rank_map[m.author_name]["rank"]
    db.commit()

    summary = (
        f"Calculated TOPSIS ranking across {len(candidates)} authors using {len(criteria_keys)} criteria. "
        f"Top ranked author is '{topsis_res['rankings'][0]['author']}' with closeness coefficient C_i = {topsis_res['rankings'][0]['closeness_score']:.4f}."
    )

    return TopsisResponse(
        analysis_id=analysis_id,
        criteria_used=request.criteria,
        ideal_best=topsis_res["ideal_best"],
        ideal_worst=topsis_res["ideal_worst"],
        rankings=topsis_res["rankings"],
        summary_insight=summary
    )

@router.get("/{analysis_id}/export-csv")
def export_analysis_csv(analysis_id: int, db: Session = Depends(get_db)):
    """Exports full calculated author metrics, communities, and TOPSIS rankings to CSV."""
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found")

    metrics = (
        db.query(AuthorMetric)
        .filter(AuthorMetric.analysis_id == analysis_id)
        .order_by(AuthorMetric.topsis_rank.asc().nullslast())
        .all()
    )

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "rank", "author", "topsis_closeness_score", "community_id",
        "degree_centrality", "betweenness_centrality", "closeness_centrality",
        "eigenvector_centrality"
    ])

    for m in metrics:
        writer.writerow([
            m.topsis_rank or "",
            m.author_name,
            round(m.topsis_score or 0.0, 6),
            m.community_id,
            round(m.degree_centrality, 6),
            round(m.betweenness_centrality, 6),
            round(m.closeness_centrality, 6),
            round(m.eigenvector_centrality, 6)
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=analysis_{analysis_id}_rankings.csv"}
    )
