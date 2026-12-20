import os
import shutil
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.entities import Author, Dataset, Publication
from app.schemas.pydantic_models import (
    ColumnMapping,
    DatasetResponse,
    DatasetSummary,
    DatasetValidationReport,
    PreprocessingOptions,
)
from app.services.dataset_service import (
    compute_file_checksum,
    preprocess_and_clean_dataset,
    sync_dataset_records_to_db,
    validate_csv_dataset,
)

router = APIRouter(prefix="/datasets", tags=["Datasets"])

@router.get("", response_model=List[DatasetResponse])
def list_datasets(db: Session = Depends(get_db)):
    """List all available bibliographic datasets."""
    datasets = db.query(Dataset).order_by(Dataset.created_at.desc()).all()
    return datasets

@router.post("/sample", response_model=DatasetResponse)
def load_sample_dataset(db: Session = Depends(get_db)):
    """
    Instantly loads the included illustrative AI-HRM sample research dataset.
    Permits immediate zero-configuration testing of the complete pipeline.
    """
    sample_path = os.path.abspath(settings.SAMPLE_DATA_PATH)
    if not os.path.exists(sample_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Sample dataset file not found at {sample_path}"
        )

    # Check if sample already loaded in DB
    existing = db.query(Dataset).filter(Dataset.is_sample == True).first()
    if existing and os.path.exists(existing.file_path):
        pub_count = db.query(Publication).filter(Publication.dataset_id == existing.id).count()
        if pub_count == 0:
            target_path = existing.cleaned_file_path or existing.file_path
            if os.path.exists(target_path):
                from app.api.v1.analysis import load_records_from_csv
                records = load_records_from_csv(target_path)
                sync_dataset_records_to_db(db, existing.id, records)
        return existing

    checksum = compute_file_checksum(sample_path)
    cleaned_path = os.path.join(settings.PROCESSED_DIR, "sample_ai_hrm_cleaned.csv")
    clean_stats = preprocess_and_clean_dataset(
        input_file_path=sample_path,
        output_file_path=cleaned_path
    )

    dataset = Dataset(
        name="Illustrative AI-HRM Sample Publications",
        source="Illustrative Demonstration Dataset (CC0)",
        license="CC0 1.0 Universal / Public Domain Dedication",
        file_path=sample_path,
        cleaned_file_path=cleaned_path,
        row_count=clean_stats["total_records"],
        unique_authors_count=clean_stats["unique_authors_count"],
        year_min=clean_stats["year_min"],
        year_max=clean_stats["year_max"],
        is_sample=True,
        checksum=checksum
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)

    # Sync relational publication and author entities to DB
    sync_dataset_records_to_db(db, dataset.id, clean_stats["cleaned_records"])

    return dataset

@router.post("/upload", response_model=DatasetResponse)
async def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Uploads a research publication metadata CSV file.
    Enforces file-size limits and safe naming.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Please upload a CSV file."
        )

    safe_filename = f"upload_{os.urandom(4).hex()}_{file.filename}"
    raw_path = os.path.join(settings.UPLOAD_DIR, safe_filename)

    # Save uploaded file
    with open(raw_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size_mb = os.path.getsize(raw_path) / (1024 * 1024)
    if file_size_mb > settings.MAX_UPLOAD_SIZE_MB:
        os.remove(raw_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum upload size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    checksum = compute_file_checksum(raw_path)

    # Initial quick validation to get preliminary row counts
    report = validate_csv_dataset(raw_path)

    dataset = Dataset(
        name=file.filename,
        source="User Uploaded Bibliographic CSV",
        license="Provided Research Data",
        file_path=raw_path,
        row_count=report.total_rows,
        unique_authors_count=0,
        is_sample=False,
        checksum=checksum
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)
    return dataset

@router.get("/{dataset_id}", response_model=DatasetResponse)
def get_dataset(dataset_id: int, db: Session = Depends(get_db)):
    """Retrieve metadata for a specific dataset."""
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return dataset

@router.post("/{dataset_id}/validate", response_model=DatasetValidationReport)
def validate_dataset(
    dataset_id: int,
    mapping: Optional[ColumnMapping] = None,
    db: Session = Depends(get_db)
):
    """Validate dataset fields and report missing values, duplicates, and year anomalies."""
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset or not os.path.exists(dataset.file_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    report = validate_csv_dataset(dataset.file_path, mapping)
    return report

@router.post("/{dataset_id}/preprocess", response_model=DatasetResponse)
def preprocess_dataset(
    dataset_id: int,
    mapping: Optional[ColumnMapping] = None,
    options: Optional[PreprocessingOptions] = None,
    db: Session = Depends(get_db)
):
    """
    Cleans, deduplicates, and standardizes dataset records.
    Prepares the data for network construction.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset or not os.path.exists(dataset.file_path):
        raise HTTPException(status_code=404, detail="Dataset file not found")

    output_filename = f"cleaned_{dataset.id}_{os.path.basename(dataset.file_path)}"
    cleaned_path = os.path.join(settings.PROCESSED_DIR, output_filename)

    clean_stats = preprocess_and_clean_dataset(
        input_file_path=dataset.file_path,
        output_file_path=cleaned_path,
        mapping=mapping,
        options=options
    )

    dataset.cleaned_file_path = cleaned_path
    dataset.row_count = clean_stats["total_records"]
    dataset.unique_authors_count = clean_stats["unique_authors_count"]
    dataset.year_min = clean_stats["year_min"]
    dataset.year_max = clean_stats["year_max"]
    dataset.checksum = clean_stats["checksum"]

    db.commit()
    db.refresh(dataset)

    # Sync relational publication and author entities to DB
    sync_dataset_records_to_db(
        db,
        dataset.id,
        clean_stats["cleaned_records"],
        delimiter=options.delimiter if options else ";"
    )

    return dataset

@router.get("/{dataset_id}/summary", response_model=DatasetSummary)
def get_dataset_summary(dataset_id: int, db: Session = Depends(get_db)):
    """Returns aggregated summary information, publication trends, top authors, and keywords."""
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    target_file = dataset.cleaned_file_path or dataset.file_path
    if not os.path.exists(target_file):
        raise HTTPException(status_code=404, detail="Dataset data file not found")

    import csv
    from collections import Counter
    author_counts: Counter[str] = Counter()
    keyword_counts: Counter[str] = Counter()
    year_counts: Counter[int] = Counter()
    doctype_counts: Counter[str] = Counter()

    with open(target_file, "r", encoding="utf-8", errors="replace") as f:
        reader = csv.DictReader(f)
        for row in reader:
            authors = [a.strip() for a in row.get("authors", "").split(";") if a.strip()]
            for a in authors:
                author_counts[a] += 1

            kws = [k.strip().lower() for k in row.get("keywords", "").split(";") if k.strip()]
            for k in kws:
                keyword_counts[k] += 1

            year_raw = row.get("publication_year", "").strip()
            if year_raw:
                try:
                    y = int(float(year_raw))
                    year_counts[y] += 1
                except ValueError:
                    pass

            doc_type = row.get("document_type", "article").strip()
            if doc_type:
                doctype_counts[doc_type] += 1

    top_authors = [{"name": name, "count": cnt} for name, cnt in author_counts.most_common(10)]
    top_keywords = [{"name": kw, "count": cnt} for kw, cnt in keyword_counts.most_common(10)]
    year_trends = [{"year": y, "count": year_counts[y]} for y in sorted(year_counts.keys())]
    doc_types = [{"type": dt, "count": cnt} for dt, cnt in doctype_counts.most_common()]

    year_range_str = f"{dataset.year_min} – {dataset.year_max}" if dataset.year_min else "N/A"

    return DatasetSummary(
        id=dataset.id,
        name=dataset.name,
        source=dataset.source,
        license=dataset.license,
        row_count=dataset.row_count,
        unique_authors_count=dataset.unique_authors_count or len(author_counts),
        year_range=year_range_str,
        top_authors=top_authors,
        top_keywords=top_keywords,
        publications_by_year=year_trends,
        document_types=doc_types,
        is_sample=dataset.is_sample
    )

@router.get("/{dataset_id}/download-cleaned")
def download_cleaned_dataset(dataset_id: int, db: Session = Depends(get_db)):
    """Downloads the cleaned and normalized bibliographic CSV."""
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    target_file = dataset.cleaned_file_path or dataset.file_path
    if not os.path.exists(target_file):
        raise HTTPException(status_code=404, detail="Cleaned CSV not found. Please run preprocessing first.")

    return FileResponse(
        target_file,
        media_type="text/csv",
        filename=f"cleaned_{dataset.name}"
    )

@router.get("/{dataset_id}/preview")
def preview_dataset_records(
    dataset_id: int,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """
    Returns preview publication records from the database or cleaned dataset.
    Permits instant data inspection in the frontend.
    """
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    # Check database Publication entities
    pubs = (
        db.query(Publication)
        .filter(Publication.dataset_id == dataset_id)
        .order_by(Publication.id.asc())
        .limit(limit)
        .all()
    )
    if pubs:
        results = []
        for p in pubs:
            author_names = [pa.author.name for pa in p.authors if pa.author]
            results.append({
                "id": p.id,
                "publication_id": p.publication_id or f"PUB{p.id:04d}",
                "title": p.title,
                "authors": "; ".join(author_names) if author_names else "",
                "publication_year": p.publication_year,
                "keywords": p.keywords_raw or "",
                "doi": p.doi or "",
                "source": p.source_venue or "",
                "citation_count": p.citation_count
            })
        return results

    # Fallback: load directly from file
    target_file = dataset.cleaned_file_path or dataset.file_path
    if not os.path.exists(target_file):
        raise HTTPException(status_code=404, detail="Dataset data file not found")

    from app.api.v1.analysis import load_records_from_csv
    records = load_records_from_csv(target_file)
    return records[:limit]

