import csv
import hashlib
import os
import re
from typing import Any, Dict, List, Optional, Set, Tuple
from app.schemas.pydantic_models import (
    ColumnMapping,
    DatasetValidationReport,
    PreprocessingOptions,
    ValidationIssue,
)

def compute_file_checksum(file_path: str) -> str:
    """Computes SHA-256 hash of file for data provenance tracking."""
    sha256 = hashlib.sha256()
    with open(file_path, "rb") as f:
        while chunk := f.read(65536):
            sha256.update(chunk)
    return sha256.hexdigest()

def normalize_title(title: str) -> str:
    """Normalize a publication title for robust duplicate detection."""
    if not title:
        return ""
    # Lowercase, remove non-alphanumeric characters, collapse spaces
    cleaned = re.sub(r"[^\w\s]", "", title.lower())
    return re.sub(r"\s+", " ", cleaned).strip()

def normalize_author_name(raw_name: str) -> str:
    """
    Standardize author name format while preserving identity.
    Handles 'Last, First M.' -> 'First M. Last' or clean formatting.
    """
    if not raw_name:
        return ""
    name = raw_name.strip()
    if "," in name:
        parts = [p.strip() for p in name.split(",", 1)]
        if len(parts) == 2 and parts[1]:
            name = f"{parts[1]} {parts[0]}"
    # Normalize internal spaces
    return re.sub(r"\s+", " ", name)

def parse_delimiter_separated(val: Any, delimiter: str = ";") -> List[str]:
    """Safely split semicolon, pipe, or comma separated fields."""
    if not val:
        return []
    if isinstance(val, list):
        return [str(v).strip() for v in val if str(v).strip()]
    raw_str = str(val)
    # If the user specified delimiter isn't present but pipe is, handle pipe
    if delimiter not in raw_str and "|" in raw_str:
        delimiter = "|"
    return [p.strip() for p in raw_str.split(delimiter) if p.strip()]

def validate_csv_dataset(
    file_path: str,
    mapping: Optional[ColumnMapping] = None
) -> DatasetValidationReport:
    """
    Validates an uploaded or sample bibliographic CSV dataset.
    Detects missing values, invalid publication years, and duplicate titles/DOIs.
    """
    if mapping is None:
        mapping = ColumnMapping()

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Dataset file not found: {file_path}")

    issues: List[ValidationIssue] = []
    seen_dois: Set[str] = set()
    seen_titles: Set[str] = set()

    total_rows = 0
    valid_rows = 0
    missing_titles = 0
    missing_authors = 0
    invalid_years = 0
    duplicate_dois = 0
    duplicate_titles = 0

    # Read with utf-8, fallback to latin-1
    encoding = "utf-8"
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            f.readline()
    except UnicodeDecodeError:
        encoding = "latin-1"

    with open(file_path, "r", encoding=encoding, errors="replace") as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []

        # Check if mapped title and authors exist in headers
        title_col = mapping.title if mapping.title in headers else headers[1] if len(headers) > 1 else ""
        authors_col = mapping.authors if mapping.authors in headers else headers[2] if len(headers) > 2 else ""
        year_col = mapping.publication_year if mapping.publication_year in headers else "publication_year"
        doi_col = mapping.doi if mapping.doi in headers else "doi"

        for row_idx, row in enumerate(reader, start=1):
            total_rows += 1
            row_has_error = False

            # Title validation
            raw_title = row.get(title_col, "").strip() if title_col in row else ""
            if not raw_title:
                missing_titles += 1
                row_has_error = True
                if len(issues) < 25:
                    issues.append(ValidationIssue(
                        row_index=row_idx,
                        field=title_col,
                        issue="Missing publication title",
                        severity="error"
                    ))
            else:
                norm_title = normalize_title(raw_title)
                if norm_title in seen_titles:
                    duplicate_titles += 1
                    if len(issues) < 25:
                        issues.append(ValidationIssue(
                            row_index=row_idx,
                            field=title_col,
                            issue=f"Duplicate title detected: '{raw_title[:60]}...'",
                            severity="warning"
                        ))
                else:
                    seen_titles.add(norm_title)

            # Authors validation
            raw_authors = row.get(authors_col, "").strip() if authors_col in row else ""
            if not raw_authors:
                missing_authors += 1
                row_has_error = True
                if len(issues) < 25:
                    issues.append(ValidationIssue(
                        row_index=row_idx,
                        field=authors_col,
                        issue="Missing author information",
                        severity="error"
                    ))

            # Year validation
            raw_year = row.get(year_col, "").strip() if year_col in row else ""
            if raw_year:
                try:
                    y = int(float(raw_year))
                    if y < 1900 or y > 2030:
                        invalid_years += 1
                        if len(issues) < 25:
                            issues.append(ValidationIssue(
                                row_index=row_idx,
                                field=year_col,
                                issue=f"Publication year {y} outside plausible range (1900-2030)",
                                severity="warning"
                            ))
                except ValueError:
                    invalid_years += 1

            # DOI duplicate check
            raw_doi = row.get(doi_col, "").strip().lower() if doi_col in row else ""
            if raw_doi:
                if raw_doi in seen_dois:
                    duplicate_dois += 1
                    if len(issues) < 25:
                        issues.append(ValidationIssue(
                            row_index=row_idx,
                            field=doi_col,
                            issue=f"Duplicate DOI detected: {raw_doi}",
                            severity="warning"
                        ))
                else:
                    seen_dois.add(raw_doi)

            if not row_has_error:
                valid_rows += 1

    is_valid = valid_rows > 0 and (missing_titles + missing_authors) < total_rows

    return DatasetValidationReport(
        total_rows=total_rows,
        valid_rows=valid_rows,
        missing_titles=missing_titles,
        missing_authors=missing_authors,
        invalid_years=invalid_years,
        duplicate_dois=duplicate_dois,
        duplicate_titles=duplicate_titles,
        issues=issues,
        is_valid_for_analysis=is_valid
    )

def preprocess_and_clean_dataset(
    input_file_path: str,
    output_file_path: str,
    mapping: Optional[ColumnMapping] = None,
    options: Optional[PreprocessingOptions] = None
) -> Dict[str, Any]:
    """
    Cleans, deduplicates, and standardizes bibliographic data.
    Outputs a cleaned CSV and returns dataset summary statistics.
    """
    if mapping is None:
        mapping = ColumnMapping()
    if options is None:
        options = PreprocessingOptions()

    os.makedirs(os.path.dirname(os.path.abspath(output_file_path)), exist_ok=True)

    seen_titles: Set[str] = set()
    seen_dois: Set[str] = set()

    cleaned_records: List[Dict[str, Any]] = []
    unique_authors: Set[str] = set()
    unique_keywords: Set[str] = set()
    years: List[int] = []

    # Read encoding safely
    encoding = "utf-8"
    try:
        with open(input_file_path, "r", encoding="utf-8") as f:
            f.readline()
    except UnicodeDecodeError:
        encoding = "latin-1"

    with open(input_file_path, "r", encoding=encoding, errors="replace") as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []

        # Resolve column names
        title_col = mapping.title if mapping.title in headers else headers[1] if len(headers) > 1 else "title"
        authors_col = mapping.authors if mapping.authors in headers else headers[2] if len(headers) > 2 else "authors"
        year_col = mapping.publication_year if mapping.publication_year in headers else "publication_year"
        kws_col = mapping.keywords if mapping.keywords in headers else "keywords"
        doi_col = mapping.doi if mapping.doi in headers else "doi"
        abstract_col = mapping.abstract if mapping.abstract in headers else "abstract"
        affil_col = mapping.affiliations if mapping.affiliations in headers else "affiliations"
        source_col = mapping.source if mapping.source in headers else "source"
        doctype_col = mapping.document_type if mapping.document_type in headers else "document_type"
        citation_col = mapping.citation_count if mapping.citation_count in headers else "citation_count"

        for row_idx, row in enumerate(reader, start=1):
            title = (row.get(title_col) or "").strip()
            raw_authors = (row.get(authors_col) or "").strip()

            if not title or not raw_authors:
                continue

            # Duplicate detection
            norm_title = normalize_title(title)
            raw_doi = (row.get(doi_col) or "").strip().lower()

            if options.remove_duplicates:
                if norm_title and norm_title in seen_titles:
                    continue
                if raw_doi and raw_doi in seen_dois:
                    continue

            if norm_title:
                seen_titles.add(norm_title)
            if raw_doi:
                seen_dois.add(raw_doi)

            # Year parsing & filtering
            year_val = None
            raw_year = (row.get(year_col) or "").strip()
            if raw_year:
                try:
                    y = int(float(raw_year))
                    if 1900 <= y <= 2030:
                        if options.filter_min_year and y < options.filter_min_year:
                            continue
                        if options.filter_max_year and y > options.filter_max_year:
                            continue
                        year_val = y
                        years.append(y)
                except ValueError:
                    pass

            # Parse & normalize authors
            author_list = parse_delimiter_separated(raw_authors, options.delimiter)
            if options.clean_author_names:
                author_list = [normalize_author_name(a) for a in author_list if a]
            
            for a in author_list:
                unique_authors.add(a)

            # Parse & normalize keywords
            raw_kws = (row.get(kws_col) or "").strip()
            kw_list = parse_delimiter_separated(raw_kws, options.delimiter)
            if options.clean_keywords:
                kw_list = [re.sub(r"[^\w\s\-]", "", k.lower()).strip() for k in kw_list if k]
            
            for k in kw_list:
                unique_keywords.add(k)

            # Citations
            citations = 0
            raw_cite = (row.get(citation_col) or "").strip()
            if raw_cite:
                try:
                    citations = int(float(raw_cite))
                except ValueError:
                    citations = 0

            cleaned_records.append({
                "publication_id": f"PUB{row_idx:04d}",
                "title": title,
                "authors": "; ".join(author_list),
                "author_ids": (row.get(mapping.author_ids) or "").strip(),
                "affiliations": (row.get(affil_col) or "").strip(),
                "publication_year": year_val if year_val else "",
                "abstract": (row.get(abstract_col) or "").strip(),
                "keywords": "; ".join(kw_list),
                "doi": raw_doi,
                "source": (row.get(source_col) or "Academic Publication").strip(),
                "document_type": (row.get(doctype_col) or "article").strip(),
                "citation_count": citations
            })

    # Write cleaned CSV
    fieldnames = [
        "publication_id", "title", "authors", "author_ids", "affiliations",
        "publication_year", "abstract", "keywords", "doi", "source",
        "document_type", "citation_count"
    ]

    with open(output_file_path, "w", newline="", encoding="utf-8") as out_f:
        writer = csv.DictWriter(out_f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(cleaned_records)

    return {
        "total_records": len(cleaned_records),
        "unique_authors_count": len(unique_authors),
        "unique_keywords_count": len(unique_keywords),
        "year_min": min(years) if years else None,
        "year_max": max(years) if years else None,
        "checksum": compute_file_checksum(output_file_path),
        "cleaned_records": cleaned_records
    }

def sync_dataset_records_to_db(
    db: Any,
    dataset_id: int,
    records: List[Dict[str, Any]],
    delimiter: str = ";"
) -> Dict[str, int]:
    """
    Populates the relational entities: Publication, Author, and PublicationAuthor
    for a given Dataset in the database.
    Ensures relational integrity and foreign key linkages.
    """
    from app.models.entities import Author, Publication, PublicationAuthor

    # Clear existing publications and authors for this dataset
    db.query(Publication).filter(Publication.dataset_id == dataset_id).delete(synchronize_session=False)
    db.query(Author).filter(Author.dataset_id == dataset_id).delete(synchronize_session=False)
    db.flush()

    author_cache: Dict[str, Author] = {}

    for idx, rec in enumerate(records, start=1):
        year_val = None
        if rec.get("publication_year"):
            try:
                year_val = int(float(rec["publication_year"]))
            except ValueError:
                pass

        citations = 0
        if rec.get("citation_count"):
            try:
                citations = int(float(rec["citation_count"]))
            except ValueError:
                pass

        pub = Publication(
            dataset_id=dataset_id,
            publication_id=rec.get("publication_id") or f"PUB{idx:04d}",
            title=rec.get("title", "").strip(),
            doi=rec.get("doi") or None,
            publication_year=year_val,
            abstract=rec.get("abstract") or None,
            keywords_raw=rec.get("keywords") or None,
            source_venue=rec.get("source") or None,
            document_type=rec.get("document_type") or "article",
            citation_count=citations
        )
        db.add(pub)
        db.flush()

        raw_authors = rec.get("authors", "")
        if isinstance(raw_authors, str):
            authors_list = parse_delimiter_separated(raw_authors, delimiter)
        elif isinstance(raw_authors, list):
            authors_list = raw_authors
        else:
            authors_list = []

        affil = rec.get("affiliations", "")

        for order, author_name in enumerate(authors_list, start=1):
            norm_name = normalize_author_name(author_name)
            if not norm_name:
                continue

            if norm_name not in author_cache:
                author_obj = Author(
                    dataset_id=dataset_id,
                    name=author_name,
                    normalized_name=norm_name,
                    affiliation=affil or None
                )
                db.add(author_obj)
                db.flush()
                author_cache[norm_name] = author_obj
            else:
                author_obj = author_cache[norm_name]

            link = PublicationAuthor(
                publication_id=pub.id,
                author_id=author_obj.id,
                author_order=order
            )
            db.add(link)

    db.commit()

    return {
        "publications_count": len(records),
        "authors_count": len(author_cache)
    }

