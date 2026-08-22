# Real-Time Multimodal Deepfake and Presentation Attack Detection Using Disagreement-Aware Fusion

[![Academic Research](https://img.shields.io/badge/Research-Academic%20Final%20Year%20Project-blue.svg)](#)
[![Phase](https://img.shields.io/badge/Phase-1%20Baseline%20Architecture-emerald.svg)](#)
[![Fusion](https://img.shields.io/badge/Fusion-Disagreement--Aware%20v1.0-purple.svg)](#)
[![Tests](https://img.shields.io/badge/Unit%20Tests-22%2F22%20Passing-brightgreen.svg)](#)

An academic research platform and real-time computational pipeline for detecting synthetic neural deepfakes (FaceSwap, DeepFaceLab, Diffusion) and presentation spoof attacks (2D printouts, digital screen replays) by coupling four orthogonal detection modalities with a **Disagreement-Aware Evidence & Contradiction Fusion Engine**.

---

## 📐 1. End-to-End Pipeline Architecture

The system executes a sequential, deterministic computer-vision and signal-processing pipeline from live camera acquisition to explainable forensic decisions:

```
┌────────────────────────────────────────────────────────────────────────┐
│                              WEBCAM FEED                               │
│                (Optical Capture or Virtual Benchmarks)                 │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (RGB Frames @ 640x480)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                            FACE DETECTION                              │
│              (Bounding Box & 68-Point Anthropometric ROI)              │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
           ┌────────────────────────┼────────────────────────┐
           ▼                        ▼                        ▼
┌──────────────────────┐ ┌──────────────────────┐ ┌──────────────────────┐
│   TEXTURE ANALYSIS   │ │  FREQUENCY ANALYSIS  │ │ BIOLOGICAL LIVENESS  │
│  (LBP, GLCM, Spec.)  │ │ (2D FFT, Azimuthal)  │ │ (EAR, Micro-Motion)  │
└──────────┬───────────┘ └──────────┬───────────┘ └──────────┬───────────┘
           │                        │                        │
           │           ┌────────────┴───────────┐            │
           │           │    FACIAL LANDMARKS    │            │
           │           │  (Symmetry & Warping)  │            │
           │           └────────────┬───────────┘            │
           │                        │                        │
           └────────────────────────┼────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       DISAGREEMENT-AWARE FUSION                        │
│         (Variance σ², Spread Δ, Reliability Weights, Contradiction)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                             FINAL DECISION                             │
│       (LIVE/AUTHENTIC | DEEPFAKE | PRESENTATION_ATTACK | SUSPICIOUS)   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                           VISUAL EXPLANATION                           │
│          (Step-by-Step Natural Forensic Audit Trail & Telemetry)       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🔬 2. Forensic Modality Algorithms

### 2.1 Texture & Micro-Surface Analysis
- **Local Binary Patterns (LBP):** Computes invariant local texture histograms $LBP_{P,R}(x,y) = \sum_{p=0}^{P-1} s(g_p - g_c) 2^p$.
- **Micro-Surface Gradient Variance:** Uses Laplacian $\nabla^2 I$ to measure high-frequency skin pore detail vs over-smoothed GAN skin.
- **Specular Highlight Inconsistency:** Flags 2D paper sheen and digital monitor pixel grids.

### 2.2 Frequency-Domain Spectral Analysis
- **2D Fast Fourier Transform (FFT):**
  $$\mathcal{F}(u,v) = \sum_{x=0}^{M-1} \sum_{y=0}^{N-1} I(x,y) \cdot e^{-j 2\pi (\frac{ux}{M} + \frac{vy}{N})}$$
- **2D Hanning Window & DC Shift:** Eliminates rectangular edge spectral leakage and shifts $(0,0)$ to the center.
- **Azimuthal Radial Profile Integration:** Measures high-to-low spectral decay. GAN/Diffusion upsampling layers exhibit distinct checkerboard spectral peaks.

### 2.3 Biological Liveness & Presentation Attack Detection (PAD)
- **Eye Aspect Ratio (EAR) State Machine:**
  $$EAR = \frac{\|\mathbf{p}_{37} - \mathbf{p}_{41}\| + \|\mathbf{p}_{38} - \mathbf{p}_{40}\|}{2 \cdot \|\mathbf{p}_{36} - \mathbf{p}_{39}\|}$$
- **Non-Rigid Facial Strain ($\varepsilon_{\text{motion}}$):** Measures internal elasticity across anchor landmarks to differentiate 3D muscular deformation from rigid paper translation.
- **Temporal Stability:** Tracks inter-frame motion continuity across a rolling 24-frame window.

### 2.4 Facial Landmark Geometry & Symmetry
- **Bilateral Sagittal Symmetry:** Anthropometric alignment across 68 anatomical points around the sagittal midline.
- **Inter-Pupillary Distance (IPD) Normalization:** Scales landmark coordinates invariant to camera distance.
- **Boundary Warp Discontinuity:** Detects edge boundary artifacts where synthetic face masks blend onto target donor skin.

---

## ⚖️ 3. Disagreement-Aware Fusion Engine

### The Core Problem
Standard fusion methods (majority voting or naive weighted averages) produce **false certainty** when single detectors contradict the majority. For example:
- Texture = REAL ($0.10$), Liveness = REAL ($0.12$), Landmarks = REAL ($0.14$)
- Frequency = FAKE ($0.95$, confidence $0.95$)
A naive weighted average would yield a low anomaly score and falsely declare a confident "REAL", ignoring the high-confidence frequency anomaly.

### Mathematical Formulation
1. **Weighted Evidence:**
   $$\bar{S} = \frac{\sum_{i=1}^M w_i \cdot c_i \cdot r_i \cdot s_i}{\sum_{i=1}^M w_i \cdot c_i \cdot r_i}$$
2. **Inter-Modality Variance ($\sigma^2$) & Spread ($\Delta$):**
   $$\sigma^2 = \frac{1}{M} \sum_{i=1}^M (s_i - \mu)^2, \quad \Delta = \max(s_i) - \min(s_i)$$
3. **Pairwise Disagreement Matrix:**
   $$D_{ij} = |s_i - s_j|, \quad \forall i < j$$
4. **Disagreement Attenuation Penalty:**
   $$\text{Penalty} = \min(0.68, \sqrt{\sigma^2} \cdot \alpha), \quad C_{\text{calibrated}} = C_{\text{raw}} \cdot (1 - \text{Penalty})$$
5. **Contradiction Flagging:**
   If $\exists s_k \ge \theta_{\text{single}}$ with $c_k \ge 0.80$ while majority indicates REAL, the system automatically classifies the sample as **`SUSPICIOUS`** with an explanatory warning.

---

## ⚠️ 4. Limitations & Real-World Considerations

1. **Illumination Variations:** Poor ambient lighting or extreme backlighting attenuates texture contrast and lowers landmark detection confidence.
2. **Webcam Compression Artifacts:** Low-quality optical sensors or heavy video encoding (e.g. H.264 high quantization) can introduce spectral compression noise.
3. **Motion Blur:** Rapid head rotation temporarily inflates landmark jitter scores; the temporal buffer stabilizes this over 24 frames.
4. **Heuristic Baseline Scope:** Phase 1 algorithms provide explainable signal-processing baselines without requiring deep neural model checkpoints.

---

## 🚀 5. Installation & Running Instructions

### 5.1 Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)
- Modern web browser with WebRTC webcam support

### 5.2 Quickstart
```bash
# 1. Install dependencies
npm install

# 2. Run unit tests
npm test

# 3. Start development server (Port 3000)
npm run dev
```

Open your browser at `http://localhost:3000`.

---

## 🧪 6. Unit Testing Suite

The project includes an academic unit test suite verifying:
- Fusion consensus on genuine live samples
- Deepfake and presentation attack detection
- Single-modality contradiction handling (majority REAL + frequency FAKE)
- Disagreement confidence attenuation
- Eye Aspect Ratio (EAR) mathematical formulas
- Bilateral symmetry calculations
- Modular natural explanation generation

```bash
npm test
```

---

## 📊 7. Model Training & Dataset Requirements

When upgrading from Phase 1 signal-processing heuristics to deep neural network backbones in Phase 2:

### 7.1 Datasets
- **FaceForensics++ (FF++):** 1,000 raw video sequences manipulated with DeepFakes, Face2Face, FaceSwap, and NeuralTextures.
- **Celeb-DF (v2):** 5,639 high-quality deepfake video sequences with realistic synthesis boundaries.
- **CASIA-SURF / SiW (Spoof in Wild):** Multi-modal datasets for print and screen replay presentation attack detection.
- **WildDeepfake:** Real-world in-the-wild deepfakes from internet social platforms.

### 7.2 Training Loss Functions
- **Binary Cross-Entropy with Label Smoothing:**
  $$\mathcal{L}_{\text{BCE}} = -y \log(\hat{y}) - (1 - y) \log(1 - \hat{y})$$
- **Evidential Deep Learning (EDL) Loss:**
  $$\mathcal{L}_{\text{EDL}} = \sum_{k=1}^K (y_k - p_k)^2 + \frac{p_k(1-p_k)}{S+1} + \lambda_{\text{KL}} \text{KL}(D(p|\alpha) || D(p|\mathbf{1}))$$
- **Focal Loss:** $\mathcal{L}_{\text{Focal}} = -\alpha_t (1 - p_t)^\gamma \log(p_t)$ to combat class imbalance.

### 7.3 Evaluation Methodology & Metrics
- **ACER (Average Classification Error Rate):** $\text{ACER} = \frac{\text{APCER} + \text{BPCER}}{2}$
- **APCER (Attack Presentation Classification Error Rate):** False acceptance rate of deepfakes/spoofs.
- **BPCER (Bona Fide Presentation Classification Error Rate):** False rejection rate of genuine live users.
- **EER (Equal Error Rate):** Threshold operating point where $\text{APCER} = \text{BPCER}$.
- **AUC-ROC:** Area Under the Receiver Operating Characteristic Curve.
- **Brier Score:** Evaluates probability calibration and epistemic uncertainty quality.

---

## 🔄 8. Replacing Prototype Modules with Trained Deep Learning Models

To replace any heuristic module with a trained PyTorch / ONNX / TensorFlow checkpoint:

### Step 1: Export Trained Model to ONNX or FastAPI Service
For example, for a trained EfficientNet-B4 Texture Classifier:
```python
# Export PyTorch checkpoint to ONNX
torch.onnx.export(
    model, 
    dummy_input, 
    "texture_efficientnet_b4.onnx",
    input_names=["input_tensor"],
    output_names=["anomaly_score", "feature_embedding"]
)
```

### Step 2: Route via Backend REST API (`/backend/modules/`)
In `backend/modules/texture_analyzer.py`:
```python
import onnxruntime as ort
session = ort.InferenceSession("models/texture_efficientnet_b4.onnx")

def analyze_texture(face_crop_rgb):
    tensor = preprocess(face_crop_rgb)
    score, embedding = session.run(None, {"input_tensor": tensor})
    return {
        "score": float(score[0]),
        "confidence": 0.96,
        "status": "ANOMALOUS" if score > 0.55 else "GENUINE"
    }
```

### Step 3: Switch Backend in UI Settings
In the dashboard UI, click **Settings** $\rightarrow$ select **Python FastAPI (CV/ML)** or configure custom endpoint URLs.

---

## 🚀 10. Running the Streamlit Python Application

In accordance with the project synopsis and literature survey [1] (Rajesh et al., IEEE 2026), the system includes a complete standalone **Python Streamlit Application** (`streamlit_app.py`):

### Quick Launch
```bash
# 1. Install dependencies
pip install -r backend/requirements.txt

# 2. Run the Streamlit Dashboard
streamlit run streamlit_app.py
```

The Streamlit interface opens at `http://localhost:8501`, featuring:
- Live camera capture (`st.camera_input`) & file uploader
- 4-Modality parallel execution (Texture LBP, 2D-FFT Spectrum, Biological Liveness, 468-point Mesh Symmetry)
- Disagreement-aware conflict variance ($\sigma^2$) & calibrated confidence tuning
- Pairwise contradiction matrix table and Radar chart visualizers
- Direct PDF/JSON forensic report generation and academic citation explorer

---

## 🔒 9. Privacy & Ephemeral Data Architecture

- **Zero Cloud Storage:** Video frames captured from the webcam are processed strictly in ephemeral RAM and never saved to disk or external cloud servers.
- **Opt-In Session History:** Frame thumbnails in the session history panel are disabled by default and only retained in local memory if the user toggles opt-in.
- **Local JSON/Report Export:** Analysis logs and evidence captures are generated client-side for user download.

---

## 📄 License & Academic Attribution
Created for academic research and educational evaluation in multimodal biometrics, computer vision, and explainable AI (XAI).
