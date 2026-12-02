"""
Standalone benchmark and test runner for IRIS OCR and Extraction Pipeline.
Can be run directly with: python backend/tests/run_benchmarks.py
"""

import os
import sys
import json
import time

# Ensure backend root is on sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.abspath(os.path.join(BASE_DIR, ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app.services.ocr_pipeline import ocr_pipeline
from app.services.eval_metrics import calculate_cer, calculate_wer, calculate_extraction_f1


def run_benchmark():
    print("=" * 65)
    print("      IRIS OCR & DOCUMENT PROCESSING BENCHMARK SUITE")
    print("=" * 65)

    data_dir = os.path.join(BASE_DIR, "data", "sample_notices", "digital")
    gt_file = os.path.join(BASE_DIR, "data", "ground_truth.json")

    if not os.path.exists(gt_file):
        print(f"[!] Ground truth file not found at {gt_file}. Generating now...")
        import generate_sample_dataset
        generate_sample_dataset.create_sample_pdfs()

    with open(gt_file, "r", encoding="utf-8") as f:
        ground_truth = json.load(f)

    total_cer = 0.0
    total_wer = 0.0
    total_time = 0.0
    count = 0

    print(f"\nEvaluating {len(ground_truth)} digital sample notices:\n")
    print(f"{'Filename':<32} | {'Time (ms)':<10} | {'CER':<8} | {'WER':<8} | {'Scanned?':<8}")
    print("-" * 75)

    for filename, record in ground_truth.items():
        pdf_path = os.path.join(data_dir, filename)
        if not os.path.exists(pdf_path):
            print(f"[!] Warning: File {pdf_path} not found.")
            continue

        with open(pdf_path, "rb") as f:
            pdf_bytes = f.read()

        start = time.perf_counter()
        extracted_text, is_scanned = ocr_pipeline.extract_text_from_pdf_bytes(pdf_bytes)
        elapsed_ms = (time.perf_counter() - start) * 1000

        ref_text = record["full_text"]
        cer = calculate_cer(ref_text, extracted_text)
        wer = calculate_wer(ref_text, extracted_text)

        total_cer += cer
        total_wer += wer
        total_time += elapsed_ms
        count += 1

        print(f"{filename:<32} | {elapsed_ms:>8.2f}ms | {cer:>7.2%} | {wer:>7.2%} | {str(is_scanned):<8}")

    if count > 0:
        avg_cer = total_cer / count
        avg_wer = total_wer / count
        avg_time = total_time / count

        print("-" * 75)
        print(f"{'AVERAGE / SUMMARY':<32} | {avg_time:>8.2f}ms | {avg_cer:>7.2%} | {avg_wer:>7.2%} |")
        print("\n[+] DP-I Benchmark Target Check:")
        print(f"    - Digital PDF CER: {avg_cer:.2%} (Target: < 3.00%) -> {'PASS' if avg_cer < 0.03 else 'FAIL'}")
        print(f"    - Digital PDF WER: {avg_wer:.2%} (Target: < 5.00%) -> {'PASS' if avg_wer < 0.05 else 'FAIL'}")
        print(f"    - Digital Extraction Speed: {avg_time:.2f} ms per document (Near Instant)")
    print("=" * 65)


if __name__ == "__main__":
    run_benchmark()
