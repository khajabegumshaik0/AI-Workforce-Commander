import pytest
import numpy as np
from app.analysis.topsis import calculate_topsis

def test_topsis_basic_calculation():
    """Verify standard TOPSIS calculation on deterministic benchmark data."""
    candidates = ["Author A", "Author B", "Author C"]
    criteria = ["Degree", "Betweenness"]
    
    # Author A has high degree, Author B has high betweenness, Author C is balanced
    matrix = [
        [10.0, 1.0],
        [2.0, 10.0],
        [8.0, 8.0]
    ]
    weights = [0.5, 0.5]
    is_benefit = [True, True]
    
    res = calculate_topsis(
        candidates=candidates,
        decision_matrix=matrix,
        criteria_names=criteria,
        weights=weights,
        is_benefit=is_benefit
    )
    
    rankings = res["rankings"]
    assert len(rankings) == 3
    # Check that ranks are 1, 2, 3
    ranks = [r["rank"] for r in rankings]
    assert ranks == [1, 2, 3]
    
    # Author C with balanced high values should rank high
    for r in rankings:
        assert 0.0 <= r["closeness_score"] <= 1.0
        assert r["distance_to_ideal_best"] >= 0.0
        assert r["distance_to_ideal_worst"] >= 0.0

def test_topsis_cost_criterion():
    """Verify that cost criteria invert the ideal best and worst."""
    candidates = ["Author X", "Author Y"]
    criteria = ["CostMetric"]
    matrix = [[1.0], [5.0]]
    weights = [1.0]
    is_benefit = [False]  # Lower is better
    
    res = calculate_topsis(
        candidates=candidates,
        decision_matrix=matrix,
        criteria_names=criteria,
        weights=weights,
        is_benefit=is_benefit
    )
    
    # Author X has lower cost, so should be ranked 1st
    assert res["rankings"][0]["author"] == "Author X"
    assert res["rankings"][0]["rank"] == 1

def test_topsis_invalid_weights():
    """Verify exception on negative or zero weights."""
    candidates = ["Author A", "Author B"]
    matrix = [[1.0, 2.0], [2.0, 3.0]]
    criteria = ["C1", "C2"]
    
    with pytest.raises(ValueError, match="non-negative"):
        calculate_topsis(candidates, matrix, criteria, [-1.0, 0.5], [True, True])
        
    with pytest.raises(ValueError, match="strictly positive"):
        calculate_topsis(candidates, matrix, criteria, [0.0, 0.0], [True, True])

def test_topsis_constant_column():
    """Verify handling when all candidates have the identical metric value."""
    candidates = ["Author A", "Author B"]
    matrix = [[5.0, 1.0], [5.0, 2.0]]
    criteria = ["ConstantCrit", "VarCrit"]
    weights = [0.5, 0.5]
    is_benefit = [True, True]
    
    res = calculate_topsis(candidates, matrix, criteria, weights, is_benefit)
    assert len(res["rankings"]) == 2
