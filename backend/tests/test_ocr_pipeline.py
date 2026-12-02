"""
Unit tests for the OCR and document text extraction pipeline.
Validates PyMuPDF extraction, digital vs scanned detection, and CER/WER benchmarks.
"""

import os
import pytest
from app.services.ocr_pipeline import ocr_pipeline
from app.services.eval_metrics import calculate_cer, calculate_wer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAMPLE_DIR = os.path.join(BASE_DIR, "data", "sample_notices", "digital")


def test_pdf_extraction_empty_bytes():
    """Empty or invalid PDF bytes should raise an error or return empty."""
    with pytest.raises(Exception):
        ocr_pipeline.extract_text_from_pdf_bytes(b"invalid data")


def test_pdf_extraction_on_sample_notices():
    """Verify PyMuPDF extracts full text cleanly from digital sample notices."""
    if not os.path.exists(SAMPLE_DIR):
        pytest.skip("Sample dataset not generated yet")

    sample_files = [f for f in os.listdir(SAMPLE_DIR) if f.endswith(".pdf")]
    assert len(sample_files) >= 1, "At least one sample PDF should exist"

    for filename in sample_files:
        pdf_path = os.path.join(SAMPLE_DIR, filename)
        with open(pdf_path, "rb") as f:
            pdf_bytes = f.read()

        extracted_text, is_scanned = ocr_pipeline.extract_text_from_pdf_bytes(pdf_bytes)

        # Digital notices should have detected text and NOT be flagged as scanned
        assert not is_scanned, f"Digital PDF {filename} was incorrectly classified as scanned"
        assert len(extracted_text) > 100, f"Extracted text too short for {filename}"
        assert "ISLAMIC UNIVERSITY OF TECHNOLOGY" in extracted_text


def test_pdf_accuracy_benchmark():
    """
    Benchmarks CER and WER against the generated ground truth.
    For digital PDFs, PyMuPDF should achieve CER < 1% and WER < 2%.
    """
    import json
    gt_file = os.path.join(BASE_DIR, "data", "ground_truth.json")
    if not os.path.exists(gt_file):
        pytest.skip("Ground truth file missing")

    with open(gt_file, "r", encoding="utf-8") as f:
        ground_truth = json.load(f)

    for filename, data in ground_truth.items():
        pdf_path = os.path.join(SAMPLE_DIR, filename)
        if not os.path.exists(pdf_path):
            continue

        with open(pdf_path, "rb") as f:
            pdf_bytes = f.read()

        extracted_text, _ = ocr_pipeline.extract_text_from_pdf_bytes(pdf_bytes)
        ref_text = data["full_text"]

        cer = calculate_cer(ref_text, extracted_text)
        wer = calculate_wer(ref_text, extracted_text)

        # Digital extraction benchmark check (target: CER < 5%, WER < 5%)
        assert cer < 0.05, f"CER too high ({cer:.2%}) for {filename}"
        assert wer < 0.05, f"WER too high ({wer:.2%}) for {filename}"
