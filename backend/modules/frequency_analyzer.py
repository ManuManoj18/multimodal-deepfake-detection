"""
Frequency-Domain Analysis Module (Phase 1 Baseline)
Computes 2D Fast Fourier Transform (FFT) and 2D magnitude spectrum analysis on cropped face regions.
Identifies frequency anomalies, GAN upsampling artifacts (checkerboard patterns), and spectral decay deviations.

Pipeline:
webcam frame
→ detect/crop face
→ convert to grayscale
→ preprocess/normalize (zero-mean, 2D Hanning window)
→ apply 2D FFT
→ calculate magnitude spectrum
→ extract useful frequency-domain statistics (Radial power slope, high/low ratio, azimuthal peaks, entropy, flatness)
→ normalize the result
→ return frequency analysis score

Modular Design:
This statistical frequency detector can be replaced with a trained deep-learning classifier (e.g. Spectral ResNet, DTCWT).
"""

import time
import numpy as np
from typing import Dict, Any, Optional

class FrequencyAnalyzer:
    def __init__(self):
        self.algorithm_name = "2D-FFT Radial Power Spectrum & Azimuthal Integration (Phase 1 Baseline)"
        self.is_phase1_prototype = True

    def analyze(self, image_np: np.ndarray, face_box: Optional[Dict[str, float]] = None) -> Dict[str, Any]:
        """
        Analyze frequency spectrum characteristics of the face region using 2D FFT.
        """
        start_time = time.time()

        # 1. Convert to Grayscale
        if len(image_np.shape) == 3:
            gray = np.dot(image_np[..., :3], [0.299, 0.587, 0.114]).astype(np.float32)
        else:
            gray = image_np.astype(np.float32)

        h, w = gray.shape

        # 2. Crop Face Region
        crop_x = int(w * 0.20)
        crop_y = int(h * 0.15)
        crop_w = int(w * 0.60)
        crop_h = int(h * 0.70)

        if face_box and face_box.get('width', 0) > 0 and face_box.get('height', 0) > 0:
            crop_x = max(0, int(face_box.get('x', 0) * w))
            crop_y = max(0, int(face_box.get('y', 0) * h))
            crop_w = min(w - crop_x, int(face_box.get('width', 0) * w))
            crop_h = min(h - crop_y, int(face_box.get('height', 0) * h))

        face_roi = gray[crop_y:crop_y+crop_h, crop_x:crop_x+crop_w]
        if face_roi.size == 0 or face_roi.shape[0] < 16 or face_roi.shape[1] < 16:
            face_roi = gray

        # Resize to power of two (64x64) for standardized 2D FFT
        N = 64
        # Standard bilinear interpolation
        import scipy.ndimage
        zoom_y = N / float(face_roi.shape[0])
        zoom_x = N / float(face_roi.shape[1])
        face_crop = scipy.ndimage.zoom(face_roi, (zoom_y, zoom_x), order=1)[:N, :N]

        # 3. Preprocess / Normalize: 2D Hanning window & Zero-Mean
        mean_val = np.mean(face_crop)
        hann_1d = np.hanning(N)
        hann_2d = np.outer(hann_1d, hann_1d)
        windowed_crop = (face_crop - mean_val) * hann_2d

        # 4. 2D Fast Fourier Transform & fftshift
        f_transform = np.fft.fft2(windowed_crop)
        f_shift = np.fft.fftshift(f_transform)
        magnitude_spectrum = np.log(1.0 + np.abs(f_shift))

        cx, cy = N // 2, N // 2
        max_r = cx

        # 5. Extract Frequency-Domain Statistics
        y, x = np.ogrid[:N, :N]
        r = np.sqrt((x - cx)**2 + (y - cy)**2)
        norm_r = r / max_r

        low_mask = norm_r < 0.35
        high_mask = norm_r >= 0.35

        total_energy = float(np.sum(magnitude_spectrum))
        safe_total = max(1e-4, total_energy)
        low_energy = float(np.sum(magnitude_spectrum[low_mask]))
        high_energy = float(np.sum(magnitude_spectrum[high_mask]))

        low_freq_ratio = float(low_energy / safe_total)
        high_freq_ratio = float(high_energy / safe_total)
        high_to_low_ratio = float(high_energy / max(1e-4, low_energy))

        # Radial Power Profile & Power Law Slope
        num_radial_bins = 16
        radial_profile = []
        valid_x = []
        valid_y = []
        for b in range(num_radial_bins):
            bin_mask = (norm_r >= (b / num_radial_bins)) & (norm_r < ((b + 1) / num_radial_bins))
            if np.any(bin_mask):
                avg_power = float(np.mean(magnitude_spectrum[bin_mask]))
            else:
                avg_power = 0.001
            radial_profile.append(round(avg_power, 3))
            if 2 <= b <= 13 and avg_power > 0:
                valid_x.append(np.log(b + 1))
                valid_y.append(np.log(avg_power))

        radial_power_slope = 1.95
        if len(valid_x) >= 4:
            # Linear fit ln(P) vs ln(f)
            poly = np.polyfit(valid_x, valid_y, 1)
            radial_power_slope = float(-poly[0])  # Invert so positive indicates decay

        # Azimuthal 4-Quadrant Variance & Checkerboard Peak Anomaly
        q1 = float(np.mean(magnitude_spectrum[:cy, cx:]))
        q2 = float(np.mean(magnitude_spectrum[:cy, :cx]))
        q3 = float(np.mean(magnitude_spectrum[cy:, :cx]))
        q4 = float(np.mean(magnitude_spectrum[cy:, cx:]))
        quad_mean = max(1e-3, (q1 + q2 + q3 + q4) / 4.0)
        quad_var = float(np.var([q1, q2, q3, q4]))
        azimuthal_var = np.sqrt(quad_var) / quad_mean

        # Periodic checkerboard harmonics
        periodic_x = np.abs(np.sin(((x - cx) / cx) * 6.0 * np.pi))
        periodic_y = np.abs(np.sin(((y - cy) / cy) * 6.0 * np.pi))
        checker_mask = (norm_r >= 0.40) & (periodic_x > 0.88) & (periodic_y > 0.88)
        checker_energy = float(np.sum(magnitude_spectrum[checker_mask]))
        checker_ratio = checker_energy / max(1e-3, high_energy)
        azimuthal_peak_anomaly = float(azimuthal_var * 0.5 + checker_ratio * 1.8)

        # Spectral Entropy & Flatness
        p_dist = (magnitude_spectrum / safe_total).flatten()
        p_dist_valid = p_dist[p_dist > 1e-8]
        entropy_val = float(-np.sum(p_dist_valid * np.log2(p_dist_valid)) / np.log2(N * N))

        flatness_geom = np.exp(np.mean(np.log(np.maximum(1e-6, magnitude_spectrum))))
        flatness_arith = max(1e-4, np.mean(magnitude_spectrum))
        spectral_flatness = float(flatness_geom / flatness_arith)

        # 6. Normalize Result
        slope_dev = abs(radial_power_slope - 1.95) / 1.1
        energy_penalty = abs(high_freq_ratio - 0.42) * 2.2
        peak_penalty = max(0.0, (azimuthal_peak_anomaly - 0.12) * 2.8)

        raw_freq_score = (
            0.35 * slope_dev +
            0.30 * energy_penalty +
            0.25 * peak_penalty +
            0.10 * max(0.0, (spectral_flatness - 0.55) * 1.5)
        )
        frequency_score = round(float(max(0.04, min(0.97, raw_freq_score))), 4)
        confidence = round(float(0.80 + 0.14 * abs(frequency_score - 0.5)), 3)
        latency_ms = round((time.time() - start_time) * 1000, 2)

        status = "ANOMALOUS" if frequency_score > 0.65 else ("SUSPICIOUS" if frequency_score > 0.45 else "GENUINE")
        freq_status = "anomalous" if frequency_score > 0.65 else ("suspicious" if frequency_score > 0.45 else "normal")

        spectral_stats = {
            "highToLowRatio": round(high_to_low_ratio, 4),
            "radialPowerSlope": round(radial_power_slope, 3),
            "azimuthalPeakAnomaly": round(azimuthal_peak_anomaly, 4),
            "spectralEntropy": round(entropy_val, 4),
            "spectralFlatness": round(spectral_flatness, 4),
            "radialProfile": radial_profile
        }

        return {
            "modality": "frequency",
            "displayName": "Frequency-Domain & Spectral Analysis",
            "score": frequency_score,
            "rawScore": frequency_score,
            "confidence": confidence,
            "status": status,
            "frequency_score": frequency_score,
            "high_frequency_energy": round(high_freq_ratio, 4),
            "low_frequency_energy": round(low_freq_ratio, 4),
            "spectral_statistics": spectral_stats,
            "frequency_status": freq_status,
            "frequency_features": {
                "frequency_score": frequency_score,
                "high_frequency_energy": round(high_freq_ratio, 4),
                "low_frequency_energy": round(low_freq_ratio, 4),
                "spectral_statistics": spectral_stats,
                "status": freq_status
            },
            "metrics": [
                {
                    "name": "High-Freq Spectral Ratio",
                    "value": round(high_freq_ratio * 100, 1),
                    "unit": "%",
                    "description": "Ratio of high frequency spectral energy vs total."
                },
                {
                    "name": "Radial Power Slope (1/f^α)",
                    "value": round(radial_power_slope, 2),
                    "description": "Adherence to natural 1/f² power decay law (Ideal: 1.8-2.2)."
                },
                {
                    "name": "Azimuthal Peak Anomaly",
                    "value": round(azimuthal_peak_anomaly, 4),
                    "description": "Detects GAN checkerboard upsampling harmonic spikes."
                },
                {
                    "name": "Spectral Flatness Index",
                    "value": round(spectral_flatness, 3),
                    "description": "Wiener entropy ratio of geometric to arithmetic mean."
                }
            ],
            "latencyMs": max(1, latency_ms),
            "isPhase1Prototype": self.is_phase1_prototype,
            "algorithmName": self.algorithm_name,
            "diagnosticNotes": f"Frequency status: {freq_status}. High-Freq: {high_freq_ratio*100:.1f}%, Power Slope: {radial_power_slope:.2f}, Azimuthal Peak: {azimuthal_peak_anomaly:.3f}."
        }

