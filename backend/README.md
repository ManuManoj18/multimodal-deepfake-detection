# Academic Project: Multimodal Deepfake and Presentation Attack Detection Using Disagreement-Aware Fusion

**Title:** Real-Time Multimodal Deepfake and Presentation Attack Detection Using Disagreement-Aware Fusion  
**Phase:** Phase 1 – Architecture Foundation & Baseline Implementation

---

## 📁 System Architecture & Directory Structure

```
.
├── backend/                             # Python FastAPI CV/ML Backend
│   ├── main.py                         # FastAPI App & Middleware
│   ├── requirements.txt                # Python Dependencies (OpenCV, MediaPipe, NumPy, SciPy)
│   ├── routers/
│   │   ├── __init__.py
│   │   └── detection.py                # REST API Endpoints (/api/v1/detect/*)
│   ├── modules/
│   │   ├── __init__.py
│   │   ├── texture_analyzer.py         # Module 1: Texture & Micro-surface
│   │   ├── frequency_analyzer.py       # Module 2: Frequency-domain (2D FFT/DCT)
│   │   ├── liveness_analyzer.py        # Module 3: Biological Liveness & PAD
│   │   └── landmark_analyzer.py        # Module 4: Facial Landmark & Geometry
│   └── fusion/
│       ├── __init__.py
│       └── disagreement_fusion.py      # Core Disagreement-Aware Fusion Engine
│
├── server.ts                            # Node.js/Express Full-Stack Server (Port 3000)
├── src/                                 # Modern Dark Academic React Frontend
│   ├── components/
│   │   ├── CameraPanel.tsx             # Live Webcam Feed, Mesh HUD, Snapshot Trigger
│   │   ├── DecisionPanel.tsx           # Disagreement-Aware 4-Category Decision Center
│   │   ├── AnalysisCard.tsx            # Modality Score & Diagnostic Cards
│   │   ├── DisagreementMatrix.tsx      # Inter-Modality Variance & Pairwise Conflict Heatmap
│   │   ├── TelemetryCharts.tsx         # Modality Radar Chart & Temporal Stability Timeline
│   │   ├── FrameInspectorModal.tsx     # Deep-dive Frame Freeze & Spectrum Viewer
│   │   ├── AcademicInfoModal.tsx       # Research Methodology & LaTeX Formulations
│   │   └── SystemSettingsModal.tsx     # Fusion Weights, Conflict Thresholds & Engine Selector
│   ├── services/
│   │   ├── apiService.ts               # Unified API Client (Node Express or Python FastAPI)
│   │   ├── cvImageProcessing.ts        # Client-side 60 FPS Visual Canvas HUD & Wireframe
│   │   └── sampleData.ts               # Academic Benchmark Reference Datasets
│   ├── types/
│   │   └── detection.ts                # TypeScript Interfaces & Schemas
│   ├── App.tsx                         # Master Layout & Live Stream Controller
│   └── index.css                       # Dark Theme & Tailored Typography
└── package.json
```

---

## 🚀 How to Run the Application

### 1. Unified Full-Stack Run (Node.js + React UI on Port 3000)
This runs the full interactive frontend alongside the integrated Node computer vision and signal processing engine:
```bash
# Install Node dependencies
npm install

# Start development server
npm run dev
# The dashboard opens at: http://localhost:3000
```

### 2. Standalone Python FastAPI Backend (Port 8000)
To run the specialized Python CV/ML engine:
```bash
cd backend

# Create & activate virtual environment
python -m venv venv
source venv/bin/activate    # On Windows: venv\Scripts\activate

# Install Python requirements
pip install -r requirements.txt

# Launch FastAPI with auto-reload
python main.py
# Or using uvicorn directly:
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive Swagger API documentation will be available at: `http://localhost:8000/docs`

---

## 🧠 ML Model Placement Guide (For Subsequent Phases)

When moving from Phase 1 Baseline to trained deep neural networks, place the models in the following files:

| Modality | Python Target File | Recommended Deep Learning Models / Algorithms |
| :--- | :--- | :--- |
| **Texture Analysis** | `backend/modules/texture_analyzer.py` | LBP-DenseNet, MobileNetV4 Texture Head, Patch-based CNN trained on FaceForensics++ |
| **Frequency-Domain** | `backend/modules/frequency_analyzer.py` | 2D-FFT Radial Power Classifier, Dual-Tree Complex Wavelet (DTCWT), Spectral ResNet-50 |
| **Biological Liveness** | `backend/modules/liveness_analyzer.py` | Remote Photoplethysmography (rPPG Pulse Waveform CNN), Spatiotemporal 3D-CNN for Blood Volume Pulse |
| **Facial Landmarks** | `backend/modules/landmark_analyzer.py` | MediaPipe 468-point 3D Face Mesh + Temporal Graph Convolutional Network (GCN) |
| **Disagreement Fusion** | `backend/fusion/disagreement_fusion.py` | Evidential Deep Learning (EDL), Dempster-Shafer Conflict Theory, Bayesian Model Averaging |
