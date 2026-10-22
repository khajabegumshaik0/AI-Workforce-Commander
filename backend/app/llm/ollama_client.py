import json
import logging
from typing import Any, Dict, List, Optional
import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)

async def check_ollama_status() -> Dict[str, Any]:
    """
    Checks if a local Ollama instance is reachable and retrieves configured models.
    Strictly verifies open-weight local execution without any cloud/paid LLM dependencies.
    """
    url = f"{settings.OLLAMA_BASE_URL}/api/tags"
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                models = [m.get("name") for m in data.get("models", [])]
                is_configured_model_present = any(settings.OLLAMA_MODEL in m for m in models)
                return {
                    "is_available": True,
                    "model_name": settings.OLLAMA_MODEL,
                    "ollama_url": settings.OLLAMA_BASE_URL,
                    "status_message": f"Ollama is running locally. Model '{settings.OLLAMA_MODEL}' {'is ready' if is_configured_model_present else 'needs download (ollama pull ' + settings.OLLAMA_MODEL + ')'}.",
                    "installed_models": models,
                    "system_capabilities": "Local open-weight LLM inference active (zero external data transfer)."
                }
    except Exception as e:
        logger.debug(f"Ollama local check failed: {e}")

    return {
        "is_available": False,
        "model_name": settings.OLLAMA_MODEL,
        "ollama_url": settings.OLLAMA_BASE_URL,
        "status_message": "Ollama is not running locally. The analytical pipeline remains 100% operational using deterministic scientific algorithms.",
        "installed_models": [],
        "system_capabilities": "Deterministic rule-based research assistant fallback active. To enable local LLM: Install Ollama (https://ollama.com) and run 'ollama run llama3.2'."
    }

async def generate_research_assistance(
    question: str,
    context_data: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Answers research inquiries grounded strictly in verified dataset and network metrics.
    Uses local Ollama if reachable; otherwise uses grounded deterministic interpretation.
    """
    ollama_info = await check_ollama_status()
    
    # Extract verified facts from context
    dataset_name = context_data.get("dataset_name", "AI-HRM Research Dataset")
    stats = context_data.get("network_stats", {})
    top_degree = context_data.get("top_degree", [])
    top_betweenness = context_data.get("top_betweenness", [])
    top_topsis = context_data.get("top_topsis", [])
    top_keywords = context_data.get("top_keywords", [])
    communities = context_data.get("communities", [])

    verified_facts = [
        f"Analyzed Dataset: {dataset_name}",
        f"Unique Authors: {stats.get('unique_authors', 'N/A')}, Collaboration Edges: {stats.get('collaboration_edges', 'N/A')}",
        f"Network Density: {stats.get('density', 'N/A')}, Connected Components: {stats.get('connected_components', 'N/A')}",
        f"Detected Communities: {len(communities)} (Modularity: {context_data.get('modularity', 'N/A')})",
        f"Top Degree Authors: {', '.join([a['author'] for a in top_degree[:3]]) if top_degree else 'N/A'}",
        f"Top Betweenness Authors: {', '.join([a['author'] for a in top_betweenness[:3]]) if top_betweenness else 'N/A'}",
        f"Top TOPSIS Ranked Authors: {', '.join([a['author'] for a in top_topsis[:3]]) if top_topsis else 'N/A'}"
    ]

    # Attempt Ollama local call if available
    if ollama_info["is_available"]:
        system_prompt = (
            "You are a specialized Research Assistant replicating the paper: "
            "'Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration'.\n"
            "STRICT RULES:\n"
            "1. Answer ONLY based on the verified network context provided.\n"
            "2. Never hallucinate citations, authors, metrics, or experimental findings.\n"
            "3. Clearly distinguish calculated mathematical metrics from qualitative interpretation.\n"
            "4. Acknowledge when information is outside the provided dataset.\n\n"
            f"VERIFIED DATA CONTEXT:\n{json.dumps(context_data, indent=2)}"
        )

        try:
            async with httpx.AsyncClient(timeout=float(settings.OLLAMA_TIMEOUT_SECONDS)) as client:
                res = await client.post(
                    f"{settings.OLLAMA_BASE_URL}/api/generate",
                    json={
                        "model": settings.OLLAMA_MODEL,
                        "prompt": f"{system_prompt}\n\nUser Question: {question}\n\nAcademic Answer:",
                        "stream": False
                    }
                )
                if res.status_code == 200:
                    answer_text = res.json().get("response", "").strip()
                    if answer_text:
                        return {
                            "question": question,
                            "answer": answer_text,
                            "is_local_ai": True,
                            "is_fallback": False,
                            "model_used": settings.OLLAMA_MODEL,
                            "verified_context_used": verified_facts
                        }
        except Exception as e:
            logger.warning(f"Ollama generation failed ({e}), switching to grounded deterministic fallback.")

    # Grounded Deterministic Fallback
    q_lower = question.lower()
    answer_parts = []

    if "betweenness" in q_lower:
        answer_parts.append(
            "**Betweenness Centrality Interpretation:**\n"
            "Betweenness centrality quantifies the frequency with which an author falls on the shortest collaboration path "
            "between two other researchers. In this AI-HRM network, researchers with high betweenness act as intellectual bridges "
            "or knowledge brokers connecting separate thematic subfields (such as ethical AI and workforce analytics)."
        )
        if top_betweenness:
            broker_names = ", ".join([f"{a['author']} (score: {a.get('score', 0):.4f})" for a in top_betweenness[:3]])
            answer_parts.append(f"\n- **Key Knowledge Brokers in this dataset:** {broker_names}.")

    elif "degree" in q_lower or "prolific" in q_lower or "collaborator" in q_lower:
        answer_parts.append(
            "**Degree Centrality Findings:**\n"
            "Degree centrality measures the direct number of co-authorship partnerships an author possesses. "
            "High degree indicates prominent, highly active collaborative researchers."
        )
        if top_degree:
            deg_names = ", ".join([f"{a['author']} (score: {a.get('score', 0):.4f})" for a in top_degree[:4]])
            answer_parts.append(f"\n- **Highest Degree Centrality:** {deg_names}.")

    elif "community" in q_lower or "cluster" in q_lower:
        modularity = context_data.get("modularity", 0.0)
        answer_parts.append(
            f"**Community Detection (Louvain Algorithm):**\n"
            f"The network partitions into {len(communities)} structural collaboration communities with a modularity score of Q = {modularity:.4f}. "
            "A positive modularity above 0.3 typically indicates significant community division. "
            "Note that these communities represent empirical co-authorship clusters rather than formal administrative organizations."
        )
        for c in communities[:3]:
            authors_str = ", ".join([a["author"] for a in c.get("key_authors", [])[:3]])
            answer_parts.append(f"\n- **Community {c.get('community_id', 0)}** ({c.get('author_count', 0)} authors): prominent scholars include {authors_str}.")

    elif "topsis" in q_lower or "rank" in q_lower:
        answer_parts.append(
            "**TOPSIS Author Ranking Analysis:**\n"
            "TOPSIS (Technique for Order Preference by Similarity to Ideal Solution) integrates multi-dimensional network metrics "
            "(degree, betweenness, closeness, and eigenvector centrality) into a single composite index C_i. "
            "Authors with higher closeness coefficients are closest to the ideal theoretical best collaborator while furthest from the worst."
        )
        if top_topsis:
            top_t = ", ".join([f"Rank {a.get('rank', i+1)}: {a['author']} (C_i = {a.get('closeness_score', 0):.4f})" for i, a in enumerate(top_topsis[:5])])
            answer_parts.append(f"\n- **Top Ranked Authors:** {top_t}.")

    elif "keyword" in q_lower or "topic" in q_lower:
        answer_parts.append(
            "**Keyword Co-occurrence Findings:**\n"
            "Keyword networks illustrate thematic convergence in AI-HRM literature."
        )
        if top_keywords:
            kw_str = ", ".join([f"'{k['keyword']}' ({k['frequency']} occurrences)" for k in top_keywords[:6]])
            answer_parts.append(f"\n- **Most Dominant Keywords:** {kw_str}.")

    elif "limitation" in q_lower or "difference" in q_lower or "paper" in q_lower:
        answer_parts.append(
            "**Methodological Context & Limitations:**\n"
            "1. **Dataset Scope:** The base paper analyzed Web of Science Core Collection records. Unless the exact proprietary WoS export is imported, numerical figures reflect the available dataset's specific topology.\n"
            "2. **Author Disambiguation:** Co-authorship graphs rely on name normalization; potential name collisions or variations must be reviewed transparently.\n"
            "3. **Weight Calibration:** TOPSIS rankings depend on user-assigned criterion weights. Different research questions may warrant prioritizing betweenness (brokering) over degree (volume)."
        )
    else:
        answer_parts.append(
            f"**Summary of Current SNA Analysis for '{dataset_name}':**\n"
            f"- **Network Size:** {stats.get('unique_authors', 0)} unique authors across {stats.get('collaboration_edges', 0)} collaboration edges.\n"
            f"- **Structural Density:** {stats.get('density', 0)} with {stats.get('connected_components', 0)} connected components.\n"
            f"- **Modularity:** Q = {context_data.get('modularity', 0):.4f} across {len(communities)} communities.\n"
            f"- **Top TOPSIS Scholar:** {top_topsis[0]['author'] if top_topsis else 'N/A'}.\n\n"
            "*(Notice: This explanation was generated deterministically from computed data. To activate real-time local open-weight LLM inference, launch Ollama locally on port 11434).* "
        )

    return {
        "question": question,
        "answer": "\n".join(answer_parts),
        "is_local_ai": False,
        "is_fallback": True,
        "model_used": "Deterministic Research Logic Engine",
        "verified_context_used": verified_facts
    }
