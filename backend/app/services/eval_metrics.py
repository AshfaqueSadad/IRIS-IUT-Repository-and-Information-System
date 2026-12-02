"""
Evaluation metrics module for IRIS OCR and AI extraction pipeline.
Computes Character Error Rate (CER), Word Error Rate (WER), and F1 metrics.
"""

from typing import List, Dict, Any, Tuple


def levenshtein_distance(ref: List[Any], hyp: List[Any]) -> int:
    """
    Standard dynamic programming algorithm to calculate Levenshtein distance
    between two token sequences (characters or words).
    """
    r_len, h_len = len(ref), len(hyp)
    dp = [[0] * (h_len + 1) for _ in range(r_len + 1)]

    for i in range(r_len + 1):
        dp[i][0] = i
    for j in range(h_len + 1):
        dp[0][j] = j

    for i in range(1, r_len + 1):
        for j in range(1, h_len + 1):
            if ref[i - 1] == hyp[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(
                    dp[i - 1][j],      # Deletion
                    dp[i][j - 1],      # Insertion
                    dp[i - 1][j - 1]   # Substitution
                )

    return dp[r_len][h_len]


def calculate_cer(reference_text: str, hypothesis_text: str) -> float:
    """
    Calculate Character Error Rate (CER).
    CER = (Substitutions + Deletions + Insertions) / Total Characters in Reference.
    Returns a float between 0.0 and 1.0 (or higher if insertions exceed length).
    """
    ref_chars = list(reference_text)
    hyp_chars = list(hypothesis_text)

    if not ref_chars:
        return 0.0 if not hyp_chars else 1.0

    distance = levenshtein_distance(ref_chars, hyp_chars)
    return distance / len(ref_chars)


def calculate_wer(reference_text: str, hypothesis_text: str) -> float:
    """
    Calculate Word Error Rate (WER).
    Splits text by whitespace and computes Levenshtein distance on word tokens.
    """
    ref_words = reference_text.strip().split()
    hyp_words = hypothesis_text.strip().split()

    if not ref_words:
        return 0.0 if not hyp_words else 1.0

    distance = levenshtein_distance(ref_words, hyp_words)
    return distance / len(ref_words)


def calculate_extraction_f1(ground_truth: Dict[str, Any], extracted: Dict[str, Any]) -> Dict[str, float]:
    """
    Evaluates key metadata field extraction accuracy:
    - category match
    - department match
    - sender office match
    - deadline date extraction match
    Returns precision, recall, and F1 scores per target.
    """
    results = {}
    
    # 1. Category exact match
    gt_cat = str(ground_truth.get("category", "")).strip().lower()
    ext_cat = str(extracted.get("category", "")).strip().lower()
    results["category_match"] = 1.0 if gt_cat and gt_cat == ext_cat else 0.0

    # 2. Department match
    gt_dept = str(ground_truth.get("department", "")).strip().lower()
    ext_dept = str(extracted.get("department", "")).strip().lower()
    results["department_match"] = 1.0 if gt_dept and gt_dept == ext_dept else 0.0

    # 3. Sender office match (token overlap ignoring common stop words)
    gt_sender = str(ground_truth.get("sender", {}).get("office", "")).strip().lower()
    ext_sender = str(extracted.get("sender", {}).get("office", "")).strip().lower()
    stop_words = {"office", "of", "the", "department", "dept"}
    gt_tokens = {w for w in gt_sender.split() if w not in stop_words}
    ext_tokens = {w for w in ext_sender.split() if w not in stop_words}
    
    if gt_tokens and ext_tokens and (gt_tokens & ext_tokens):
        results["sender_match"] = 1.0
    elif gt_sender and (gt_sender in ext_sender or ext_sender in gt_sender):
        results["sender_match"] = 1.0
    else:
        results["sender_match"] = 0.0

    # 4. Deadlines recall
    gt_deadlines = ground_truth.get("deadlines", [])
    ext_deadlines = extracted.get("deadlines", [])
    if not gt_deadlines and not ext_deadlines:
        results["deadlines_f1"] = 1.0
    elif not gt_deadlines or not ext_deadlines:
        results["deadlines_f1"] = 0.0
    else:
        # Match by due date string substring
        matches = 0
        for gd in gt_deadlines:
            g_date = gd.get("dueDate", "")[:10]
            for ed in ext_deadlines:
                e_date = ed.get("dueDate", "")[:10]
                if g_date and g_date == e_date:
                    matches += 1
                    break
        precision = matches / len(ext_deadlines) if ext_deadlines else 0.0
        recall = matches / len(gt_deadlines) if gt_deadlines else 0.0
        f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0
        results["deadlines_f1"] = round(f1, 2)

    return results
