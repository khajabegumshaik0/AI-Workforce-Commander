import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import init_db

# Initialize database schema for tests
init_db()

client = TestClient(app)


def test_api_health_check():
    """Verify system health endpoint."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "service" in data

def test_llm_status_endpoint():
    """Verify that Ollama status endpoint responds cleanly even if Ollama is offline."""
    response = client.get("/api/v1/llm/status")
    assert response.status_code == 200
    data = response.json()
    assert "is_available" in data
    assert "model_name" in data

def test_sample_dataset_loading_and_analysis_flow():
    """Verify full vertical slice: load sample dataset -> run analysis -> inspect results."""
    # 1. Load sample dataset
    res_sample = client.post("/api/v1/datasets/sample")
    assert res_sample.status_code == 200
    sample_data = res_sample.json()
    dataset_id = sample_data["id"]
    assert sample_data["is_sample"] is True
    assert sample_data["row_count"] > 0

    # 2. Run analysis
    res_run = client.post(f"/api/v1/analysis/{dataset_id}/run")
    assert res_run.status_code == 200
    run_data = res_run.json()
    analysis_id = run_data["analysis_id"]
    assert analysis_id > 0
    assert run_data["stats"]["unique_authors"] > 0

    # 3. Retrieve network graph
    res_net = client.get(f"/api/v1/analysis/{analysis_id}/network")
    assert res_net.status_code == 200
    net_json = res_net.json()
    assert len(net_json["nodes"]) > 0
    assert len(net_json["edges"]) > 0

    # 4. Retrieve centrality
    res_cent = client.get(f"/api/v1/analysis/{analysis_id}/centrality")
    assert res_cent.status_code == 200
    cent_json = res_cent.json()
    assert len(cent_json["degree"]["rankings"]) > 0

    # 5. Retrieve communities
    res_comm = client.get(f"/api/v1/analysis/{analysis_id}/communities")
    assert res_comm.status_code == 200
    comm_json = res_comm.json()
    assert comm_json["community_count"] > 0

    # 6. Retrieve keywords
    res_kw = client.get(f"/api/v1/analysis/{analysis_id}/keywords")
    assert res_kw.status_code == 200
    kw_json = res_kw.json()
    assert len(kw_json["frequent_keywords"]) > 0

    # 7. Run TOPSIS customization
    topsis_payload = {
        "criteria": [
            {"criterion_key": "degree", "criterion_name": "Degree Centrality", "weight": 0.4, "is_benefit": True},
            {"criterion_key": "betweenness", "criterion_name": "Betweenness Centrality", "weight": 0.3, "is_benefit": True},
            {"criterion_key": "closeness", "criterion_name": "Closeness Centrality", "weight": 0.15, "is_benefit": True},
            {"criterion_key": "eigenvector", "criterion_name": "Eigenvector Centrality", "weight": 0.15, "is_benefit": True}
        ]
    }
    res_topsis = client.post(f"/api/v1/analysis/{analysis_id}/topsis", json=topsis_payload)
    assert res_topsis.status_code == 200
    top_json = res_topsis.json()
    assert len(top_json["rankings"]) > 0
    assert top_json["rankings"][0]["rank"] == 1

    # 8. Test dataset preview endpoint
    res_prev = client.get(f"/api/v1/datasets/{dataset_id}/preview?limit=5")
    assert res_prev.status_code == 200
    prev_json = res_prev.json()
    assert len(prev_json) > 0
    assert "title" in prev_json[0]
    assert "authors" in prev_json[0]

    # 9. Test dataset summary endpoint
    res_summ = client.get(f"/api/v1/datasets/{dataset_id}/summary")
    assert res_summ.status_code == 200
    summ_json = res_summ.json()
    assert "top_authors" in summ_json
    assert "publications_by_year" in summ_json

    # 10. Test export analysis CSV endpoint
    res_csv = client.get(f"/api/v1/analysis/{analysis_id}/export-csv")
    assert res_csv.status_code == 200
    assert "text/csv" in res_csv.headers.get("content-type", "")

    # 11. Test PDF report generation & download
    res_rep = client.post(
        f"/api/v1/reports/{analysis_id}/generate",
        json={"analysis_id": analysis_id, "title": "Automated Test Report", "include_ai_narrative": True}
    )
    assert res_rep.status_code == 200
    rep_json = res_rep.json()
    assert "report_id" in rep_json
    assert "download_url" in rep_json
    report_id = rep_json["report_id"]

    res_dl = client.get(f"/api/v1/reports/{report_id}/download")
    assert res_dl.status_code == 200
    assert "application/pdf" in res_dl.headers.get("content-type", "")

    # 12. Test LLM chat with context and deterministic fallback
    res_chat = client.post(
        "/api/v1/llm/chat",
        json={"question": "Who has the highest degree centrality and betweenness?", "analysis_id": analysis_id}
    )
    assert res_chat.status_code == 200
    chat_json = res_chat.json()
    assert "answer" in chat_json
    assert len(chat_json["answer"]) > 20
    assert "model_used" in chat_json

