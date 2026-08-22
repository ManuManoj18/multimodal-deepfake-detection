"""
Proposed Disagreement-Aware Fusion Engine (Python / FastAPI Backend)

Mathematical Disagreement-Aware Fusion:
1. Mean / Reliability-Weighted Evidence
2. Inter-Modality Variance σ² & Spread Δ
3. Pairwise Contradiction Matrix
4. Class Support Counting (REAL vs FAKE vs SPOOF vs UNCERTAIN)
5. Disagreement Penalty Function on Confidence

IMPORTANT:
This is an experimental research prototype and is not claimed to be scientifically validated.
"""

from typing import Dict, Any, List, Optional
import math
import numpy as np

# Configurable Default Hyperparameters
DEFAULT_FUSION_WEIGHTS = {
    "texture": 0.25,
    "frequency": 0.30,
    "liveness": 0.25,
    "landmark": 0.20
}

DEFAULT_MODULE_RELIABILITIES = {
    "texture": 0.85,
    "frequency": 0.92,
    "liveness": 0.88,
    "landmark": 0.82
}

DEFAULT_THRESHOLDS = {
    "conflict_variance_threshold": 0.060,
    "max_pairwise_diff_threshold": 0.48,
    "anomaly_threshold": 0.55,
    "suspicion_threshold": 0.38,
    "authentic_threshold": 0.35,
    "min_confidence_threshold": 0.35,
    "disagreement_penalty_multiplier": 1.85,
    "single_modality_contradiction_threshold": 0.72
}


class DisagreementAwareFusion:
    """
    Experimental proposed fusion algorithm that explicitly handles sensor contradictions.
    """

    def __init__(self, weights: Optional[Dict[str, float]] = None, thresholds: Optional[Dict[str, float]] = None):
        self.weights = weights or DEFAULT_FUSION_WEIGHTS
        self.thresholds = thresholds or DEFAULT_THRESHOLDS
        self.reliabilities = DEFAULT_MODULE_RELIABILITIES

    def fuse(
        self,
        texture: Dict[str, Any],
        frequency: Dict[str, Any],
        liveness: Dict[str, Any],
        landmark: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes the proposed mathematical disagreement-aware fusion algorithm.
        """
        modules = [
            {
                "key": "texture",
                "name": "Texture Analysis",
                "score": float(np.clip(texture.get("score", texture.get("texture_score", 0.0)), 0.0, 1.0)),
                "confidence": float(texture.get("confidence", self.reliabilities["texture"])),
                "weight": float(self.weights.get("texture", 0.25)),
                "reliability": self.reliabilities["texture"]
            },
            {
                "key": "frequency",
                "name": "Frequency Analysis",
                "score": float(np.clip(frequency.get("score", frequency.get("frequency_score", 0.0)), 0.0, 1.0)),
                "confidence": float(frequency.get("confidence", self.reliabilities["frequency"])),
                "weight": float(self.weights.get("frequency", 0.30)),
                "reliability": self.reliabilities["frequency"]
            },
            {
                "key": "liveness",
                "name": "Biological Liveness",
                "score": float(np.clip(liveness.get("score", 1.0 - liveness.get("liveness_score", 0.8)), 0.0, 1.0)),
                "confidence": float(liveness.get("confidence", self.reliabilities["liveness"])),
                "weight": float(self.weights.get("liveness", 0.25)),
                "reliability": self.reliabilities["liveness"]
            },
            {
                "key": "landmark",
                "name": "Facial Landmarks",
                "score": float(np.clip(landmark.get("score", 0.0), 0.0, 1.0)),
                "confidence": float(landmark.get("confidence", self.reliabilities["landmark"])),
                "weight": float(self.weights.get("landmark", 0.20)),
                "reliability": self.reliabilities["landmark"]
            }
        ]

        scores = [m["score"] for m in modules]
        mean_score = float(np.mean(scores))
        variance = float(np.var(scores))
        std_dev = float(np.std(scores))
        spread = float(np.max(scores) - np.min(scores))

        # Pairwise Differences
        max_pairwise_diff = 0.0
        conflict_pairs = []
        for i in range(len(modules)):
            for j in range(i + 1, len(modules)):
                diff = abs(modules[i]["score"] - modules[j]["score"])
                if diff > max_pairwise_diff:
                    max_pairwise_diff = diff
                if diff > self.thresholds["max_pairwise_diff_threshold"]:
                    conflict_pairs.append({
                        "modA": modules[i]["name"],
                        "modB": modules[j]["name"],
                        "diff": round(diff, 3)
                    })

        # Effective Weighting: weight * confidence * reliability
        effective_weights = [m["weight"] * m["confidence"] * m["reliability"] for m in modules]
        total_eff_weight = sum(effective_weights) or 1.0
        final_score = float(sum(m["score"] * w for m, w in zip(modules, effective_weights)) / total_eff_weight)

        # Class Support Counting
        class_support_counts = {"REAL": 0, "FAKE": 0, "SPOOF": 0, "UNCERTAIN": 0}
        module_contributions = {}

        for m, eff_w in zip(modules, effective_weights):
            if m["score"] < self.thresholds["authentic_threshold"]:
                supp_class = "REAL"
                class_support_counts["REAL"] += 1
                status = "GENUINE"
            elif m["score"] >= self.thresholds["anomaly_threshold"]:
                status = "ANOMALOUS"
                if m["key"] in ["frequency", "landmark"]:
                    supp_class = "FAKE"
                    class_support_counts["FAKE"] += 1
                elif m["key"] == "liveness":
                    supp_class = "SPOOF"
                    class_support_counts["SPOOF"] += 1
                else:
                    supp_class = "FAKE" if m["score"] > 0.70 else "SPOOF"
                    class_support_counts[supp_class] += 1
            else:
                supp_class = "UNCERTAIN"
                status = "SUSPICIOUS"
                class_support_counts["UNCERTAIN"] += 1

            norm_weight = eff_w / total_eff_weight
            module_contributions[m["key"]] = {
                "modality": m["key"],
                "displayName": m["name"],
                "score": round(m["score"], 3),
                "weight": round(m["weight"], 2),
                "reliability": round(m["confidence"], 2),
                "status": status,
                "supported_class": supp_class,
                "contribution": round(m["score"] * norm_weight, 4),
                "disagreement_with_mean": round(abs(m["score"] - mean_score), 3)
            }

        # Overall Disagreement & Agreement
        disagreement_score = float(np.clip(max(std_dev * 2.8, spread * 0.92, (max_pairwise_diff / 0.75) * 0.85), 0.0, 1.0))
        agreement_score = float(round(1.0 - disagreement_score, 4))

        # Confidence Calibration & Penalty
        raw_conf = float(sum(m["confidence"] * m["weight"] for m in modules) / sum(m["weight"] for m in modules))
        penalty = float(min(0.68, std_dev * self.thresholds["disagreement_penalty_multiplier"]))
        calibrated_conf = float(max(0.05, raw_conf * (1.0 - penalty)))

        # Contradiction Logic
        strong_contr = any(m["score"] >= self.thresholds["single_modality_contradiction_threshold"] and m["confidence"] >= 0.80 for m in modules)
        is_contr = strong_contr and class_support_counts["REAL"] >= 2 and (class_support_counts["FAKE"] + class_support_counts["SPOOF"]) <= 2

        explanation = []
        explanation.append(f"Class Support: {class_support_counts['REAL']} REAL, {class_support_counts['FAKE']} FAKE, {class_support_counts['SPOOF']} SPOOF, {class_support_counts['UNCERTAIN']} UNCERTAIN.")
        explanation.append(f"Evidence: Weighted Score = {final_score:.3f}, Variance σ² = {variance:.4f} (Spread Δ = {spread:.3f}).")

        if penalty > 0.05:
            explanation.append(f"Confidence Penalty: Applied {penalty * 100:.1f}% disagreement attenuation ({raw_conf:.2f} -> {calibrated_conf:.2f}).")

        # Determine Final Class
        if calibrated_conf < self.thresholds["min_confidence_threshold"]:
            final_class = "INSUFFICIENT_DATA"
            explanation.append("Decision: INSUFFICIENT_DATA due to severe inter-modality uncertainty.")
        elif is_contr:
            final_class = "SUSPICIOUS"
            explanation.append("Contradiction Flag: Majority supports REAL, but a specific module strongly indicates anomaly. Flagged as SUSPICIOUS.")
        elif variance > self.thresholds["conflict_variance_threshold"] or max_pairwise_diff > self.thresholds["max_pairwise_diff_threshold"]:
            final_class = "SUSPICIOUS"
            explanation.append(f"Disagreement Flag: High inter-modality conflict (Variance σ² = {variance:.4f}). Flagged as SUSPICIOUS.")
        elif final_score < self.thresholds["authentic_threshold"] and agreement_score >= 0.55:
            final_class = "LIVE / AUTHENTIC"
            explanation.append("Decision: LIVE / AUTHENTIC. All modules demonstrate concordant low anomaly evidence.")
        elif final_score >= self.thresholds["anomaly_threshold"]:
            if class_support_counts["FAKE"] >= class_support_counts["SPOOF"]:
                final_class = "DEEPFAKE / MANIPULATED"
                explanation.append("Decision: DEEPFAKE / MANIPULATED. Consistent neural manipulation artifacts detected.")
            else:
                final_class = "PRESENTATION_ATTACK / SPOOF"
                explanation.append("Decision: PRESENTATION_ATTACK / SPOOF. Consistent presentation attack artifacts detected.")
        else:
            final_class = "SUSPICIOUS"
            explanation.append(f"Decision: SUSPICIOUS. Intermediate composite anomaly score ({final_score:.3f}).")

        return {
            "final_class": final_class,
            "final_score": round(final_score, 4),
            "confidence": round(calibrated_conf, 4),
            "agreement_score": agreement_score,
            "disagreement_score": round(disagreement_score, 4),
            "spread": round(spread, 4),
            "variance": round(variance, 5),
            "class_support_counts": class_support_counts,
            "module_contributions": module_contributions,
            "explanation": explanation,
            "is_experimental_prototype": True,
            "algorithm_label": "Disagreement-Aware Evidence & Contradiction Fusion"
        }
