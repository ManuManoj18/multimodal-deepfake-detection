"""
Disagreement-Aware Multimodal Fusion Engine (Core Innovation)

Mathematical Formulation:
1. Multimodal Feature Input: $S = [s_1, s_2, s_3, s_4]$ for Texture, Frequency, Liveness, Landmark.
2. Inter-Modality Variance:
   $$\sigma^2 = \frac{1}{N}\sum_{i=1}^N (s_i - \bar{s})^2$$
3. Pairwise Disagreement Matrix:
   $$\Delta_{ij} = |s_i - s_j|$$
4. Conflict Entropy Metric:
   $$H_{\text{conflict}} = \min(1.0, \sqrt{\sigma^2} \cdot \beta)$$
5. Disagreement Decision Rule:
   If $\sigma^2 > \theta_{\text{conflict}}$ OR $\max(\Delta_{ij}) > \delta_{\text{max}}$,
   Decision $\rightarrow$ DISAGREEMENT_UNCERTAIN
6. Confidence Calibration:
   $$C_{\text{calibrated}} = C_{\text{raw}} \cdot (1 - \lambda \cdot \sqrt{\sigma^2})$$
"""

import time
import numpy as np
from typing import Dict, Any, List, Optional

class DisagreementAwareFusionEngine:
    def __init__(
        self,
        default_conflict_threshold: float = 0.075,
        default_anomaly_threshold: float = 0.55
    ):
        self.default_conflict_threshold = default_conflict_threshold
        self.default_anomaly_threshold = default_anomaly_threshold
        self.default_weights = {
            "texture": 0.25,
            "frequency": 0.30,
            "liveness": 0.25,
            "landmark": 0.20
        }

    def fuse(
        self,
        texture_result: Dict[str, Any],
        frequency_result: Dict[str, Any],
        liveness_result: Dict[str, Any],
        landmark_result: Dict[str, Any],
        custom_weights: Optional[Dict[str, float]] = None,
        conflict_threshold: Optional[float] = None,
        anomaly_threshold: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Executes disagreement-aware fusion over the 4 modality analysis dictionaries.
        """
        start_time = time.time()
        theta_conflict = conflict_threshold if conflict_threshold is not None else self.default_conflict_threshold
        tau_anomaly = anomaly_threshold if anomaly_threshold is not None else self.default_anomaly_threshold
        weights = custom_weights if custom_weights is not None else self.default_weights

        scores = [
            ("texture", texture_result["score"], texture_result["confidence"]),
            ("frequency", frequency_result["score"], frequency_result["confidence"]),
            ("liveness", liveness_result["score"], liveness_result["confidence"]),
            ("landmark", landmark_result["score"], landmark_result["confidence"])
        ]

        score_values = np.array([s[1] for s in scores])
        conf_values = np.array([s[2] for s in scores])

        # 1. Statistical Variance & Conflict
        mean_score = float(np.mean(score_values))
        variance = float(np.var(score_values))
        std_dev = float(np.std(score_values))

        # 2. Pairwise Disagreement Matrix
        pairwise_matrix: List[Dict[str, Any]] = []
        max_pairwise_diff = 0.0

        for i in range(len(scores)):
            for j in range(i + 1, len(scores)):
                diff = abs(scores[i][1] - scores[j][1])
                if diff > max_pairwise_diff:
                    max_pairwise_diff = diff
                pairwise_matrix.append({
                    "modalityA": scores[i][0],
                    "modalityB": scores[j][0],
                    "difference": round(diff, 4),
                    "isConflict": bool(diff > 0.45)
                })

        # 3. Disagreement Severity Level
        conflict_entropy = round(min(1.0, std_dev * 3.2), 4)
        is_disagreement_triggered = bool(variance > theta_conflict or max_pairwise_diff > 0.58)

        if variance > 0.12 or max_pairwise_diff > 0.70:
            disagreement_level = "CRITICAL"
        elif variance > 0.075 or max_pairwise_diff > 0.55:
            disagreement_level = "HIGH"
        elif variance > 0.035 or max_pairwise_diff > 0.35:
            disagreement_level = "MODERATE"
        else:
            disagreement_level = "LOW"

        # 4. Weighted Aggregate Spoof Score
        total_w = sum(weights.get(m[0], 0.25) for m in scores)
        weighted_score = sum(weights.get(m[0], 0.25) * m[1] for m in scores) / max(1e-4, total_w)
        weighted_score = round(float(weighted_score), 4)

        # 5. Calibrated Confidence with Disagreement Penalty
        raw_confidence = round(float(np.mean(conf_values)), 3)
        penalty_factor = round(max(0.35, 1.0 - (std_dev * 1.8)), 3)
        calibrated_confidence = round(float(raw_confidence * penalty_factor), 3)

        # 6. Disagreement-Aware Categorization
        if is_disagreement_triggered:
            decision = "DISAGREEMENT_UNCERTAIN"
            rationale = (
                f"High inter-modality conflict detected (Variance σ² = {variance:.4f} > {theta_conflict}, "
                f"Max Δ = {max_pairwise_diff:.2f}). Individual detection modules strongly contradict each other, "
                "triggering disagreement-aware safe epistemic uncertainty."
            )
        elif weighted_score < tau_anomaly:
            decision = "GENUINE_LIVE"
            rationale = (
                f"All 4 modules agree on low anomaly probability (Weighted Score = {weighted_score:.3f} < {tau_anomaly}, "
                f"Variance σ² = {variance:.4f}). Authentic live subject confirmed."
            )
        else:
            # Differentiate Deepfake Manipulation vs Presentation Attack
            deepfake_cues = (frequency_result["score"] + landmark_result["score"]) / 2.0
            pad_cues = (texture_result["score"] + liveness_result["score"]) / 2.0

            if deepfake_cues > pad_cues:
                decision = "DEEPFAKE_MANIPULATION"
                rationale = (
                    f"Frequency-domain and landmark analysis modules detected neural synthesis artifacts and "
                    f"facial geometric inconsistencies (Anomaly Score = {weighted_score:.3f})."
                )
            else:
                decision = "PRESENTATION_ATTACK"
                rationale = (
                    f"Texture and biological liveness modules detected presentation spoof signatures "
                    f"(specular reflection / synthetic surface texture, Anomaly Score = {weighted_score:.3f})."
                )

        latency_ms = round((time.time() - start_time) * 1000, 2)

        return {
            "decision": decision,
            "rawConfidence": raw_confidence,
            "calibratedConfidence": calibrated_confidence,
            "weightedSpoofScore": weighted_score,
            "disagreementMetrics": {
                "interModalityVariance": round(variance, 5),
                "maxPairwiseDiff": round(max_pairwise_diff, 4),
                "conflictEntropy": conflict_entropy,
                "disagreementLevel": disagreement_level,
                "isDisagreementTriggered": is_disagreement_triggered,
                "penaltyFactor": penalty_factor,
                "pairwiseMatrix": pairwise_matrix
            },
            "weightsUsed": weights,
            "decisionRationale": rationale,
            "timestamp": int(time.time() * 1000),
            "processingTimeMs": max(1, latency_ms)
        }
