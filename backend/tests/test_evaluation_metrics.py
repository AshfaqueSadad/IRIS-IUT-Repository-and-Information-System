"""
Unit tests for the IRIS evaluation metrics (CER, WER, F1).
"""

import pytest
from app.services.eval_metrics import (
    calculate_cer,
    calculate_wer,
    calculate_extraction_f1,
    levenshtein_distance
)


def test_levenshtein_exact_match():
    assert levenshtein_distance(["a", "b", "c"], ["a", "b", "c"]) == 0
    assert levenshtein_distance([], []) == 0


def test_levenshtein_substitutions_and_insertions():
    # 1 substitution ('c' -> 'k')
    assert levenshtein_distance(list("cat"), list("kat")) == 1
    # 1 insertion ('s')
    assert levenshtein_distance(list("cat"), list("cats")) == 1
    # 1 deletion
    assert levenshtein_distance(list("cats"), list("cat")) == 1


def test_cer_calculation():
    ref = "IUT Notice Board"
    hyp_exact = "IUT Notice Board"
    assert calculate_cer(ref, hyp_exact) == 0.0

    # 1 error in 16 chars
    hyp_err = "IUT Not1ce Board"
    cer = calculate_cer(ref, hyp_err)
    assert 0.05 < cer < 0.07

    # Empty inputs
    assert calculate_cer("", "") == 0.0
    assert calculate_cer("", "text") == 1.0


def test_wer_calculation():
    ref = "Payment of semester fees without fine"
    hyp = "Payment of semester fees with fine"  # 1 substitution ("without" -> "with")
    wer = calculate_wer(ref, hyp)
    assert round(wer, 2) == round(1 / 6, 2)

    assert calculate_wer(ref, ref) == 0.0


def test_extraction_f1():
    gt = {
        "category": "Administrative & Financial",
        "department": "All",
        "sender": {"office": "Office of the Comptroller"},
        "deadlines": [
            {"title": "Fee Deadline", "dueDate": "2026-12-05T23:59:59Z"}
        ]
    }

    pred_perfect = {
        "category": "Administrative & Financial",
        "department": "all",
        "sender": {"office": "Comptroller Office"},
        "deadlines": [
            {"title": "Payment Due", "dueDate": "2026-12-05T00:00:00Z"}
        ]
    }

    metrics = calculate_extraction_f1(gt, pred_perfect)
    assert metrics["category_match"] == 1.0
    assert metrics["department_match"] == 1.0
    assert metrics["sender_match"] == 1.0
    assert metrics["deadlines_f1"] == 1.0


def test_extraction_f1_mismatch():
    gt = {
        "category": "Academic",
        "department": "CSE",
        "sender": {"office": "Head of CSE"},
        "deadlines": [{"dueDate": "2026-11-28"}]
    }

    pred_wrong = {
        "category": "Residential",
        "department": "EEE",
        "sender": {"office": "Provost Office"},
        "deadlines": []
    }

    metrics = calculate_extraction_f1(gt, pred_wrong)
    assert metrics["category_match"] == 0.0
    assert metrics["department_match"] == 0.0
    assert metrics["sender_match"] == 0.0
    assert metrics["deadlines_f1"] == 0.0
