#!/usr/bin/env python3
"""
OpenAlex Data Acquisition Script for AI in Human Resource Management (AI-HRM)
Fetches real CC0-licensed bibliographic metadata from the OpenAlex REST API.
"""

import argparse
import csv
import json
import os
import sys
import time
from typing import Any, Dict, List
import requests

OPENALEX_BASE_URL = "https://api.openalex.org/works"

def reconstruct_abstract(abstract_inverted_index: Dict[str, List[int]] | None) -> str:
    """Reconstruct abstract from OpenAlex inverted index format."""
    if not abstract_inverted_index:
        return ""
    word_positions = []
    for word, positions in abstract_inverted_index.items():
        for pos in positions:
            word_positions.append((pos, word))
    word_positions.sort(key=lambda x: x[0])
    return " ".join(word for _, word in word_positions)

def fetch_openalex_publications(
    query: str = "artificial intelligence human resource management",
    max_records: int = 500,
    email: str = "researcher@example.edu"
) -> List[Dict[str, Any]]:
    """Fetch publications matching the query from OpenAlex."""
    headers = {
        "User-Agent": f"AI-Workforce-Commander-Research/1.0 (mailto:{email})"
    }
    
    collected_records = []
    page = 1
    per_page = 50
    
    print(f"[*] Starting OpenAlex acquisition for: '{query}'")
    print(f"[*] Target record count: {max_records}")
    
    while len(collected_records) < max_records:
        params = {
            "search": query,
            "per-page": min(per_page, max_records - len(collected_records)),
            "page": page,
            "filter": "type:article|book-chapter"
        }
        
        try:
            resp = requests.get(OPENALEX_BASE_URL, headers=headers, params=params, timeout=25)
            if resp.status_code != 200:
                print(f"[!] Warning: HTTP {resp.status_code} received from OpenAlex: {resp.text[:200]}")
                break
                
            data = resp.json()
            results = data.get("results", [])
            if not results:
                print("[*] No more results available.")
                break
                
            for work in results:
                authorships = work.get("authorships", [])
                author_names = []
                author_ids = []
                institutions = []
                
                for auth in authorships:
                    author_obj = auth.get("author", {})
                    name = author_obj.get("display_name")
                    if name:
                        author_names.append(name.strip())
                        author_ids.append(author_obj.get("id", "").split("/")[-1])
                    
                    insts = auth.get("institutions", [])
                    for inst in insts:
                        inst_name = inst.get("display_name")
                        if inst_name and inst_name not in institutions:
                            institutions.append(inst_name)
                            
                # Reconstruct abstract if present
                raw_abstract = reconstruct_abstract(work.get("abstract_inverted_index"))
                
                # Extract concepts / keywords
                concepts = work.get("concepts", [])
                keywords = [c.get("display_name", "") for c in concepts if c.get("score", 0) > 0.35]
                
                # Primary location & DOI
                doi = work.get("doi", "")
                if doi and doi.startswith("https://doi.org/"):
                    doi = doi.replace("https://doi.org/", "")
                    
                location = work.get("primary_location", {}) or {}
                source_venue = ""
                if location and location.get("source"):
                    source_venue = location["source"].get("display_name", "")
                    
                record = {
                    "publication_id": work.get("id", "").split("/")[-1],
                    "title": (work.get("title") or "").strip(),
                    "authors": "; ".join(author_names),
                    "author_ids": "; ".join(author_ids),
                    "affiliations": "; ".join(institutions[:5]),
                    "publication_year": work.get("publication_year") or "",
                    "abstract": raw_abstract.replace("\n", " ").strip(),
                    "keywords": "; ".join(keywords[:8]),
                    "doi": doi,
                    "source": source_venue or "OpenAlex",
                    "document_type": work.get("type", "article"),
                    "citation_count": work.get("cited_by_count", 0)
                }
                
                # Only include works with at least one author and title
                if record["title"] and record["authors"]:
                    collected_records.append(record)
                    
            print(f"[*] Fetched page {page}: {len(collected_records)}/{max_records} records collected.")
            page += 1
            time.sleep(0.15)  # Respect OpenAlex rate limit
            
        except Exception as e:
            print(f"[!] Network or parsing error: {e}")
            break
            
    return collected_records

def main():
    parser = argparse.ArgumentParser(description="Fetch real bibliographic records from OpenAlex API.")
    parser.add_argument("--query", default="artificial intelligence human resource management", help="Search query")
    parser.add_argument("--records", type=int, default=150, help="Target number of records (default: 150)")
    parser.add_argument("--output", default="data/raw/openalex_ai_hrm.csv", help="Output CSV path")
    parser.add_argument("--email", default="researcher@university.edu", help="Contact email for polite OpenAlex pool")
    args = parser.parse_args()
    
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    
    records = fetch_openalex_publications(query=args.query, max_records=args.records, email=args.email)
    if not records:
        print("[!] No records fetched.")
        sys.exit(1)
        
    fieldnames = [
        "publication_id", "title", "authors", "author_ids", "affiliations",
        "publication_year", "abstract", "keywords", "doi", "source",
        "document_type", "citation_count"
    ]
    
    with open(args.output, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)
        
    print(f"[+] Successfully wrote {len(records)} records to {args.output}")

if __name__ == "__main__":
    main()
