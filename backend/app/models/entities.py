from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey, Table, UniqueConstraint, Index
)
from sqlalchemy.orm import relationship
from app.core.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    source = Column(String(255), default="Uploaded CSV")
    license = Column(String(255), default="Documented Research Metadata")
    file_path = Column(String(512), nullable=False)
    cleaned_file_path = Column(String(512), nullable=True)
    row_count = Column(Integer, default=0)
    unique_authors_count = Column(Integer, default=0)
    year_min = Column(Integer, nullable=True)
    year_max = Column(Integer, nullable=True)
    is_sample = Column(Boolean, default=False)
    checksum = Column(String(64), nullable=True)
    created_at = Column(DateTime, default=utc_now)

    publications = relationship("Publication", back_populates="dataset", cascade="all, delete-orphan")
    authors = relationship("Author", back_populates="dataset", cascade="all, delete-orphan")
    analyses = relationship("AnalysisRun", back_populates="dataset", cascade="all, delete-orphan")


class Publication(Base):
    __tablename__ = "publications"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    publication_id = Column(String(100), nullable=True, index=True)
    title = Column(Text, nullable=False)
    doi = Column(String(255), nullable=True, index=True)
    publication_year = Column(Integer, nullable=True, index=True)
    abstract = Column(Text, nullable=True)
    keywords_raw = Column(Text, nullable=True)
    source_venue = Column(String(255), nullable=True)
    document_type = Column(String(100), default="article")
    citation_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

    dataset = relationship("Dataset", back_populates="publications")
    authors = relationship("PublicationAuthor", back_populates="publication", cascade="all, delete-orphan")


class Author(Base):
    __tablename__ = "authors"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False, index=True)
    normalized_name = Column(String(255), nullable=False, index=True)
    affiliation = Column(Text, nullable=True)
    external_id = Column(String(100), nullable=True)

    dataset = relationship("Dataset", back_populates="authors")
    publications = relationship("PublicationAuthor", back_populates="author", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint('dataset_id', 'normalized_name', name='uix_dataset_author_norm'),
    )


class PublicationAuthor(Base):
    __tablename__ = "publication_authors"

    id = Column(Integer, primary_key=True, index=True)
    publication_id = Column(Integer, ForeignKey("publications.id", ondelete="CASCADE"), nullable=False, index=True)
    author_id = Column(Integer, ForeignKey("authors.id", ondelete="CASCADE"), nullable=False, index=True)
    author_order = Column(Integer, default=1)

    publication = relationship("Publication", back_populates="authors")
    author = relationship("Author", back_populates="publications")


class AnalysisRun(Base):
    __tablename__ = "analysis_runs"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    status = Column(String(50), default="completed")  # pending, completed, failed
    config_json = Column(Text, nullable=True)  # JSON string of parameters used
    network_stats_json = Column(Text, nullable=True)  # JSON summary of graph statistics
    created_at = Column(DateTime, default=utc_now)

    dataset = relationship("Dataset", back_populates="analyses")
    metrics = relationship("AuthorMetric", back_populates="analysis", cascade="all, delete-orphan")
    keyword_edges = relationship("KeywordCooccurrence", back_populates="analysis", cascade="all, delete-orphan")
    reports = relationship("ReportMetadata", back_populates="analysis", cascade="all, delete-orphan")


class AuthorMetric(Base):
    __tablename__ = "author_metrics"

    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    author_name = Column(String(255), nullable=False, index=True)
    degree_centrality = Column(Float, default=0.0)
    betweenness_centrality = Column(Float, default=0.0)
    closeness_centrality = Column(Float, default=0.0)
    eigenvector_centrality = Column(Float, default=0.0)
    community_id = Column(Integer, default=0, index=True)
    topsis_score = Column(Float, nullable=True)
    topsis_rank = Column(Integer, nullable=True)

    analysis = relationship("AnalysisRun", back_populates="metrics")


class KeywordCooccurrence(Base):
    __tablename__ = "keyword_cooccurrences"

    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    keyword1 = Column(String(150), nullable=False, index=True)
    keyword2 = Column(String(150), nullable=False, index=True)
    weight = Column(Integer, default=1)

    analysis = relationship("AnalysisRun", back_populates="keyword_edges")


class ReportMetadata(Base):
    __tablename__ = "report_metadata"

    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    format = Column(String(20), default="PDF")
    summary_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    analysis = relationship("AnalysisRun", back_populates="reports")
