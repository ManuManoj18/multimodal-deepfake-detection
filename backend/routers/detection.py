"""
FastAPI Detection Router
Exposes individual modality endpoints and the unified multimodal pipeline.
"""

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
import base64
import numpy as np
import io
from PIL import Image

from modules.texture_analyzer import TextureAnalyzer
from modules.frequency_analyzer import FrequencyAnalyzer
from modules.liveness_analyzer import LivenessAnalyzer
from modules.landmark_analyzer import LandmarkAnalyzer
from fusion.disagreement_fusion import DisagreementAwareFusionEngine

router = APIRouter(prefix="/api/v1/detect", tags=["Detection & Fusion"])

texture_module = TextureAnalyzer()
frequency_module = FrequencyAnalyzer()
liveness_module = LivenessAnalyzer()
landmark_module = LandmarkAnalyzer()
fusion_engine = DisagreementAwareFusionEngine()

class FrameAnalysisRequest(BaseModel):
    image: str = Field(..., description="Base64 encoded image string (JPEG/PNG/dataURL)")
    weights: Optional[Dict[str, float]] = None
    conflictThreshold: Optional[float] = 0.075
    anomalyThreshold: Optional[float] = 0.55

class FusionSimulationRequest(BaseModel):
    textureScore: float
    freqScore: float
    livenessScore: float
    landmarkScore: float
    weights: Optional[Dict[str, float]] = None
    conflictThreshold: Optional[float] = 0.075
    anomalyThreshold: Optional[float] = 0.55

def decode_image_base64(image_str: str) -> np.ndarray:
    try:
        if "," in image_str:
            image_str = image_str.split(",")[1]
        image_bytes = base64.b64decode(image_str)
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        # Resize to standard analysis resolution (256x256)
        img = img.resize((256, 256))
        return np.array(img)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")

@router.post("/texture")
async def analyze_texture_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    return texture_module.analyze(img_np)

@router.post("/frequency")
async def analyze_frequency_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    return frequency_module.analyze(img_np)

@router.post("/liveness")
async def analyze_liveness_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    return liveness_module.analyze(img_np)

@router.post("/landmarks")
async def analyze_landmarks_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    return landmark_module.analyze(img_np)

@router.post("/analyze-frame")
async def full_multimodal_analysis(req: FrameAnalysisRequest):
    """
    Unified end-to-end endpoint: runs Texture, Frequency, Liveness, and Landmark modules,
    then executes Disagreement-Aware Fusion.
    """
    img_np = decode_image_base64(req.image)

    # 1. Execute individual modules
    tex_res = texture_module.analyze(img_np)
    freq_res = frequency_module.analyze(img_np)
    live_res = liveness_module.analyze(img_np)
    land_res = landmark_module.analyze(img_np)

    # 2. Execute Disagreement-Aware Fusion
    fusion_res = fusion_engine.fuse(
        tex_res,
        freq_res,
        live_res,
        land_res,
        custom_weights=req.weights,
        conflict_threshold=req.conflictThreshold,
        anomaly_threshold=req.anomalyThreshold
    )

    total_latency = sum([
        tex_res["latencyMs"],
        freq_res["latencyMs"],
        live_res["latencyMs"],
        land_res["latencyMs"],
        fusion_res["processingTimeMs"]
    ])

    return {
        "timestamp": fusion_res["timestamp"],
        "frameId": f"py_frm_{int(fusion_res['timestamp'])}",
        "faceDetected": land_res.get("face_detected", True),
        "faceBoundingBox": land_res.get("bounding_box", {
            "x": 0.18,
            "y": 0.12,
            "width": 0.64,
            "height": 0.76
        }),
        "modalities": {
            "texture": tex_res,
            "frequency": freq_res,
            "liveness": live_res,
            "landmark": land_res
        },
        "fusion": fusion_res,
        "system": {
            "backendEngine": "Python_FastAPI_CV",
            "fps": round(1000.0 / max(16.0, total_latency), 1),
            "totalLatencyMs": round(total_latency, 2),
            "phase": "Phase 1 - Baseline Baseline Architecture"
        }
    }

@router.post("/fusion")
async def simulate_fusion(req: FusionSimulationRequest):
    """
    Direct simulation of Disagreement-Aware Fusion engine with arbitrary score values.
    """
    mock_tex = {"score": req.textureScore, "confidence": 0.85}
    mock_freq = {"score": req.freqScore, "confidence": 0.85}
    mock_live = {"score": req.livenessScore, "confidence": 0.85}
    mock_land = {"score": req.landmarkScore, "confidence": 0.85}

    return fusion_engine.fuse(
        mock_tex,
        mock_freq,
        mock_live,
        mock_land,
        custom_weights=req.weights,
        conflict_threshold=req.conflictThreshold,
        anomaly_threshold=req.anomalyThreshold
    )
