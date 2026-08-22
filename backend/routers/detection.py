"""
FastAPI Detection Router
Exposes individual modality endpoints and the unified multimodal pipeline.
"""

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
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
    textureArchitecture: Optional[str] = None
    textureWeightsPath: Optional[str] = None


class TextureConfigRequest(BaseModel):
    architecture: str
    weights_path: Optional[str] = None


class FusionSimulationRequest(BaseModel):
    textureScore: Optional[float] = 0.20
    freqScore: Optional[float] = 0.20
    livenessScore: Optional[float] = 0.20
    landmarkScore: Optional[float] = 0.20
    texture: Optional[Any] = None
    frequency: Optional[Any] = None
    liveness: Optional[Any] = None
    landmark: Optional[Any] = None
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
    if req.textureArchitecture:
        texture_module.set_architecture(req.textureArchitecture, req.textureWeightsPath)
    land_res = landmark_module.analyze(img_np)
    return texture_module.analyze(img_np, face_box=land_res.get("bounding_box"))


@router.get("/texture/config")
async def get_texture_config():
    return {
        "architecture": texture_module.architecture_key,
        "model_name": texture_module.model.architecture_name,
        "weights_path": texture_module.model.weights_path,
        "model_status": texture_module.model.get_status(),
        "supported_architectures": [
            {"id": "efficientnet_b4", "name": "EfficientNet-B4 (CNN)", "default_path": "models/checkpoints/efficientnet_b4_deepfake.pt"},
            {"id": "vit_base", "name": "Vision Transformer (ViT-Base/16)", "default_path": "models/checkpoints/vit_base_patch16_deepfake.pt"}
        ]
    }


@router.post("/texture/config")
async def set_texture_config(req: TextureConfigRequest):
    texture_module.set_architecture(req.architecture, req.weights_path)
    status = texture_module.model.get_status()
    return {
        "success": True,
        "architecture": texture_module.architecture_key,
        "model_name": texture_module.model.architecture_name,
        "weights_path": texture_module.model.weights_path,
        "model_status": status,
        "message": "No trained deepfake model found at path. Classical texture feature baseline active." if status in ["MODEL_NOT_LOADED", "CHECKPOINT_MISSING"] else "Model loaded."
    }


@router.post("/frequency")
async def analyze_frequency_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    land_res = landmark_module.analyze(img_np)
    return frequency_module.analyze(img_np, face_box=land_res.get("bounding_box"))


@router.post("/liveness")
async def analyze_liveness_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    land_res = landmark_module.analyze(img_np)
    return liveness_module.analyze(img_np, landmarks=land_res.get("landmarks"))


@router.post("/landmarks")
async def analyze_landmarks_endpoint(req: FrameAnalysisRequest):
    img_np = decode_image_base64(req.image)
    return landmark_module.analyze(img_np)


@router.post("/analyze-frame")
async def full_multimodal_analysis(req: FrameAnalysisRequest):
    """
    Unified end-to-end endpoint:
    1. Landmark & Face Detection via MediaPipe 468-point mesh
    2. Classical Texture CV & Pluggable Model interface
    3. 2D-FFT Radial Power Spectrum Frequency Analysis
    4. Multi-Cue Biological Liveness & Presentation Attack Detection
    5. Disagreement-Aware Multimodal Fusion
    """
    img_np = decode_image_base64(req.image)

    if req.textureArchitecture:
        texture_module.set_architecture(req.textureArchitecture, req.textureWeightsPath)

    # 1. Execute Landmark detection first to obtain exact face bounding box and 468 mesh
    land_res = landmark_module.analyze(img_np)
    face_box = land_res.get("bounding_box")
    landmarks = land_res.get("landmarks", [])

    # 2. Execute remaining modules
    tex_res = texture_module.analyze(img_np, face_box=face_box)
    freq_res = frequency_module.analyze(img_np, face_box=face_box)
    live_res = liveness_module.analyze(img_np, landmarks=landmarks)

    # 3. Execute Disagreement-Aware Fusion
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
        tex_res.get("latencyMs", 2),
        freq_res.get("latencyMs", 2),
        live_res.get("latencyMs", 2),
        land_res.get("latencyMs", 2),
        fusion_res.get("processingTimeMs", 1)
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
            "phase": "Phase 1 - Baseline Architecture (MediaPipe 468 + Classical CV + 2D FFT)"
        }
    }


@router.post("/fusion")
async def simulate_fusion(req: FusionSimulationRequest):
    """
    Direct simulation of Disagreement-Aware Fusion engine with arbitrary score values.
    """
    def extract_score_conf(mod_input, fallback):
        if isinstance(mod_input, dict):
            return {
                "score": float(mod_input.get("score", fallback)),
                "confidence": float(mod_input.get("confidence", 0.85)),
                "displayName": mod_input.get("displayName", "Modality")
            }
        return {"score": float(fallback if fallback is not None else 0.20), "confidence": 0.85, "displayName": "Modality"}

    mock_tex = extract_score_conf(req.texture, req.textureScore)
    mock_freq = extract_score_conf(req.frequency, req.freqScore)
    mock_live = extract_score_conf(req.liveness, req.livenessScore)
    mock_land = extract_score_conf(req.landmark, req.landmarkScore)

    return fusion_engine.fuse(
        mock_tex,
        mock_freq,
        mock_live,
        mock_land,
        custom_weights=req.weights,
        conflict_threshold=req.conflictThreshold,
        anomaly_threshold=req.anomalyThreshold
    )
