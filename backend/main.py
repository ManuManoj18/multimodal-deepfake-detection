"""
FastAPI Server Entry Point
Project: Real-Time Multimodal Deepfake & Presentation Attack Detection Using Disagreement-Aware Fusion
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.detection import router as detection_router

app = FastAPI(
    title="Multimodal Deepfake & Presentation Attack Detection API",
    description="Research-grade API for Texture, Frequency, Biological Liveness, Facial Landmark Analysis, and Disagreement-Aware Fusion.",
    version="1.0.0-phase1"
)

# Allow Cross-Origin Requests from React/Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(detection_router)

@app.get("/")
async def root():
    return {
        "status": "online",
        "project": "Real-Time Multimodal Deepfake & Presentation Attack Detection Using Disagreement-Aware Fusion",
        "phase": "Phase 1 - Baseline Baseline Architecture",
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "full_analysis": "/api/v1/detect/analyze-frame",
            "fusion": "/api/v1/detect/fusion"
        }
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "framework": "FastAPI + OpenCV + NumPy + SciPy",
        "modules_ready": ["texture", "frequency", "liveness", "landmark", "fusion"]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
