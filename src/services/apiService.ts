import { FullAnalysisResponse, FusionResult, SystemConfig } from '../types/detection';

export class DetectionApiService {
  /**
   * Run full multimodal pipeline on a captured image frame
   */
  static async analyzeFrame(
    imageBase64: string,
    config: SystemConfig
  ): Promise<FullAnalysisResponse> {
    const payload = {
      image: imageBase64,
      weights: config.weights,
      conflictThreshold: config.conflictThreshold,
      anomalyThreshold: config.anomalyThreshold
    };

    if (config.backendMode === 'python_fastapi') {
      try {
        const response = await fetch(`${config.pythonApiUrl}/api/v1/detect/analyze-frame`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          return await response.json();
        }
        console.warn('Python FastAPI response error, falling back to Express API...');
      } catch (err) {
        console.warn('Python FastAPI connection error, falling back to Express API:', err);
      }
    }

    // Default Node/Express Fullstack endpoint
    const response = await fetch('/api/detect/analyze-frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Analysis failed (${response.status}): ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Check backend health and readiness
   */
  static async checkSystemHealth(backendMode: 'node_internal' | 'python_fastapi', pythonApiUrl: string) {
    if (backendMode === 'python_fastapi') {
      try {
        const res = await fetch(`${pythonApiUrl}/health`, { method: 'GET' });
        if (res.ok) {
          const data = await res.json();
          return { online: true, engine: 'Python_FastAPI_CV' as const, details: data };
        }
      } catch {
        // Fall back
      }
    }

    try {
      const res = await fetch('/api/health', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        return { online: true, engine: 'Node_Fullstack_API' as const, details: data };
      }
    } catch (e) {
      console.error('Health check failed', e);
    }

    return { online: false, engine: 'Offline' as const, details: null };
  }

  /**
   * Run custom fusion simulation with manual scores
   */
  static async simulateFusion(
    scores: { texture: number; frequency: number; liveness: number; landmark: number },
    config: SystemConfig
  ): Promise<FusionResult> {
    const payload = {
      textureScore: scores.texture,
      freqScore: scores.frequency,
      livenessScore: scores.liveness,
      landmarkScore: scores.landmark,
      weights: config.weights,
      conflictThreshold: config.conflictThreshold,
      anomalyThreshold: config.anomalyThreshold
    };

    const response = await fetch('/api/detect/fusion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Simulation failed');
    }

    return await response.json();
  }

  /**
   * Execute standalone Texture & Micro-Surface Analysis
   */
  static async analyzeTexture(
    imageBase64: string,
    options?: { architecture?: 'efficientnet_b4' | 'vit_base'; weightsPath?: string }
  ) {
    const response = await fetch('/api/detect/texture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: imageBase64,
        architecture: options?.architecture,
        weights_path: options?.weightsPath
      })
    });

    if (!response.ok) {
      throw new Error(`Texture analysis failed (${response.status})`);
    }

    return await response.json();
  }

  /**
   * Configure texture model architecture and load checkpoint
   */
  static async configureTextureModel(
    architecture: 'efficientnet_b4' | 'vit_base',
    weightsPath?: string
  ) {
    const response = await fetch('/api/detect/texture/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        architecture,
        weights_path: weightsPath
      })
    });

    if (!response.ok) {
      throw new Error('Failed to update texture model configuration');
    }

    return await response.json();
  }
}
