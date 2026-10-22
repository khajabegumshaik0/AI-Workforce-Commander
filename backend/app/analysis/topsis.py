import math
from typing import Any, Dict, List, Tuple
import numpy as np

def calculate_topsis(
    candidates: List[str],
    decision_matrix: List[List[float]],
    criteria_names: List[str],
    weights: List[float],
    is_benefit: List[bool]
) -> Dict[str, Any]:
    """
    Implements the Technique for Order of Preference by Similarity to Ideal Solution (TOPSIS).

    Parameters:
      candidates: List of author/alternative names (length m)
      decision_matrix: m x n matrix of raw performance values
      criteria_names: List of criterion names (length n)
      weights: User-specified criterion importance weights (length n, non-negative, sum > 0)
      is_benefit: Boolean flag per criterion (True for benefit, False for cost)

    Returns:
      Comprehensive TOPSIS result dictionary containing:
      - Final rankings with closeness scores
      - Ideal positive (A+) and negative (A-) benchmarks
      - Vector-normalized decision matrix
      - Weighted normalized matrix
      - Euclidean distances (S+, S-)
    """
    m = len(candidates)
    n = len(criteria_names)

    if m == 0 or n == 0:
        return {
            "rankings": [],
            "ideal_best": {},
            "ideal_worst": {},
            "normalized_matrix": [],
            "weighted_matrix": [],
            "criteria": criteria_names
        }

    # Validate weights
    w_arr = np.array(weights, dtype=float)
    if np.any(w_arr < 0):
        raise ValueError("All criteria weights must be non-negative.")
    total_w = np.sum(w_arr)
    if total_w <= 0:
        raise ValueError("Sum of criteria weights must be strictly positive.")
    # Normalize weights so sum equals 1.0
    norm_weights = w_arr / total_w

    X = np.array(decision_matrix, dtype=float)

    # 1. Vector Normalization: r_ij = x_ij / sqrt(sum_k(x_kj^2))
    norm_denominators = np.sqrt(np.sum(X ** 2, axis=0))
    R = np.zeros_like(X)
    for j in range(n):
        if norm_denominators[j] > 1e-12:
            R[:, j] = X[:, j] / norm_denominators[j]
        else:
            R[:, j] = 0.0

    # 2. Weighted Normalized Decision Matrix: v_ij = w_j * r_ij
    V = R * norm_weights

    # 3. Determine Ideal Best (A+) and Ideal Worst (A-)
    ideal_best = np.zeros(n)
    ideal_worst = np.zeros(n)

    for j in range(n):
        if is_benefit[j]:
            ideal_best[j] = np.max(V[:, j])
            ideal_worst[j] = np.min(V[:, j])
        else:
            ideal_best[j] = np.min(V[:, j])
            ideal_worst[j] = np.max(V[:, j])

    # 4. Calculate Euclidean Separation Distances (S_i+, S_i-)
    S_plus = np.sqrt(np.sum((V - ideal_best) ** 2, axis=1))
    S_minus = np.sqrt(np.sum((V - ideal_worst) ** 2, axis=1))

    # 5. Calculate Relative Closeness to Ideal Solution: C_i = S_i- / (S_i+ + S_i-)
    denominator = S_plus + S_minus
    closeness = np.zeros(m)
    for i in range(m):
        if denominator[i] > 1e-12:
            closeness[i] = S_minus[i] / denominator[i]
        else:
            closeness[i] = 0.5 if (S_plus[i] == 0 and S_minus[i] == 0) else 0.0

    # 6. Rank candidates (1 = best)
    # Sort indices by closeness descending
    sorted_indices = np.argsort(-closeness)

    rankings = []
    for rank_pos, idx in enumerate(sorted_indices, start=1):
        raw_dict = {criteria_names[j]: round(float(X[idx, j]), 6) for j in range(n)}
        norm_dict = {criteria_names[j]: round(float(R[idx, j]), 6) for j in range(n)}
        weighted_dict = {criteria_names[j]: round(float(V[idx, j]), 6) for j in range(n)}

        rankings.append({
            "rank": rank_pos,
            "author": candidates[idx],
            "closeness_score": round(float(closeness[idx]), 6),
            "distance_to_ideal_best": round(float(S_plus[idx]), 6),
            "distance_to_ideal_worst": round(float(S_minus[idx]), 6),
            "raw_values": raw_dict,
            "normalized_values": norm_dict,
            "weighted_values": weighted_dict
        })

    ideal_best_dict = {criteria_names[j]: round(float(ideal_best[j]), 6) for j in range(n)}
    ideal_worst_dict = {criteria_names[j]: round(float(ideal_worst[j]), 6) for j in range(n)}

    return {
        "rankings": rankings,
        "ideal_best": ideal_best_dict,
        "ideal_worst": ideal_worst_dict,
        "criteria": criteria_names,
        "weights": [round(float(w), 4) for w in norm_weights],
        "is_benefit": is_benefit
    }
