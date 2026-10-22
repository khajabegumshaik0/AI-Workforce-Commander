import os
import tempfile
from app.schemas.pydantic_models import ColumnMapping, PreprocessingOptions
from app.services.dataset_service import (
    normalize_author_name,
    normalize_title,
    preprocess_and_clean_dataset,
    validate_csv_dataset,
)

def test_normalization_functions():
    """Verify title and author normalization rules."""
    assert normalize_title("  AI in HRM: A Review!  ") == "ai in hrm a review"
    assert normalize_author_name("Smith, John D.") == "John D. Smith"
    assert normalize_author_name("Elena Rostova") == "Elena Rostova"

def test_csv_validation_and_preprocessing():
    """Verify full CSV parsing, validation, duplicate elimination, and cleaning."""
    sample_csv_content = """title,authors,publication_year,keywords,doi
Deep Learning for HRM,Alice Smith; Bob Jones,2022,deep learning; hrm,10.1000/182
Deep Learning for HRM,Alice Smith; Bob Jones,2022,deep learning; hrm,10.1000/182
Ethics in Hiring,Carol White,2023,ethics; hiring,10.1000/183
"""
    with tempfile.NamedTemporaryFile("w+", suffix=".csv", delete=False) as temp_in:
        temp_in.write(sample_csv_content)
        temp_in_path = temp_in.name

    temp_out_path = temp_in_path.replace(".csv", "_cleaned.csv")

    try:
        # Validate
        report = validate_csv_dataset(temp_in_path)
        assert report.total_rows == 3
        assert report.duplicate_dois == 1
        assert report.duplicate_titles == 1
        assert report.is_valid_for_analysis is True

        # Preprocess with duplicate removal
        stats = preprocess_and_clean_dataset(
            input_file_path=temp_in_path,
            output_file_path=temp_out_path,
            options=PreprocessingOptions(remove_duplicates=True)
        )
        assert stats["total_records"] == 2  # duplicate removed
        assert stats["unique_authors_count"] == 3
        assert stats["year_min"] == 2022
        assert stats["year_max"] == 2023
        assert os.path.exists(temp_out_path)
    finally:
        if os.path.exists(temp_in_path):
            os.remove(temp_in_path)
        if os.path.exists(temp_out_path):
            os.remove(temp_out_path)
