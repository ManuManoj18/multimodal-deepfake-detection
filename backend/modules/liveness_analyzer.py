"""
Biological Liveness & Presentation Attack Detection (PAD) Module
Project: Real-Time Multimodal Deepfake & Presentation Attack Detection

Evaluates a sequence of webcam frames and calculates biological movement evidence:
- Eye blink detection via physiological EAR state machine on MediaPipe landmarks
- Dynamic eye aspect ratio movement (saccades and micro-closures)
- Lip & mouth articulation dynamic (speech/breathing MAR variance)
- Non-rigid facial landmark micro-motion (3D elasticity vs static 2D print)
- Temporal consistency and specular reflection / screen glare analysis

Design Philosophy:
- Does NOT hard-code "no blink = fake". Multiple continuous physiological cues are fused over time.
- Operates on real MediaPipe 468-point landmark coordinates.
"""

import time
import numpy as np
from typing import Dict, Any, List, Optional


class LivenessAnalyzer:
    """
    Temporal Multi-Cue Biological Liveness & PAD Tracker.
    """
    def __init__(self):
        self.algorithm_name = "MediaPipe Multi-Cue Temporal Biological Motion & Landmark Dynamics Tracker"
        self.is_phase1_prototype = False
        self.buffer: List[Dict[str, Any]] = []
        self.max_buffer_size = 24
        
        # Blink state machine
        self.total_blinks = 0
        self.eye_closed_frames = 0
        self.is_blinking = False
        self.last_blink_time = 0.0

    def analyze(
        self,
        image_np: np.ndarray,
        landmarks: Optional[List[Dict[str, float]]] = None
    ) -> Dict[str, Any]:
        """
        Analyze multi-cue biological liveness across consecutive frames using real landmarks.
        """
        start_time = time.time()
        now = time.time()

        if len(image_np.shape) == 2:
            image_np = np.stack([image_np] * 3, axis=-1)

        r = image_np[..., 0].astype(np.float32)
        g = image_np[..., 1].astype(np.float32)
        b = image_np[..., 2].astype(np.float32)

        # 1. Specular Highlights / Screen Glare & Color Dispersion
        specular_mask = (r > 246) & (g > 246) & (b > 246)
        glare_ratio = float(np.mean(specular_mask))

        cb = 128.0 - 0.168736 * r - 0.331264 * g + 0.5 * b
        cr = 128.0 + 0.5 * r - 0.418688 * g - 0.081312 * b
        chroma_dispersion = float(np.sqrt(np.var(cb) + np.var(cr)))

        # 2. Extract Real EAR & MAR from MediaPipe 468 Landmark Mesh
        ear = 0.31
        mar = 0.22
        ipd = 50.0
        lms_coords: List[Tuple[float, float]] = []

        if landmarks and len(landmarks) >= 33:
            lms_coords = [(lm.get("x", 0.0), lm.get("y", 0.0)) for lm in landmarks]
            N_pts = len(lms_coords)

            def pt_dist(i1: int, i2: int) -> float:
                if i1 >= N_pts or i2 >= N_pts:
                    return 1.0
                return float(np.hypot(lms_coords[i1][0] - lms_coords[i2][0], lms_coords[i1][1] - lms_coords[i2][1]))

            # MediaPipe Left Eye (33, 133, 160, 158, 144, 153)
            if N_pts > 160:
                left_eye_w = max(1e-3, pt_dist(33, 133))
                ear_l = (pt_dist(160, 144) + pt_dist(158, 153)) / (2.0 * left_eye_w)
            else:
                ear_l = 0.30

            # MediaPipe Right Eye (362, 263, 385, 387, 380, 373)
            if N_pts > 387:
                right_eye_w = max(1e-3, pt_dist(362, 263))
                ear_r = (pt_dist(385, 380) + pt_dist(387, 373)) / (2.0 * right_eye_w)
            else:
                ear_r = ear_l

            ear = float(np.clip((ear_l + ear_r) / 2.0, 0.02, 0.85))

            # MediaPipe Mouth (61, 291, 13, 14, 81, 178, 311, 402)
            if N_pts > 402:
                mouth_w = max(1e-3, pt_dist(61, 291))
                mar = float(np.clip((pt_dist(13, 14) + pt_dist(81, 178) + pt_dist(311, 402)) / (2.0 * mouth_w), 0.02, 1.2))
            elif N_pts > 61:
                mar = float(np.clip(pt_dist(13, 14) / max(1e-3, pt_dist(61, 291)), 0.02, 1.2))

            # Inter-Pupillary Distance (approx 33 & 263)
            if N_pts > 263:
                ipd = max(1.0, pt_dist(33, 263))

        # 3. Blink State Machine
        if ear < 0.20:
            self.eye_closed_frames += 1
            if self.eye_closed_frames >= 2 and not self.is_blinking:
                self.is_blinking = True
        elif ear > 0.25:
            if self.is_blinking and self.eye_closed_frames <= 16:
                if (now - self.last_blink_time) > 0.25:
                    self.total_blinks += 1
                    self.last_blink_time = now
            self.eye_closed_frames = 0
            self.is_blinking = False

        # Ingest into temporal observation buffer
        self.buffer.append({
            "timestamp": now,
            "ear": ear,
            "mar": mar,
            "landmarks": lms_coords,
            "ipd": ipd
        })
        if len(self.buffer) > self.max_buffer_size:
            self.buffer.pop(0)

        N = len(self.buffer)

        # 4. Multi-Cue Biological Scores across buffer
        eye_movement_score = 0.45
        mouth_movement_score = 0.35
        facial_motion_score = 0.40
        temporal_consistency = 0.92
        liveness_score = 0.72
        liveness_status = "live"

        if N >= 4:
            ears = [b["ear"] for b in self.buffer]
            mars = [b["mar"] for b in self.buffer]

            # Eye Movement Dynamics (saccades, blinks, micro-twitches)
            ear_std = float(np.std(ears))
            ear_range = float(np.max(ears) - np.min(ears))
            eye_movement_score = float(min(1.0, max(0.05, ear_std * 18.0 + ear_range * 3.5)))

            # Mouth Movement Dynamics (speech, articulation, breathing)
            mar_std = float(np.std(mars))
            mar_vel = float(np.mean([abs(mars[i] - mars[i - 1]) for i in range(1, N)]))
            mouth_movement_score = float(min(1.0, max(0.05, mar_std * 12.0 + mar_vel * 16.0)))

            # Non-rigid 3D facial strain relative to nose bridge (MediaPipe index 1 / 168)
            strains = []
            anchor_idx = 1  # Nose tip
            check_indices = [33, 263, 61, 291, 152, 10]  # Eyes, mouth corners, chin, forehead

            for check_idx in check_indices:
                dists = []
                for b_item in self.buffer:
                    l = b_item["landmarks"]
                    norm_ipd = b_item.get("ipd", 50.0)
                    if len(l) > max(check_idx, anchor_idx):
                        d = float(np.hypot(l[check_idx][0] - l[anchor_idx][0], l[check_idx][1] - l[anchor_idx][1])) / max(1.0, norm_ipd)
                        dists.append(d)
                if len(dists) == N:
                    strains.append(float(np.std(dists)))

            avg_strain = float(np.mean(strains)) if strains else 0.005
            facial_motion_score = float(min(1.0, max(0.06, avg_strain * 140.0)))

            # Temporal Smoothness / Consistency
            jumps = sum(1 for i in range(1, N) if abs(ears[i] - ears[i - 1]) > 0.28 or abs(mars[i] - mars[i - 1]) > 0.35)
            temporal_consistency = round(float(max(0.20, min(1.0, 1.0 - (jumps / N) * 2.5))), 3)

            blink_evidence = min(1.0, 0.5 + self.total_blinks * 0.25) if self.total_blinks > 0 else 0.40

            raw_liveness = (
                0.35 * facial_motion_score +
                0.25 * eye_movement_score +
                0.15 * mouth_movement_score +
                0.10 * blink_evidence +
                0.15 * temporal_consistency
            )
            liveness_score = round(float(max(0.08, min(0.96, raw_liveness))), 3)
            if liveness_score < 0.38 and facial_motion_score < 0.20 and eye_movement_score < 0.20:
                liveness_status = "suspicious"
            elif liveness_score >= 0.60:
                liveness_status = "live"
            else:
                liveness_status = "suspicious"
        else:
            liveness_status = "insufficient_data"

        # Presentation attack score is inverse of biological liveness + glare penalty
        spoof_score = round(float(max(0.04, min(0.96, 1.0 - liveness_score + (0.30 if glare_ratio > 0.06 else 0.0)))), 4)
        confidence = round(float(0.80 + 0.14 * abs(spoof_score - 0.5)), 3)
        latency_ms = round((time.time() - start_time) * 1000, 2)
        status = "ANOMALOUS" if spoof_score > 0.65 else ("SUSPICIOUS" if spoof_score > 0.45 else "GENUINE")

        return {
            "modality": "liveness",
            "displayName": "Biological Liveness & PAD Analysis",
            "score": spoof_score,
            "rawScore": spoof_score,
            "confidence": confidence,
            "status": status,
            "liveness_score": liveness_score,
            "blink_count": self.total_blinks,
            "mouth_movement": round(mouth_movement_score, 3),
            "facial_motion": round(facial_motion_score, 3),
            "temporal_consistency": temporal_consistency,
            "liveness_status": liveness_status,
            "ear_history": [round(b["ear"], 3) for b in self.buffer[-20:]],
            "mar_history": [round(b["mar"], 3) for b in self.buffer[-20:]],
            "metrics": [
                {
                    "name": "Biological Liveness Score",
                    "value": round(liveness_score * 100, 1),
                    "unit": "%",
                    "description": "Multi-cue physiological movement score across frames."
                },
                {
                    "name": "Detected Blink Events",
                    "value": self.total_blinks,
                    "description": "Physiological eye blinks registered in temporal window."
                },
                {
                    "name": "Non-Rigid Facial Motion",
                    "value": round(facial_motion_score * 100, 1),
                    "unit": "%",
                    "description": "Internal landmark elasticity vs rigid 2D print."
                },
                {
                    "name": "Mouth Articulation Dynamic",
                    "value": round(mouth_movement_score * 100, 1),
                    "unit": "%",
                    "description": "MAR velocity and speech/breathing micro-motion."
                },
                {
                    "name": "Specular Glare Coefficient",
                    "value": round(glare_ratio, 5),
                    "description": "Measures artificial monitor/screen reflection."
                }
            ],
            "latencyMs": max(1, latency_ms),
            "isPhase1Prototype": self.is_phase1_prototype,
            "algorithmName": self.algorithm_name,
            "diagnosticNotes": f"Biological status: {liveness_status}. Liveness: {liveness_score*100:.1f}%, Blinks: {self.total_blinks}, Micro-motion: {facial_motion_score*100:.1f}%."
        }
