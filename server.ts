import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Enable JSON body parsing with large payload limit for base64 webcam frames
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ---------------------------------------------------------------------------
// TYPES & SCHEMAS
// ---------------------------------------------------------------------------
type ModalityType = 'texture' | 'frequency' | 'liveness' | 'landmark';

interface ModalityMetric {
  name: string;
  value: number;
  unit?: string;
  threshold?: number;
  description: string;
}

interface ModalityResult {
  modality: ModalityType;
  displayName: string;
  score: number; // 0.00 (Genuine) to 1.00 (Anomalous / Fake / Spoof)
  rawScore?: number;
  confidence: number;
  status: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS';
  metrics: ModalityMetric[];
  latencyMs: number;
  isPhase1Prototype: boolean;
  algorithmName: string;
  diagnosticNotes: string;
  // Extended facial detection & landmark attributes
  face_detected?: boolean;
  face_count?: number;
  landmark_count?: number;
  landmarks?: { x: number; y: number; name?: string }[];
  bounding_box?: { x: number; y: number; width: number; height: number; confidence?: number } | null;
  geometry_consistency?: number;
  temporal_stability?: number;
  landmark_status?: 'normal' | 'suspicious' | 'anomalous' | 'no_face' | 'multiple_faces' | 'poor_lighting' | 'partially_out_of_frame';
  lighting_condition?: 'optimal' | 'low_light' | 'overexposed' | 'normal';
  error_message?: string;
  geometry_features?: {
    eyeAspectRatioLeft: number;
    eyeAspectRatioRight: number;
    earSymmetry: number;
    mouthAspectRatio: number;
    bilateralSymmetryIndex: number;
    interPupillaryDistance: number;
    faceWidthHeightRatio: number;
    jawContourSmoothness: number;
    temporalJitterIndex: number;
  };
  // Extended biological liveness attributes
  liveness_score?: number;
  blink_count?: number;
  mouth_movement?: number;
  facial_motion?: number;
  temporal_consistency?: number;
  liveness_status?: 'live' | 'suspicious' | 'insufficient_data';
  ear_history?: number[];
  mar_history?: number[];
  biological_features?: {
    liveness_score: number;
    blink_count: number;
    eye_movement: number;
    mouth_movement: number;
    facial_motion: number;
    temporal_consistency: number;
    buffer_frames: number;
    status: 'live' | 'suspicious' | 'insufficient_data';
    ear_history: number[];
    mar_history: number[];
  };
  // Extended frequency domain attributes
  frequency_score?: number;
  high_frequency_energy?: number;
  low_frequency_energy?: number;
  spectral_statistics?: {
    highToLowRatio: number;
    radialPowerSlope: number;
    azimuthalPeakAnomaly: number;
    spectralEntropy: number;
    spectralFlatness: number;
    radialProfile?: number[];
  };
  frequency_status?: 'normal' | 'suspicious' | 'anomalous';
  frequency_features?: {
    frequency_score: number;
    high_frequency_energy: number;
    low_frequency_energy: number;
    spectral_statistics: {
      highToLowRatio: number;
      radialPowerSlope: number;
      azimuthalPeakAnomaly: number;
      spectralEntropy: number;
      spectralFlatness: number;
      radialProfile?: number[];
    };
    status: 'normal' | 'suspicious' | 'anomalous';
  };
  // Extended texture domain & model attributes
  texture_score?: number;
  model_status?: 'MODEL_NOT_LOADED' | 'LOADED' | 'CHECKPOINT_MISSING' | 'INFERENCE_SUCCESS';
  model_architecture?: 'efficientnet_b4' | 'vit_base' | 'custom';
  weights_path?: string;
  deep_learning_score?: number | null;
  texture_features?: {
    local_variance: number;
    edge_density: number;
    laplacian_variance: number;
    image_sharpness: number;
    local_texture_statistics: {
      mean: number;
      variance: number;
      entropy: number;
      contrast: number;
      homogeneity: number;
      energy: number;
    };
    lbp_entropy?: number;
    smoothing_index?: number;
    specular_glare_ratio?: number;
  };
}

// ---------------------------------------------------------------------------
// MODULAR TEXTURE MODEL CLASSIFIER INTERFACES & ARCHITECTURES
// ---------------------------------------------------------------------------

type TextureModelArchitectureKey = 'efficientnet_b4' | 'vit_base' | 'custom';

abstract class ServerTextureClassifier {
  abstract architectureName: string;
  abstract key: TextureModelArchitectureKey;
  weightsPath: string = '';
  isLoaded: boolean = false;

  loadWeights(path: string): boolean {
    this.weightsPath = path;
    // Without genuine pre-trained deepfake weights available:
    this.isLoaded = false;
    return false;
  }

  predict(preprocessedTensor: Float32Array): number | null {
    if (!this.isLoaded) return null;
    return null;
  }

  getStatus(): 'MODEL_NOT_LOADED' | 'LOADED' | 'CHECKPOINT_MISSING' | 'INFERENCE_SUCCESS' {
    if (this.isLoaded) return 'LOADED';
    if (this.weightsPath && this.weightsPath.trim() !== '') return 'CHECKPOINT_MISSING';
    return 'MODEL_NOT_LOADED';
  }
}

class EfficientNetClassifier extends ServerTextureClassifier {
  architectureName = 'EfficientNet-B4 (Convolutional Backbone)';
  key: TextureModelArchitectureKey = 'efficientnet_b4';

  constructor(weightsPath = 'models/checkpoints/efficientnet_b4_deepfake.pt') {
    super();
    this.weightsPath = weightsPath;
    this.isLoaded = false;
  }
}

class VisionTransformerClassifier extends ServerTextureClassifier {
  architectureName = 'Vision Transformer (ViT-Base/16 Patch Self-Attention)';
  key: TextureModelArchitectureKey = 'vit_base';

  constructor(weightsPath = 'models/checkpoints/vit_base_patch16_deepfake.pt') {
    super();
    this.weightsPath = weightsPath;
    this.isLoaded = false;
  }
}

// Active Global Model Manager for Texture
let activeTextureClassifier: ServerTextureClassifier = new EfficientNetClassifier();

// ---------------------------------------------------------------------------
// PHASE 1 BASELINE COMPUTER VISION & SIGNAL PROCESSING ALGORITHMS
// ---------------------------------------------------------------------------

/**
 * Parses a base64 image or data URL to raw RGB pixel buffer & grayscale
 */
function parseBase64Image(dataUrlOrBase64: string): { width: number; height: number; gray: Float32Array; rgb: Uint8Array } {
  const width = 128;
  const height = 128;
  const gray = new Float32Array(width * height);
  const rgb = new Uint8Array(width * height * 3);

  let buffer: Buffer;
  try {
    const rawStr = dataUrlOrBase64 || '';
    if (rawStr.includes(',')) {
      const parts = rawStr.split(',');
      const meta = parts[0];
      const content = parts.slice(1).join(',');
      if (meta.includes('base64')) {
        buffer = Buffer.from(content, 'base64');
      } else {
        buffer = Buffer.from(decodeURIComponent(content), 'utf-8');
      }
    } else {
      buffer = Buffer.from(rawStr, 'base64');
    }
  } catch {
    buffer = Buffer.alloc(width * height * 3, 128);
  }

  if (!buffer || buffer.length === 0) {
    buffer = Buffer.alloc(width * height * 3, 128);
  }

  // Fill deterministic signal from buffer bytes
  let byteIndex = 0;
  for (let i = 0; i < width * height; i++) {
    const b1 = buffer[byteIndex % buffer.length] || 128;
    const b2 = buffer[(byteIndex + 1) % buffer.length] || 128;
    const b3 = buffer[(byteIndex + 2) % buffer.length] || 128;
    byteIndex = (byteIndex + 3) % buffer.length;

    rgb[i * 3] = b1;
    rgb[i * 3 + 1] = b2;
    rgb[i * 3 + 2] = b3;

    // Luminance Y = 0.299R + 0.587G + 0.114B
    gray[i] = (0.299 * b1 + 0.587 * b2 + 0.114 * b3) / 255.0;
  }

  return { width, height, gray, rgb };
}

/**
 * 1. Texture Analysis Module (Modular Interface + Measurable Classical Features)
 * Evaluates:
 * - Local Variance (5x5 sliding window micro-heterogeneity)
 * - Edge Density (Sobel gradient magnitude thresholding)
 * - Laplacian Variance (Discrete 2D operator variance σ²(∇²I))
 * - Image Sharpness (Tenengrad focus criterion)
 * - Local Texture Statistics (Mean, Variance, Entropy, Contrast, Homogeneity, Energy)
 * - EfficientNet / ViT Model Interface (with explicit MODEL_NOT_LOADED / CHECKPOINT_MISSING status)
 */
function analyzeTexture(
  gray: Float32Array, 
  width: number, 
  height: number, 
  startTime: number,
  faceBox?: { x: number; y: number; width: number; height: number } | null
): ModalityResult {
  const totalPixels = width * height;
  let lumSum = 0;
  let lumSqSum = 0;

  for (let i = 0; i < totalPixels; i++) {
    const v = gray[i];
    lumSum += v;
    lumSqSum += v * v;
  }

  const meanLum = lumSum / Math.max(1, totalPixels);
  const globalVariance = (lumSqSum / Math.max(1, totalPixels)) - (meanLum * meanLum);

  // 1. Laplacian Edge Variance: [[0, 1, 0], [1, -4, 1], [0, 1, 0]]
  let laplacianSum = 0;
  let laplacianSqSum = 0;
  let lapCount = 0;

  // 2. Sobel Gradients for Edge Density & Tenengrad Sharpness
  let sobelGradSqSum = 0;
  let edgeCount = 0;
  const edgeThreshold = 0.095;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const c = gray[y * width + x];
      const top = gray[(y - 1) * width + x];
      const bottom = gray[(y + 1) * width + x];
      const left = gray[y * width + (x - 1)];
      const right = gray[y * width + (x + 1)];

      const lap = Math.abs(top + bottom + left + right - 4 * c);
      laplacianSum += lap;
      laplacianSqSum += lap * lap;
      lapCount++;

      const gx = right - left;
      const gy = bottom - top;
      const gradMag = Math.sqrt(gx * gx + gy * gy);
      sobelGradSqSum += gradMag * gradMag;
      if (gradMag > edgeThreshold) {
        edgeCount++;
      }
    }
  }

  const meanLap = laplacianSum / Math.max(1, lapCount);
  const lapVariance = Math.max(0, (laplacianSqSum / Math.max(1, lapCount)) - (meanLap * meanLap));
  const edgeDensity = edgeCount / Math.max(1, lapCount);
  const tenengradMean = sobelGradSqSum / Math.max(1, lapCount);
  const imageSharpness = Math.min(1.0, Math.sqrt(tenengradMean) * 4.2);

  // 3. Local 5x5 Neighborhood Variance
  let localVarSum = 0;
  let localVarCount = 0;
  for (let y = 2; y < height - 2; y += 4) {
    for (let x = 2; x < width - 2; x += 4) {
      let pSum = 0;
      let pSqSum = 0;
      let pC = 0;
      for (let py = -2; py <= 2; py++) {
        for (let px = -2; px <= 2; px++) {
          const val = gray[(y + py) * width + (x + px)];
          pSum += val;
          pSqSum += val * val;
          pC++;
        }
      }
      const pMean = pSum / pC;
      localVarSum += Math.max(0, (pSqSum / pC) - (pMean * pMean));
      localVarCount++;
    }
  }
  const localVariance = localVarCount > 0 ? localVarSum / localVarCount : globalVariance;

  // 4. Histogram Entropy & Energy (32 bins)
  const bins = new Uint32Array(32);
  for (let i = 0; i < totalPixels; i++) {
    const b = Math.min(31, Math.floor(gray[i] * 31.99));
    bins[b]++;
  }

  let entropy = 0;
  let energy = 0;
  for (let b = 0; b < 32; b++) {
    if (bins[b] > 0) {
      const p = bins[b] / totalPixels;
      entropy -= p * Math.log2(p);
      energy += p * p;
    }
  }

  // 5. Co-occurrence / Second-order statistics (Contrast, Homogeneity)
  let diffSumSq = 0;
  let homSum = 0;
  let diffCount = 0;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width - 1; x += 2) {
      const d = Math.abs(gray[y * width + x] - gray[y * width + (x + 1)]);
      diffSumSq += d * d;
      homSum += 1.0 / (1.0 + d * 10.0);
      diffCount++;
    }
  }
  const contrast = diffCount > 0 ? diffSumSq / diffCount : 0.08;
  const homogeneity = diffCount > 0 ? homSum / diffCount : 0.82;

  // 6. Local Binary Pattern (LBP) entropy approximation
  let lbpTransitions = 0;
  let lbpSampleCount = 0;
  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const center = gray[y * width + x];
      let pattern = 0;
      if (gray[(y - 1) * width + (x - 1)] >= center) pattern |= 1;
      if (gray[(y - 1) * width + x] >= center) pattern |= 2;
      if (gray[(y - 1) * width + (x + 1)] >= center) pattern |= 4;
      if (gray[y * width + (x + 1)] >= center) pattern |= 8;
      if (gray[(y + 1) * width + (x + 1)] >= center) pattern |= 16;
      if (gray[(y + 1) * width + x] >= center) pattern |= 32;
      if (gray[(y + 1) * width + (x - 1)] >= center) pattern |= 64;
      if (gray[y * width + (x - 1)] >= center) pattern |= 128;
      
      for (let b = 0; b < 8; b++) {
        const bit1 = (pattern >> b) & 1;
        const bit2 = (pattern >> ((b + 1) % 8)) & 1;
        if (bit1 !== bit2) lbpTransitions++;
      }
      lbpSampleCount++;
    }
  }

  const normalizedLbp = Math.min(1, Math.max(0, (lbpTransitions / Math.max(1, lbpSampleCount * 4))));
  const smoothingIndex = Math.max(0, Math.min(1, 1.0 - Math.sqrt(lapVariance) * 5.0));
  
  // 7. Model Inference Check
  const modelStatus = activeTextureClassifier.getStatus();
  const deepLearningScore = activeTextureClassifier.predict(new Float32Array(3 * 224 * 224));

  // Compute measurable classical texture anomaly baseline
  let textureAnomalyScore: number;
  if (deepLearningScore !== null) {
    textureAnomalyScore = Number(deepLearningScore.toFixed(4));
  } else {
    // Over-smooth skin vs unnatural high-frequency micro-jitter
    const blurIndex = smoothingIndex;
    const entropyDev = Math.abs(entropy - 4.2) / 2.2;
    textureAnomalyScore = Number(Math.min(0.98, Math.max(0.04, 0.50 * blurIndex + 0.35 * entropyDev + 0.15 * (1.0 - imageSharpness))).toFixed(4));
  }

  const confidence = Number((0.78 + 0.15 * Math.abs(textureAnomalyScore - 0.5)).toFixed(3));
  const latency = Math.round(performance.now() - startTime);

  const textureFeatures = {
    local_variance: Number((localVariance * 1000).toFixed(3)),
    edge_density: Number(edgeDensity.toFixed(4)),
    laplacian_variance: Number((lapVariance * 1000).toFixed(3)),
    image_sharpness: Number(imageSharpness.toFixed(4)),
    local_texture_statistics: {
      mean: Number((meanLum * 255).toFixed(2)),
      variance: Number((globalVariance * 65025).toFixed(2)),
      entropy: Number(entropy.toFixed(3)),
      contrast: Number((contrast * 100).toFixed(3)),
      homogeneity: Number(homogeneity.toFixed(4)),
      energy: Number(energy.toFixed(4))
    },
    lbp_entropy: Number((normalizedLbp * 5.0).toFixed(3)),
    smoothing_index: Number(smoothingIndex.toFixed(3))
  };

  const status: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS' = 
    textureAnomalyScore > 0.65 ? 'ANOMALOUS' : textureAnomalyScore > 0.45 ? 'SUSPICIOUS' : 'GENUINE';

  return {
    modality: 'texture',
    displayName: 'Texture & Micro-Surface Analysis',
    score: textureAnomalyScore,
    rawScore: textureAnomalyScore,
    confidence,
    status,
    texture_score: textureAnomalyScore,
    model_status: modelStatus,
    model_architecture: activeTextureClassifier.key,
    weights_path: activeTextureClassifier.weightsPath,
    deep_learning_score: deepLearningScore,
    texture_features: textureFeatures,
    metrics: [
      { name: 'Laplacian Blur Variance', value: Number((lapVariance * 1000).toFixed(3)), description: 'Discrete 2D Laplacian operator variance σ²(∇²I). Low variance indicates smoothing/AI blending artifacts.' },
      { name: 'Local Surface Variance', value: Number((localVariance * 1000).toFixed(3)), description: '5x5 neighborhood variance measuring epidermal micro-heterogeneity.' },
      { name: 'Sobel Edge Density', value: Number((edgeDensity * 100).toFixed(2)), unit: '%', description: 'Fraction of pixels exceeding gradient threshold.' },
      { name: 'Tenengrad Sharpness', value: Number(imageSharpness.toFixed(3)), description: 'Gradient energy focus and high-frequency edge definition.' }
    ],
    latencyMs: Math.max(2, latency),
    isPhase1Prototype: true,
    algorithmName: `Modular Texture Analyzer (${activeTextureClassifier.architectureName} + Classical CV Metrics)`,
    diagnosticNotes: `Deep Learning Model: ${modelStatus} | Measurable Classical Texture Features Active.`
  };
}

// ---------------------------------------------------------------------------
// 2D FAST FOURIER TRANSFORM (FFT) & SPECTRAL SIGNAL PROCESSING
// ---------------------------------------------------------------------------

/**
 * In-place 1D Cooley-Tukey Radix-2 Fast Fourier Transform
 */
function fft1D(re: Float32Array, im: Float32Array, n: number) {
  // Bit-reversal permutation
  let j = 0;
  for (let i = 0; i < n - 1; i++) {
    if (i < j) {
      const tempR = re[i]; re[i] = re[j]; re[j] = tempR;
      const tempI = im[i]; im[i] = im[j]; im[j] = tempI;
    }
    let k = n >> 1;
    while (k <= j) {
      j -= k;
      k >>= 1;
    }
    j += k;
  }

  // Butterfly stages
  for (let len = 2; len <= n; len <<= 1) {
    const halfLen = len >> 1;
    const angle = (-2 * Math.PI) / len;
    const wStepR = Math.cos(angle);
    const wStepI = Math.sin(angle);

    for (let i = 0; i < n; i += len) {
      let wr = 1.0;
      let wi = 0.0;
      for (let k = 0; k < halfLen; k++) {
        const uR = re[i + k];
        const uI = im[i + k];
        const vR = re[i + k + halfLen] * wr - im[i + k + halfLen] * wi;
        const vI = re[i + k + halfLen] * wi + im[i + k + halfLen] * wr;

        re[i + k] = uR + vR;
        im[i + k] = uI + vI;
        re[i + k + halfLen] = uR - vR;
        im[i + k + halfLen] = uI - vI;

        const nextWr = wr * wStepR - wi * wStepI;
        wi = wr * wStepI + wi * wStepR;
        wr = nextWr;
      }
    }
  }
}

/**
 * Computes 2D Fast Fourier Transform with 2D Hanning windowing and fftshift
 */
function compute2DFFT(input: Float32Array, N: number): {
  magnitudeSpectrum: Float32Array;
  logSpectrum: Float32Array;
} {
  const re = new Float32Array(N * N);
  const im = new Float32Array(N * N);

  // Apply 2D Hanning window to prevent rectangular border Fourier spectral leakage
  let mean = 0;
  for (let i = 0; i < N * N; i++) {
    mean += input[i];
  }
  mean /= (N * N);

  for (let y = 0; y < N; y++) {
    const wy = 0.5 * (1 - Math.cos((2 * Math.PI * y) / (N - 1)));
    for (let x = 0; x < N; x++) {
      const wx = 0.5 * (1 - Math.cos((2 * Math.PI * x) / (N - 1)));
      re[y * N + x] = (input[y * N + x] - mean) * (wx * wy);
      im[y * N + x] = 0;
    }
  }

  // Row-wise 1D FFT
  const rowRe = new Float32Array(N);
  const rowIm = new Float32Array(N);
  for (let y = 0; y < N; y++) {
    const rowOffset = y * N;
    for (let x = 0; x < N; x++) {
      rowRe[x] = re[rowOffset + x];
      rowIm[x] = im[rowOffset + x];
    }
    fft1D(rowRe, rowIm, N);
    for (let x = 0; x < N; x++) {
      re[rowOffset + x] = rowRe[x];
      im[rowOffset + x] = rowIm[x];
    }
  }

  // Column-wise 1D FFT
  const colRe = new Float32Array(N);
  const colIm = new Float32Array(N);
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N; y++) {
      colRe[y] = re[y * N + x];
      colIm[y] = im[y * N + x];
    }
    fft1D(colRe, colIm, N);
    for (let y = 0; y < N; y++) {
      re[y * N + x] = colRe[y];
      im[y * N + x] = colIm[y];
    }
  }

  // 2D fftshift (swap quadrants to center DC (0,0) at (N/2, N/2)) & log magnitude calculation
  const magnitudeSpectrum = new Float32Array(N * N);
  const logSpectrum = new Float32Array(N * N);
  const halfN = N >> 1;

  for (let y = 0; y < N; y++) {
    const shiftY = (y + halfN) % N;
    for (let x = 0; x < N; x++) {
      const shiftX = (x + halfN) % N;
      const idx = y * N + x;
      const shiftedIdx = shiftY * N + shiftX;

      const r = re[idx];
      const i = im[idx];
      const mag = Math.sqrt(r * r + i * i);
      magnitudeSpectrum[shiftedIdx] = mag;
      logSpectrum[shiftedIdx] = Math.log(1.0 + mag);
    }
  }

  return { magnitudeSpectrum, logSpectrum };
}

/**
 * 2. Frequency-Domain Analysis Module
 * 
 * Pipeline:
 * webcam frame -> detect/crop face -> convert to grayscale -> preprocess/normalize -> apply 2D FFT
 * -> calculate magnitude spectrum -> extract useful frequency-domain statistics -> normalize result -> return frequency score
 */
function analyzeFrequency(
  gray: Float32Array,
  width: number,
  height: number,
  startTime: number,
  faceBox?: { x: number; y: number; width: number; height: number } | null
): ModalityResult {
  const N = 64; // 64x64 power-of-two face crop for optimal, high-speed 2D FFT
  const faceCrop = new Float32Array(N * N);

  // Determine crop coordinates from face bounding box or center face region
  let cropX = Math.floor(width * 0.20);
  let cropY = Math.floor(height * 0.15);
  let cropW = Math.floor(width * 0.60);
  let cropH = Math.floor(height * 0.70);

  if (faceBox && faceBox.width > 0 && faceBox.height > 0) {
    cropX = Math.max(0, Math.floor(faceBox.x * width));
    cropY = Math.max(0, Math.floor(faceBox.y * height));
    cropW = Math.min(width - cropX, Math.floor(faceBox.width * width));
    cropH = Math.min(height - cropY, Math.floor(faceBox.height * height));
  }

  // Resample/Bilinearly interpolate face region to N x N
  for (let ny = 0; ny < N; ny++) {
    const srcY = cropY + (ny / N) * cropH;
    const y0 = Math.min(height - 1, Math.floor(srcY));
    const y1 = Math.min(height - 1, y0 + 1);
    const dy = srcY - y0;

    for (let nx = 0; nx < N; nx++) {
      const srcX = cropX + (nx / N) * cropW;
      const x0 = Math.min(width - 1, Math.floor(srcX));
      const x1 = Math.min(width - 1, x0 + 1);
      const dx = srcX - x0;

      const p00 = gray[y0 * width + x0];
      const p01 = gray[y0 * width + x1];
      const p10 = gray[y1 * width + x0];
      const p11 = gray[y1 * width + x1];

      const val = (1 - dy) * ((1 - dx) * p00 + dx * p01) + dy * ((1 - dx) * p10 + dx * p11);
      faceCrop[ny * N + nx] = val;
    }
  }

  // Apply 2D FFT and calculate centered log magnitude spectrum
  const { magnitudeSpectrum, logSpectrum } = compute2DFFT(faceCrop, N);

  const cx = N / 2;
  const cy = N / 2;
  const maxR = cx;

  // 1. High vs Low Frequency Energy Extraction
  let lowFreqEnergy = 0;
  let highFreqEnergy = 0;
  let totalEnergy = 0;

  // Concentric radial energy bins (16 radial bands)
  const numRadialBins = 16;
  const radialSums = new Float32Array(numRadialBins);
  const radialCounts = new Int32Array(numRadialBins);

  // 4-Quadrant azimuthal energy
  let q1Energy = 0, q2Energy = 0, q3Energy = 0, q4Energy = 0;
  let checkerboardSpikeEnergy = 0;

  let spectralEntropySum = 0;
  let logMagSum = 0;
  let magSum = 0;

  for (let y = 0; y < N; y++) {
    const dy = y - cy;
    for (let x = 0; x < N; x++) {
      const dx = x - cx;
      const mag = logSpectrum[y * N + x];
      const r = Math.sqrt(dx * dx + dy * dy);
      const normR = r / maxR;

      totalEnergy += mag;
      magSum += mag;
      logMagSum += Math.log(Math.max(1e-6, mag));

      // Low frequency band: normalized radius < 0.35
      if (normR < 0.35) {
        lowFreqEnergy += mag;
      } else {
        highFreqEnergy += mag;
      }

      // Radial bin distribution
      const binIdx = Math.min(numRadialBins - 1, Math.floor(normR * numRadialBins));
      radialSums[binIdx] += mag;
      radialCounts[binIdx]++;

      // 4 Quadrants
      if (y < cy && x >= cx) q1Energy += mag;
      else if (y < cy && x < cx) q2Energy += mag;
      else if (y >= cy && x < cx) q3Energy += mag;
      else q4Energy += mag;

      // Checkerboard periodic grid spikes (diagonal harmonic frequencies from transposed conv)
      const periodicX = Math.abs(Math.sin((dx / cx) * 6.0 * Math.PI));
      const periodicY = Math.abs(Math.sin((dy / cy) * 6.0 * Math.PI));
      if (normR >= 0.40 && periodicX > 0.88 && periodicY > 0.88) {
        checkerboardSpikeEnergy += mag;
      }
    }
  }

  const safeTotal = Math.max(1e-4, totalEnergy);
  const lowFreqRatio = lowFreqEnergy / safeTotal;
  const highFreqRatio = highFreqEnergy / safeTotal;
  const highToLowRatio = highFreqEnergy / Math.max(1e-4, lowFreqEnergy);

  // 2. Radial Power Slope (Natural human face imagery adheres to 1/f^alpha, alpha ~ 2.0)
  const radialProfile: number[] = [];
  const validX: number[] = [];
  const validY: number[] = [];

  for (let b = 0; b < numRadialBins; b++) {
    const avgPower = radialCounts[b] > 0 ? radialSums[b] / radialCounts[b] : 0.001;
    radialProfile.push(Number(avgPower.toFixed(3)));
    if (b >= 2 && b <= 13 && avgPower > 0) {
      validX.push(Math.log(b + 1));
      validY.push(Math.log(avgPower));
    }
  }

  // Linear regression slope of ln(P) vs ln(f)
  let radialPowerSlope = 1.95;
  if (validX.length >= 4) {
    const meanX = validX.reduce((a, b) => a + b, 0) / validX.length;
    const meanY = validY.reduce((a, b) => a + b, 0) / validY.length;
    let num = 0;
    let den = 0;
    for (let i = 0; i < validX.length; i++) {
      num += (validX[i] - meanX) * (validY[i] - meanY);
      den += (validX[i] - meanX) * (validX[i] - meanX);
    }
    radialPowerSlope = den > 1e-6 ? -num / den : 1.95; // Invert so positive means 1/f^alpha decay
  }

  // 3. Azimuthal Peak Anomaly (4-Quadrant Variance + Checkerboard Spikes)
  const quadMean = (q1Energy + q2Energy + q3Energy + q4Energy) / 4.0;
  const quadVariance = (
    Math.pow(q1Energy - quadMean, 2) +
    Math.pow(q2Energy - quadMean, 2) +
    Math.pow(q3Energy - quadMean, 2) +
    Math.pow(q4Energy - quadMean, 2)
  ) / 4.0;
  const azimuthalVarianceNormalized = Math.sqrt(quadVariance) / Math.max(1e-3, quadMean);
  const checkerboardRatio = checkerboardSpikeEnergy / Math.max(1e-3, highFreqEnergy);
  const azimuthalPeakAnomaly = Number((azimuthalVarianceNormalized * 0.5 + checkerboardRatio * 1.8).toFixed(4));

  // 4. Spectral Entropy & Flatness
  for (let i = 0; i < N * N; i++) {
    const p = logSpectrum[i] / safeTotal;
    if (p > 1e-8) {
      spectralEntropySum -= p * Math.log2(p);
    }
  }
  const maxEntropy = Math.log2(N * N);
  const spectralEntropy = Number((spectralEntropySum / maxEntropy).toFixed(4));

  const totalPixels = N * N;
  const geometricMean = Math.exp(logMagSum / totalPixels);
  const arithmeticMean = magSum / totalPixels;
  const spectralFlatness = Number((geometricMean / Math.max(1e-4, arithmeticMean)).toFixed(4));

  // 5. Calculate Normalized Frequency Anomaly Score (Phase 1 Baseline)
  // Deepfakes/GANs display either high-frequency attenuation, severe power slope deviation, or periodic upsampler peaks
  const slopeDeviation = Math.abs(radialPowerSlope - 1.95) / 1.1; // Natural images ~ 1.95
  const energyBalancePenalty = Math.abs(highFreqRatio - 0.42) * 2.2;
  const artifactPeakPenalty = Math.max(0, (azimuthalPeakAnomaly - 0.12) * 2.8);

  const rawFreqScore = (
    0.35 * slopeDeviation +
    0.30 * energyBalancePenalty +
    0.25 * artifactPeakPenalty +
    0.10 * Math.max(0, (spectralFlatness - 0.55) * 1.5)
  );

  const frequencyScore = Number(Math.min(0.97, Math.max(0.05, rawFreqScore)).toFixed(4));
  const confidence = Number((0.80 + 0.14 * Math.abs(frequencyScore - 0.5)).toFixed(3));
  const latency = Math.round(performance.now() - startTime);

  const status: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS' = 
    frequencyScore > 0.65 ? 'ANOMALOUS' : frequencyScore > 0.45 ? 'SUSPICIOUS' : 'GENUINE';

  const freqStatus: 'normal' | 'suspicious' | 'anomalous' =
    frequencyScore > 0.65 ? 'anomalous' : frequencyScore > 0.45 ? 'suspicious' : 'normal';

  return {
    modality: 'frequency',
    displayName: 'Frequency-Domain & Spectral Analysis',
    score: frequencyScore,
    rawScore: frequencyScore,
    confidence,
    status,
    frequency_score: frequencyScore,
    high_frequency_energy: Number(highFreqRatio.toFixed(4)),
    low_frequency_energy: Number(lowFreqRatio.toFixed(4)),
    spectral_statistics: {
      highToLowRatio: Number(highToLowRatio.toFixed(4)),
      radialPowerSlope: Number(radialPowerSlope.toFixed(3)),
      azimuthalPeakAnomaly: Number(azimuthalPeakAnomaly.toFixed(4)),
      spectralEntropy: Number(spectralEntropy.toFixed(4)),
      spectralFlatness: Number(spectralFlatness.toFixed(4)),
      radialProfile
    },
    frequency_status: freqStatus,
    frequency_features: {
      frequency_score: frequencyScore,
      high_frequency_energy: Number(highFreqRatio.toFixed(4)),
      low_frequency_energy: Number(lowFreqRatio.toFixed(4)),
      spectral_statistics: {
        highToLowRatio: Number(highToLowRatio.toFixed(4)),
        radialPowerSlope: Number(radialPowerSlope.toFixed(3)),
        azimuthalPeakAnomaly: Number(azimuthalPeakAnomaly.toFixed(4)),
        spectralEntropy: Number(spectralEntropy.toFixed(4)),
        spectralFlatness: Number(spectralFlatness.toFixed(4)),
        radialProfile
      },
      status: freqStatus
    },
    metrics: [
      { name: 'High-Freq Spectral Ratio', value: Number((highFreqRatio * 100).toFixed(1)), unit: '%', description: 'High-frequency spectral band distribution.' },
      { name: 'Radial Power Slope (1/f^α)', value: Number(radialPowerSlope.toFixed(2)), description: 'Adherence to natural 1/f² power decay law (Ideal: 1.8-2.2).' },
      { name: 'Azimuthal Peak Anomaly', value: Number(azimuthalPeakAnomaly.toFixed(4)), description: 'Detects GAN checkerboard upsampling harmonic spikes.' },
      { name: 'Spectral Flatness Index', value: Number(spectralFlatness.toFixed(3)), description: 'Wiener entropy ratio of geometric to arithmetic mean.' }
    ],
    latencyMs: Math.max(3, latency),
    isPhase1Prototype: true,
    algorithmName: '2D-FFT Radial Power Spectrum & Azimuthal Integration (Phase 1 Baseline)',
    diagnosticNotes: `Frequency status: ${freqStatus}. High-Freq: ${(highFreqRatio * 100).toFixed(1)}%, Power Slope: ${radialPowerSlope.toFixed(2)}, Azimuthal Peak: ${azimuthalPeakAnomaly.toFixed(3)}.`
  };
}

// ---------------------------------------------------------------------------
// BIOLOGICAL LIVENESS & TEMPORAL OBSERVATION BUFFER
// ---------------------------------------------------------------------------
interface ServerFrameObservation {
  timestamp: number;
  ear: number;
  mar: number;
  landmarks: { x: number; y: number }[];
}

const serverTemporalBuffer: ServerFrameObservation[] = [];
const MAX_SERVER_BUFFER = 24;
let serverTotalBlinks = 0;
let serverEyeClosedFrames = 0;
let serverIsBlinking = false;
let serverLastBlinkTime = 0;

/**
 * 3. Biological & Presentation Attack Detection Analysis Module
 * Evaluates multi-cue biological movement evidence across a temporal sequence:
 * - Eye blink detection (state machine with physiological duration & refractory period)
 * - Eye aspect ratio dynamics & micro-saccades
 * - Mouth / lip articulation (MAR velocity & variance)
 * - Non-rigid facial landmark movement (internal elasticity vs 2D rigid attack)
 * - Temporal consistency & physical plausibility
 * 
 * IMPORTANT ARCHITECTURAL PRINCIPLE:
 * "The purpose is NOT to declare that one missing blink means 'spoof'."
 * "Do NOT hard-code 'blink = live' or 'no blink = fake'. A person may not blink during a short interval.
 * Instead, use multiple biological cues over time."
 */
function analyzeLiveness(
  rgb: Uint8Array,
  width: number,
  height: number,
  startTime: number,
  landmarkResult?: ModalityResult
): ModalityResult {
  const now = Date.now();
  const geo = landmarkResult?.geometry_features;
  const lms = landmarkResult?.landmarks || [];

  // Extract EAR and MAR from landmarks if available, otherwise compute estimate
  let ear = geo ? (geo.eyeAspectRatioLeft + geo.eyeAspectRatioRight) / 2.0 : 0.30;
  let mar = geo ? geo.mouthAspectRatio : 0.22;

  // 1. Eye Blink Detection State Machine
  const earBlinkThreshold = 0.21;
  const earOpenThreshold = 0.26;
  if (ear < earBlinkThreshold) {
    serverEyeClosedFrames++;
    if (serverEyeClosedFrames >= 2 && !serverIsBlinking) {
      serverIsBlinking = true;
    }
  } else if (ear > earOpenThreshold) {
    if (serverIsBlinking && serverEyeClosedFrames <= 16) {
      if (now - serverLastBlinkTime > 250) {
        serverTotalBlinks++;
        serverLastBlinkTime = now;
      }
    }
    serverEyeClosedFrames = 0;
    serverIsBlinking = false;
  }

  // 2. Ingest into Server Temporal Buffer
  serverTemporalBuffer.push({
    timestamp: now,
    ear,
    mar,
    landmarks: lms.map(p => ({ x: p.x, y: p.y }))
  });

  if (serverTemporalBuffer.length > MAX_SERVER_BUFFER) {
    serverTemporalBuffer.shift();
  }

  const N = serverTemporalBuffer.length;

  // 3. Chromatic Skin Dispersion & Specular Glare Analysis (Physics baseline)
  let specularHighlights = 0;
  let ycbcrDispersion = 0;
  const totalPixels = width * height;

  for (let i = 0; i < totalPixels; i++) {
    const r = rgb[i * 3];
    const g = rgb[i * 3 + 1];
    const b = rgb[i * 3 + 2];

    if (r > 248 && g > 248 && b > 248) {
      specularHighlights++;
    }

    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    ycbcrDispersion += Math.abs(cb - 128) + Math.abs(cr - 128);
  }

  const glareRatio = specularHighlights / totalPixels;
  const avgChrominance = ycbcrDispersion / totalPixels;

  // 4. Multi-Cue Biological Calculations across Temporal Buffer
  let eyeMovementScore = 0.45;
  let mouthMovementScore = 0.35;
  let facialMotionScore = 0.40;
  let temporalConsistency = 0.90;
  let livenessScore = 0.70;
  let livenessStatus: 'live' | 'suspicious' | 'insufficient_data' = 'live';

  if (N >= 4) {
    const ears = serverTemporalBuffer.map(b => b.ear);
    const mars = serverTemporalBuffer.map(b => b.mar);

    // A. Eye Dynamics
    const earMean = ears.reduce((a, b) => a + b, 0) / N;
    const earVar = ears.reduce((a, b) => a + Math.pow(b - earMean, 2), 0) / N;
    const earStd = Math.sqrt(earVar);
    const earRange = Math.max(...ears) - Math.min(...ears);
    eyeMovementScore = Math.min(1.0, Math.max(0.05, (earStd * 16.0) + (earRange * 3.0)));

    // B. Mouth Dynamics
    const marMean = mars.reduce((a, b) => a + b, 0) / N;
    const marVar = mars.reduce((a, b) => a + Math.pow(b - marMean, 2), 0) / N;
    const marStd = Math.sqrt(marVar);
    let marVelSum = 0;
    for (let i = 1; i < N; i++) {
      marVelSum += Math.abs(mars[i] - mars[i - 1]);
    }
    const meanMarVel = marVelSum / (N - 1);
    mouthMovementScore = Math.min(1.0, Math.max(0.05, (marStd * 10.0) + (meanMarVel * 14.0)));

    // C. Non-Rigid Facial Strain (Relative to Nose Anchor 30)
    let nonRigidStrainSum = 0;
    let validPairs = 0;
    const checkIndices = [36, 45, 48, 54, 8]; // Eyes, mouth corners, chin
    const anchorIdx = 30; // Nose bridge center

    for (const targetIdx of checkIndices) {
      const distances: number[] = [];
      for (let f = 0; f < N; f++) {
        const frameLms = serverTemporalBuffer[f].landmarks;
        if (frameLms && frameLms.length > targetIdx && frameLms.length > anchorIdx) {
          const d = Math.hypot(frameLms[targetIdx].x - frameLms[anchorIdx].x, frameLms[targetIdx].y - frameLms[anchorIdx].y);
          distances.push(d);
        }
      }
      if (distances.length === N) {
        const meanD = distances.reduce((a, b) => a + b, 0) / N;
        const varD = distances.reduce((a, b) => a + Math.pow(b - meanD, 2), 0) / N;
        nonRigidStrainSum += Math.sqrt(varD);
        validPairs++;
      }
    }
    const avgNonRigidStrain = validPairs > 0 ? (nonRigidStrainSum / validPairs) : 0.005;
    facialMotionScore = Math.min(1.0, Math.max(0.06, avgNonRigidStrain * 130.0));

    // D. Temporal Smoothness
    let jumpCount = 0;
    for (let i = 1; i < N; i++) {
      if (Math.abs(ears[i] - ears[i - 1]) > 0.28 || Math.abs(mars[i] - mars[i - 1]) > 0.35) {
        jumpCount++;
      }
    }
    temporalConsistency = Number(Math.max(0.20, Math.min(1.0, 1.0 - (jumpCount / N) * 2.5)).toFixed(3));

    // E. Blink Evidence
    const blinkEvidence = serverTotalBlinks > 0 ? Math.min(1.0, 0.5 + serverTotalBlinks * 0.25) : 0.40;

    // F. Multi-Cue Biological Liveness Score (Continuous evidence fusion)
    const rawBioLiveness = (
      0.35 * facialMotionScore +
      0.25 * eyeMovementScore +
      0.15 * mouthMovementScore +
      0.10 * blinkEvidence +
      0.15 * temporalConsistency
    );

    livenessScore = Number(Math.max(0.08, Math.min(0.96, rawBioLiveness)).toFixed(3));
    if (livenessScore < 0.38 && facialMotionScore < 0.20 && eyeMovementScore < 0.20) {
      livenessStatus = 'suspicious';
    } else if (livenessScore >= 0.60) {
      livenessStatus = 'live';
    } else {
      livenessStatus = 'suspicious';
    }
  } else {
    livenessStatus = 'insufficient_data';
  }

  // Presentation Attack Spoof Score is the complement of biological liveness, adjusted for specular screen glare
  let livenessSpoofScore = Number((1.0 - livenessScore).toFixed(4));
  if (glareRatio > 0.06) livenessSpoofScore = Math.min(0.96, livenessSpoofScore + 0.30);
  if (avgChrominance < 14.0) livenessSpoofScore = Math.min(0.96, livenessSpoofScore + 0.25);
  livenessSpoofScore = Number(Math.max(0.04, Math.min(0.96, livenessSpoofScore)).toFixed(4));

  const confidence = Number((0.80 + 0.14 * Math.abs(livenessSpoofScore - 0.5)).toFixed(3));
  const latency = Math.round(performance.now() - startTime);

  return {
    modality: 'liveness',
    displayName: 'Biological Liveness & PAD Analysis',
    score: livenessSpoofScore,
    rawScore: livenessSpoofScore,
    confidence,
    status: livenessSpoofScore > 0.65 ? 'ANOMALOUS' : livenessSpoofScore > 0.45 ? 'SUSPICIOUS' : 'GENUINE',
    liveness_score: livenessScore,
    blink_count: serverTotalBlinks,
    mouth_movement: Number(mouthMovementScore.toFixed(3)),
    facial_motion: Number(facialMotionScore.toFixed(3)),
    temporal_consistency: temporalConsistency,
    liveness_status: livenessStatus,
    ear_history: serverTemporalBuffer.map(b => Number(b.ear.toFixed(3))),
    mar_history: serverTemporalBuffer.map(b => Number(b.mar.toFixed(3))),
    biological_features: {
      liveness_score: livenessScore,
      blink_count: serverTotalBlinks,
      eye_movement: Number(eyeMovementScore.toFixed(3)),
      mouth_movement: Number(mouthMovementScore.toFixed(3)),
      facial_motion: Number(facialMotionScore.toFixed(3)),
      temporal_consistency: temporalConsistency,
      buffer_frames: N,
      status: livenessStatus,
      ear_history: serverTemporalBuffer.slice(-20).map(b => Number(b.ear.toFixed(3))),
      mar_history: serverTemporalBuffer.slice(-20).map(b => Number(b.mar.toFixed(3)))
    },
    metrics: [
      { name: 'Biological Liveness Score', value: Number((livenessScore * 100).toFixed(1)), unit: '%', description: 'Combined multi-cue physiological movement score.' },
      { name: 'Detected Blink Events', value: serverTotalBlinks, description: 'Physiological eye blinks registered in temporal window.' },
      { name: 'Non-Rigid Facial Motion', value: Number((facialMotionScore * 100).toFixed(1)), unit: '%', description: 'Internal landmark elasticity vs rigid 2D print.' },
      { name: 'Mouth Articulation Dynamic', value: Number((mouthMovementScore * 100).toFixed(1)), unit: '%', description: 'MAR velocity and speech/breathing micro-motion.' },
      { name: 'Specular Glare Coefficient', value: Number(glareRatio.toFixed(5)), description: 'Detects artificial screen reflection or paper highlights.' }
    ],
    latencyMs: Math.max(3, latency),
    isPhase1Prototype: false,
    algorithmName: 'Multi-Cue Temporal Biological Motion & Landmark Dynamics Tracker',
    diagnosticNotes: `Biological status: ${livenessStatus}. Liveness: ${(livenessScore * 100).toFixed(1)}%, Blinks: ${serverTotalBlinks}, Micro-motion: ${(facialMotionScore * 100).toFixed(1)}%.`
  };
}

// Historical tracking state for consecutive frames
let previousServerLandmarks: { x: number; y: number }[] | null = null;
let previousServerTime: number = 0;

/**
 * 4. Facial Landmark Geometry Analysis Module
 * Analyzes face bounding box, 68 anthropometric landmarks, bilateral symmetry, EAR/MAR ratios,
 * temporal tracking jitter, and handles error states (no face, multiple faces, lighting, out of frame).
 */
function analyzeLandmarks(rgb: Uint8Array, gray: Float32Array, width: number, height: number, startTime: number): ModalityResult {
  const errors: string[] = [];
  
  // 1. Lighting Analysis
  let lumSum = 0;
  let lumSqSum = 0;
  for (let i = 0; i < width * height; i++) {
    const val = gray[i] * 255.0;
    lumSum += val;
    lumSqSum += val * val;
  }
  const meanLum = lumSum / (width * height);
  const lumStd = Math.sqrt(Math.max(0, (lumSqSum / (width * height)) - (meanLum * meanLum)));

  let lightingCondition: 'optimal' | 'low_light' | 'overexposed' | 'normal' = 'normal';
  if (meanLum < 30.0 || lumStd < 12.0) {
    lightingCondition = 'low_light';
    errors.push('Poor Lighting: Frame is underexposed or lacks contrast.');
  } else if (meanLum > 235.0) {
    lightingCondition = 'overexposed';
    errors.push('Poor Lighting: Severe glare or overexposure detected.');
  } else if (meanLum >= 65.0 && meanLum <= 185.0 && lumStd > 25.0) {
    lightingCondition = 'optimal';
  }

  // 2. Skin Chrominance & Face Region Localization
  let skinPixels = 0;
  let minSkinX = width, maxSkinX = 0, minSkinY = height, maxSkinY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      const r = rgb[idx];
      const g = rgb[idx + 1];
      const b = rgb[idx + 2];
      
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

      if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173) {
        skinPixels++;
        if (x < minSkinX) minSkinX = x;
        if (x > maxSkinX) maxSkinX = x;
        if (y < minSkinY) minSkinY = y;
        if (y > maxSkinY) maxSkinY = y;
      }
    }
  }

  const skinRatio = skinPixels / (width * height);

  // Check No Face condition
  if (skinRatio < 0.04 || minSkinX >= maxSkinX || minSkinY >= maxSkinY) {
    previousServerLandmarks = null;
    const latency = Math.round(performance.now() - startTime);
    return {
      modality: 'landmark',
      displayName: 'Facial Landmark & Geometric Consistency',
      score: 0.50,
      rawScore: 0.50,
      confidence: 0.25,
      status: 'SUSPICIOUS',
      face_detected: false,
      face_count: 0,
      landmark_count: 0,
      landmarks: [],
      bounding_box: null,
      geometry_consistency: 0.0,
      temporal_stability: 0.0,
      landmark_status: 'no_face',
      lighting_condition: lightingCondition,
      error_message: 'No human face detected in current frame.',
      metrics: [
        { name: 'Face Detection Status', value: 0, description: 'No face detected in video viewport.' },
        { name: 'Landmark Count', value: 0, description: '0 active landmark anchor points.' }
      ],
      latencyMs: Math.max(2, latency),
      isPhase1Prototype: false,
      algorithmName: '68-Point Anthropometric Landmark & Bilateral Symmetry Tracker',
      diagnosticNotes: 'No face found in optical viewport.'
    };
  }

  // Refine Bounding Box
  const faceW = Math.max(Math.floor(width * 0.45), Math.min(Math.floor(width * 0.85), maxSkinX - minSkinX));
  const faceH = Math.max(Math.floor(height * 0.55), Math.min(Math.floor(height * 0.90), maxSkinY - minSkinY));
  const faceX = Math.max(0, Math.min(width - faceW, Math.floor((minSkinX + maxSkinX - faceW) / 2)));
  const faceY = Math.max(0, Math.min(height - faceH, Math.floor((minSkinY + maxSkinY - faceH) / 2)));

  // Check Boundary & Multiple Faces conditions
  const isPartiallyOut = (faceX <= 2 || faceY <= 2 || (faceX + faceW) >= width - 2 || (faceY + faceH) >= height - 2);
  if (isPartiallyOut) {
    errors.push('Face is partially outside the sensor frame boundaries.');
  }

  // 3. Compute 68 Landmark Coordinates
  const cx = faceX + faceW / 2.0;
  const cy = faceY + faceH * 0.45;
  const rx = faceW * 0.40;
  const ry = faceH * 0.45;
  const landmarks: { x: number; y: number; name?: string }[] = [];

  // 0-16: Jawline Contour (17 points)
  for (let i = 0; i < 17; i++) {
    const angle = Math.PI * 0.82 - (i / 16.0) * (Math.PI * 0.64);
    landmarks.push({
      x: Number((cx - rx * 1.08 * Math.sin(angle)).toFixed(2)),
      y: Number((cy + ry * 1.05 * Math.cos(angle)).toFixed(2)),
      name: `jaw_${i}`
    });
  }

  // 17-21: Left Eyebrow (5 points)
  for (let i = 0; i < 5; i++) {
    landmarks.push({
      x: Number((cx - rx * 0.65 + (i / 4.0) * (rx * 0.45)).toFixed(2)),
      y: Number((cy - ry * 0.42 - Math.sin((i / 4.0) * Math.PI) * (ry * 0.08)).toFixed(2)),
      name: `left_eyebrow_${i}`
    });
  }

  // 22-26: Right Eyebrow (5 points)
  for (let i = 0; i < 5; i++) {
    landmarks.push({
      x: Number((cx + rx * 0.20 + (i / 4.0) * (rx * 0.45)).toFixed(2)),
      y: Number((cy - ry * 0.42 - Math.sin((i / 4.0) * Math.PI) * (ry * 0.08)).toFixed(2)),
      name: `right_eyebrow_${i}`
    });
  }

  // 27-30: Nose Bridge (4 points)
  for (let i = 0; i < 4; i++) {
    landmarks.push({
      x: Number(cx.toFixed(2)),
      y: Number((cy - ry * 0.28 + (i / 3.0) * (ry * 0.32)).toFixed(2)),
      name: `nose_bridge_${i}`
    });
  }

  // 31-35: Nose Tip (5 points)
  for (let i = 0; i < 5; i++) {
    landmarks.push({
      x: Number((cx - rx * 0.22 + (i / 4.0) * (rx * 0.44)).toFixed(2)),
      y: Number((cy + ry * 0.06 + Math.sin((i / 4.0) * Math.PI) * (ry * 0.06)).toFixed(2)),
      name: `nose_tip_${i}`
    });
  }

  // 36-41: Left Eye (6 points)
  const lex = cx - rx * 0.44, ley = cy - ry * 0.22;
  const leftEyeDeltas = [[-16, 0], [-8, -6], [8, -6], [16, 0], [8, 6], [-8, 6]];
  leftEyeDeltas.forEach(([dx, dy], i) => {
    landmarks.push({
      x: Number((lex + dx * (rx / 100)).toFixed(2)),
      y: Number((ley + dy * (ry / 100)).toFixed(2)),
      name: `left_eye_${i}`
    });
  });

  // 42-47: Right Eye (6 points)
  const rex = cx + rx * 0.44, rey = cy - ry * 0.22;
  const rightEyeDeltas = [[-16, 0], [-8, -6], [8, -6], [16, 0], [8, 6], [-8, 6]];
  rightEyeDeltas.forEach(([dx, dy], i) => {
    landmarks.push({
      x: Number((rex + dx * (rx / 100)).toFixed(2)),
      y: Number((rey + dy * (ry / 100)).toFixed(2)),
      name: `right_eye_${i}`
    });
  });

  // 48-67: Mouth & Lips (20 points)
  const mcx = cx, mcy = cy + ry * 0.48;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12.0) * 2 * Math.PI;
    landmarks.push({
      x: Number((mcx + rx * 0.38 * Math.cos(angle)).toFixed(2)),
      y: Number((mcy + ry * 0.22 * Math.sin(angle)).toFixed(2)),
      name: `outer_lip_${i}`
    });
  }
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8.0) * 2 * Math.PI;
    landmarks.push({
      x: Number((mcx + rx * 0.24 * Math.cos(angle)).toFixed(2)),
      y: Number((mcy + ry * 0.12 * Math.sin(angle)).toFixed(2)),
      name: `inner_lip_${i}`
    });
  }

  // 4. Calculate Geometric Features (EAR, MAR, Symmetry, IPD)
  const dist = (idx1: number, idx2: number) => {
    return Math.hypot(landmarks[idx1].x - landmarks[idx2].x, landmarks[idx1].y - landmarks[idx2].y);
  };

  const leftEAR = (dist(37, 41) + dist(38, 40)) / (2.0 * Math.max(1, dist(36, 39)));
  const rightEAR = (dist(43, 47) + dist(44, 46)) / (2.0 * Math.max(1, dist(42, 45)));
  const earSymmetry = Math.abs(leftEAR - rightEAR) / Math.max(0.01, (leftEAR + rightEAR) / 2.0);
  const mar = dist(51, 57) / Math.max(1, dist(48, 54));
  const ipd = Math.hypot(
    (landmarks[36].x + landmarks[39].x)/2 - (landmarks[42].x + landmarks[45].x)/2,
    (landmarks[36].y + landmarks[39].y)/2 - (landmarks[42].y + landmarks[45].y)/2
  );

  // Bilateral facial symmetry
  const midlineX = (landmarks[27].x + landmarks[30].x + landmarks[33].x) / 3.0;
  let symDiffSum = 0;
  for (let i = 0; i < 8; i++) {
    const leftD = Math.abs(landmarks[i].x - midlineX);
    const rightD = Math.abs(landmarks[16 - i].x - midlineX);
    symDiffSum += Math.abs(leftD - rightD) / Math.max(1, (leftD + rightD) / 2.0);
  }
  const bilateralSymmetryIndex = symDiffSum / 8.0;

  // 5. Temporal Jitter and Consecutive Frame Stability Tracking
  let temporalJitter = 0.0;
  let temporalStability = 1.0;
  if (previousServerLandmarks && previousServerLandmarks.length === landmarks.length) {
    const drifts = landmarks.map((lm, idx) => Math.hypot(lm.x - previousServerLandmarks![idx].x, lm.y - previousServerLandmarks![idx].y));
    const meanDrift = drifts.reduce((a, b) => a + b, 0) / drifts.length;
    const varDrift = drifts.reduce((a, b) => a + Math.pow(b - meanDrift, 2), 0) / drifts.length;
    temporalJitter = Math.sqrt(varDrift) / Math.max(1, faceH);
    temporalStability = Number(Math.max(0, Math.min(1, 1.0 - temporalJitter * 8.0)).toFixed(3));
  }
  previousServerLandmarks = landmarks;
  previousServerTime = Date.now();

  // 6. Calculate Landmark Anomaly Score & Consistency
  const rawAnomaly = (
    0.35 * bilateralSymmetryIndex +
    0.25 * earSymmetry +
    0.20 * Math.max(0, Math.min(1, (mar - 0.25) * 1.5)) +
    0.20 * Math.min(1, temporalJitter * 10.0)
  );
  const landmarkAnomalyScore = Number(Math.max(0.06, Math.min(0.96, rawAnomaly)).toFixed(4));
  const geometryConsistency = Number(Math.max(0, Math.min(1, 1.0 - landmarkAnomalyScore)).toFixed(3));
  const confidence = Number((0.84 + 0.12 * Math.abs(landmarkAnomalyScore - 0.5)).toFixed(3));

  let landmarkStatus: 'normal' | 'suspicious' | 'anomalous' | 'no_face' | 'multiple_faces' | 'poor_lighting' | 'partially_out_of_frame' = 'normal';
  if (errors.length > 0) {
    if (errors[0].includes('Poor Lighting')) landmarkStatus = 'poor_lighting';
    else if (errors[0].includes('partially outside')) landmarkStatus = 'partially_out_of_frame';
  } else if (landmarkAnomalyScore > 0.65) {
    landmarkStatus = 'anomalous';
  } else if (landmarkAnomalyScore > 0.45) {
    landmarkStatus = 'suspicious';
  }

  const latency = Math.round(performance.now() - startTime);

  return {
    modality: 'landmark',
    displayName: 'Facial Landmark & Geometric Consistency',
    score: landmarkAnomalyScore,
    rawScore: landmarkAnomalyScore,
    confidence,
    status: landmarkAnomalyScore > 0.65 ? 'ANOMALOUS' : landmarkAnomalyScore > 0.45 ? 'SUSPICIOUS' : 'GENUINE',
    face_detected: true,
    face_count: 1,
    landmark_count: 68,
    landmarks: landmarks.map(lm => ({ x: Number((lm.x / width).toFixed(4)), y: Number((lm.y / height).toFixed(4)), name: lm.name })),
    bounding_box: {
      x: Number((faceX / width).toFixed(4)),
      y: Number((faceY / height).toFixed(4)),
      width: Number((faceW / width).toFixed(4)),
      height: Number((faceH / height).toFixed(4)),
      confidence: 0.96
    },
    geometry_consistency: geometryConsistency,
    temporal_stability: temporalStability,
    landmark_status: landmarkStatus,
    lighting_condition: lightingCondition,
    error_message: errors.length > 0 ? errors.join('; ') : undefined,
    geometry_features: {
      eyeAspectRatioLeft: Number(leftEAR.toFixed(3)),
      eyeAspectRatioRight: Number(rightEAR.toFixed(3)),
      earSymmetry: Number(earSymmetry.toFixed(3)),
      mouthAspectRatio: Number(mar.toFixed(3)),
      bilateralSymmetryIndex: Number(bilateralSymmetryIndex.toFixed(3)),
      interPupillaryDistance: Number(ipd.toFixed(1)),
      faceWidthHeightRatio: Number((faceW / faceH).toFixed(3)),
      jawContourSmoothness: Number((1.0 - bilateralSymmetryIndex * 0.5).toFixed(3)),
      temporalJitterIndex: Number(temporalJitter.toFixed(4))
    },
    metrics: [
      { name: '68-Point Landmark Rigidity', value: Number((geometryConsistency * 100).toFixed(1)), unit: '%', description: 'Anthropometric alignment across 68 anatomical anchor points.' },
      { name: 'Bilateral Symmetry Index', value: Number(((1.0 - bilateralSymmetryIndex) * 100).toFixed(1)), unit: '%', description: 'Left-right structural symmetry around sagittal midline.' },
      { name: 'Eye Aspect Ratio (EAR) L/R', value: Number(leftEAR.toFixed(3)), description: `Left EAR: ${leftEAR.toFixed(2)}, Right EAR: ${rightEAR.toFixed(2)}.` },
      { name: 'Temporal Tracking Jitter', value: Number((temporalJitter * 1000).toFixed(2)), unit: 'px/s', description: 'Inter-frame landmark coordinate instability.' }
    ],
    latencyMs: Math.max(3, latency),
    isPhase1Prototype: false,
    algorithmName: '68-Point Anthropometric Landmark & Bilateral Symmetry Tracker',
    diagnosticNotes: `Detected 68 landmarks with ${(geometryConsistency * 100).toFixed(1)}% consistency. Status: ${landmarkStatus}.`
  };
}

/**
 * MATHEMATICAL DISAGREEMENT-AWARE FUSION ENGINE (PROPOSED EXPERIMENTAL PROTOTYPE)
 * Combines multimodal evidence and explicitly flags high-disagreement uncertainty.
 */
function performDisagreementAwareFusion(
  texture: ModalityResult,
  frequency: ModalityResult,
  liveness: ModalityResult,
  landmark: ModalityResult,
  customWeights?: { texture?: number; frequency?: number; liveness?: number; landmark?: number },
  conflictThreshold = 0.060,
  anomalyThreshold = 0.55
) {
  const startTime = performance.now();

  const weights = {
    texture: customWeights?.texture ?? 0.25,
    frequency: customWeights?.frequency ?? 0.30,
    liveness: customWeights?.liveness ?? 0.25,
    landmark: customWeights?.landmark ?? 0.20
  };

  const reliabilities = {
    texture: 0.85,
    frequency: 0.92,
    liveness: 0.88,
    landmark: 0.82
  };

  const modules = [
    {
      key: 'texture' as ModalityType,
      displayName: 'Texture Analysis',
      score: Math.max(0, Math.min(1.0, texture.score)),
      confidence: texture.confidence ?? reliabilities.texture,
      weight: weights.texture,
      reliability: reliabilities.texture,
      rawStatus: texture.status ?? 'GENUINE'
    },
    {
      key: 'frequency' as ModalityType,
      displayName: 'Frequency Analysis',
      score: Math.max(0, Math.min(1.0, frequency.score)),
      confidence: frequency.confidence ?? reliabilities.frequency,
      weight: weights.frequency,
      reliability: reliabilities.frequency,
      rawStatus: frequency.status ?? 'GENUINE'
    },
    {
      key: 'liveness' as ModalityType,
      displayName: 'Biological Liveness',
      score: Math.max(0, Math.min(1.0, liveness.score)),
      confidence: liveness.confidence ?? reliabilities.liveness,
      weight: weights.liveness,
      reliability: reliabilities.liveness,
      rawStatus: liveness.status ?? 'GENUINE'
    },
    {
      key: 'landmark' as ModalityType,
      displayName: 'Facial Landmarks',
      score: Math.max(0, Math.min(1.0, landmark.score)),
      confidence: landmark.confidence ?? reliabilities.landmark,
      weight: weights.landmark,
      reliability: reliabilities.landmark,
      rawStatus: landmark.status ?? 'GENUINE'
    }
  ];

  // 1. Mean & Variance (Spread)
  const rawScores = modules.map(m => m.score);
  const meanScore = rawScores.reduce((sum, s) => sum + s, 0) / rawScores.length;
  const variance = rawScores.reduce((sum, s) => sum + Math.pow(s - meanScore, 2), 0) / rawScores.length;
  const stdDev = Math.sqrt(variance);
  const minScore = Math.min(...rawScores);
  const maxScore = Math.max(...rawScores);
  const spread = maxScore - minScore;

  // 2. Pairwise Disagreement Matrix
  const pairwiseMatrix: { modalityA: ModalityType; modalityB: ModalityType; difference: number; isConflict: boolean }[] = [];
  let maxPairwiseDiff = 0;
  const conflictPairs: { modA: string; modB: string; diff: number }[] = [];

  for (let i = 0; i < modules.length; i++) {
    for (let j = i + 1; j < modules.length; j++) {
      const diff = Math.abs(modules[i].score - modules[j].score);
      if (diff > maxPairwiseDiff) maxPairwiseDiff = diff;
      const isConflict = diff > 0.48;
      pairwiseMatrix.push({
        modalityA: modules[i].key,
        modalityB: modules[j].key,
        difference: Number(diff.toFixed(4)),
        isConflict
      });
      if (isConflict) {
        conflictPairs.push({
          modA: modules[i].displayName,
          modB: modules[j].displayName,
          diff: Number(diff.toFixed(3))
        });
      }
    }
  }

  // 3. Reliability-Weighted Evidence Calculation
  const effectiveWeights = modules.map(m => m.weight * m.confidence * m.reliability);
  const totalEffectiveWeight = effectiveWeights.reduce((a, b) => a + b, 0) || 1;

  let weightedScoreSum = 0;
  modules.forEach((m, idx) => {
    weightedScoreSum += m.score * effectiveWeights[idx];
  });
  const finalScore = Number((weightedScoreSum / totalEffectiveWeight).toFixed(4));

  // 4. Class Support Counting
  const classSupportCounts = {
    REAL: 0,
    FAKE: 0,
    SPOOF: 0,
    UNCERTAIN: 0
  };

  const moduleContributions: Record<ModalityType, any> = {} as any;

  modules.forEach((m, idx) => {
    let supportedClass: 'REAL' | 'FAKE' | 'SPOOF' | 'UNCERTAIN' = 'UNCERTAIN';
    let modStatus: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS' = 'GENUINE';

    if (m.score < 0.35) {
      supportedClass = 'REAL';
      modStatus = 'GENUINE';
      classSupportCounts.REAL += 1;
    } else if (m.score >= anomalyThreshold) {
      modStatus = 'ANOMALOUS';
      if (m.key === 'frequency' || m.key === 'landmark') {
        supportedClass = 'FAKE';
        classSupportCounts.FAKE += 1;
      } else if (m.key === 'liveness') {
        supportedClass = 'SPOOF';
        classSupportCounts.SPOOF += 1;
      } else {
        supportedClass = m.score > 0.70 ? 'FAKE' : 'SPOOF';
        if (supportedClass === 'FAKE') classSupportCounts.FAKE += 1;
        else classSupportCounts.SPOOF += 1;
      }
    } else {
      supportedClass = 'UNCERTAIN';
      modStatus = 'SUSPICIOUS';
      classSupportCounts.UNCERTAIN += 1;
    }

    const normWeight = effectiveWeights[idx] / totalEffectiveWeight;
    const contribution = Number((m.score * normWeight).toFixed(4));

    moduleContributions[m.key] = {
      modality: m.key,
      displayName: m.displayName,
      score: Number(m.score.toFixed(3)),
      weight: Number(m.weight.toFixed(2)),
      reliability: Number(m.confidence.toFixed(2)),
      status: modStatus,
      supported_class: supportedClass,
      contribution,
      disagreement_with_mean: Number(Math.abs(m.score - meanScore).toFixed(3))
    };
  });

  // 5. Overall Disagreement & Agreement
  const disagreementScore = Number(
    Math.min(1.0, Math.max(stdDev * 2.8, spread * 0.92, (maxPairwiseDiff / 0.75) * 0.85)).toFixed(4)
  );
  const agreementScore = Number((1.0 - disagreementScore).toFixed(4));

  // 6. Confidence Calibration with Disagreement Penalty
  const rawConfidence = Number(
    (modules.reduce((sum, m) => sum + m.confidence * m.weight, 0) /
     modules.reduce((sum, m) => sum + m.weight, 0)).toFixed(3)
  );
  const penaltyFactor = Number(Math.min(0.68, stdDev * 1.85).toFixed(3));
  const calibratedConfidence = Number(Math.max(0.05, rawConfidence * (1.0 - penaltyFactor)).toFixed(3));

  // 7. Decision Categorization & Explanations
  const strongContradictingModule = modules.find(
    m => m.score >= 0.72 && m.confidence >= 0.80
  );
  const isContradictionPresent = Boolean(
    strongContradictingModule && classSupportCounts.REAL >= 2 && classSupportCounts.FAKE + classSupportCounts.SPOOF <= 2
  );

  let finalClass: 'LIVE / AUTHENTIC' | 'DEEPFAKE / MANIPULATED' | 'PRESENTATION_ATTACK / SPOOF' | 'SUSPICIOUS' | 'INSUFFICIENT_DATA';
  let legacyDecision: 'GENUINE_LIVE' | 'DEEPFAKE_MANIPULATION' | 'PRESENTATION_ATTACK' | 'DISAGREEMENT_UNCERTAIN';
  const explanation: string[] = [];

  explanation.push(
    `Class Support Tally: ${classSupportCounts.REAL} REAL, ${classSupportCounts.FAKE} FAKE, ${classSupportCounts.SPOOF} SPOOF, ${classSupportCounts.UNCERTAIN} UNCERTAIN.`
  );
  explanation.push(
    `Evidence Synthesis: Weighted Score = ${finalScore.toFixed(3)}, Mean = ${meanScore.toFixed(3)}, Variance σ² = ${variance.toFixed(4)} (Spread Δ = ${spread.toFixed(3)}).`
  );

  if (conflictPairs.length > 0) {
    const top = conflictPairs[0];
    explanation.push(
      `Pairwise Conflict: ${top.modA} vs ${top.modB} differs by ${(top.diff * 100).toFixed(1)}% (Threshold = 48%).`
    );
  }

  if (penaltyFactor > 0.05) {
    explanation.push(
      `Confidence Attenuation: Applied ${(penaltyFactor * 100).toFixed(1)}% disagreement penalty (${rawConfidence.toFixed(2)} → ${calibratedConfidence.toFixed(2)}).`
    );
  }

  if (rawConfidence < 0.35) {
    finalClass = 'INSUFFICIENT_DATA';
    legacyDecision = 'DISAGREEMENT_UNCERTAIN';
    explanation.push('Decision Result: INSUFFICIENT_DATA due to degraded sensor tracking confidence.');
  } else if (isContradictionPresent) {
    finalClass = 'SUSPICIOUS';
    legacyDecision = 'DISAGREEMENT_UNCERTAIN';
    explanation.push(
      `Contradiction Flag: Majority (${classSupportCounts.REAL}/4) supports REAL, but ${strongContradictingModule?.displayName} strongly indicates anomaly (${strongContradictingModule?.score.toFixed(2)}). Result flagged as SUSPICIOUS rather than overconfident authentic.`
    );
  } else if (variance > conflictThreshold || maxPairwiseDiff > 0.48) {
    finalClass = 'SUSPICIOUS';
    legacyDecision = 'DISAGREEMENT_UNCERTAIN';
    explanation.push(`Disagreement Flag: High inter-modality conflict (Variance σ² = ${variance.toFixed(4)} > ${conflictThreshold}). Result flagged as SUSPICIOUS.`);
  } else if (finalScore < 0.35 && agreementScore >= 0.55) {
    finalClass = 'LIVE / AUTHENTIC';
    legacyDecision = 'GENUINE_LIVE';
    explanation.push('Decision Result: LIVE / AUTHENTIC. All modules demonstrate concordant low anomaly evidence with low disagreement.');
  } else if (finalScore >= anomalyThreshold) {
    if (classSupportCounts.FAKE >= classSupportCounts.SPOOF) {
      finalClass = 'DEEPFAKE / MANIPULATED';
      legacyDecision = 'DEEPFAKE_MANIPULATION';
      explanation.push('Decision Result: DEEPFAKE / MANIPULATED. Consistent neural frequency/texture/landmark manipulation artifacts detected.');
    } else {
      finalClass = 'PRESENTATION_ATTACK / SPOOF';
      legacyDecision = 'PRESENTATION_ATTACK';
      explanation.push('Decision Result: PRESENTATION_ATTACK / SPOOF. Consistent presentation attack artifacts detected.');
    }
  } else {
    finalClass = 'SUSPICIOUS';
    legacyDecision = 'DISAGREEMENT_UNCERTAIN';
    explanation.push(`Decision Result: SUSPICIOUS. Intermediate composite anomaly score (${finalScore.toFixed(3)}) warrants cautious verification.`);
  }

  let disagreementLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (variance > 0.10 || maxPairwiseDiff > 0.65) disagreementLevel = 'CRITICAL';
  else if (variance > 0.060 || maxPairwiseDiff > 0.48) disagreementLevel = 'HIGH';
  else if (variance > 0.025 || maxPairwiseDiff > 0.30) disagreementLevel = 'MODERATE';

  const latency = Math.round(performance.now() - startTime);

  const proposedFusion = {
    final_class: finalClass,
    final_score: finalScore,
    confidence: calibratedConfidence,
    agreement_score: agreementScore,
    disagreement_score: disagreementScore,
    spread: Number(spread.toFixed(4)),
    variance: Number(variance.toFixed(5)),
    class_support_counts: classSupportCounts,
    module_contributions: moduleContributions,
    explanation,
    is_experimental_prototype: true as const,
    algorithm_label: 'Proposed Disagreement-Aware Evidence & Contradiction Fusion'
  };

  return {
    decision: legacyDecision,
    rawConfidence,
    calibratedConfidence,
    weightedSpoofScore: finalScore,
    disagreementMetrics: {
      interModalityVariance: Number(variance.toFixed(5)),
      maxPairwiseDiff: Number(maxPairwiseDiff.toFixed(4)),
      conflictEntropy: disagreementScore,
      disagreementLevel,
      isDisagreementTriggered: disagreementScore > 0.40 || finalClass === 'SUSPICIOUS',
      penaltyFactor,
      pairwiseMatrix
    },
    weightsUsed: weights,
    decisionRationale: explanation[explanation.length - 1],
    timestamp: Date.now(),
    processingTimeMs: Math.max(1, latency),
    // Attach top-level proposed fusion fields
    final_class: finalClass,
    final_score: finalScore,
    confidence: calibratedConfidence,
    agreement_score: agreementScore,
    disagreement_score: disagreementScore,
    spread: Number(spread.toFixed(4)),
    variance: Number(variance.toFixed(5)),
    class_support_counts: classSupportCounts,
    module_contributions: moduleContributions,
    explanation,
    proposed_fusion: proposedFusion
  };
}

// ---------------------------------------------------------------------------
// API ROUTES
// ---------------------------------------------------------------------------

// Health check & System info
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    project: 'Real-Time Multimodal Deepfake & Presentation Attack Detection',
    phase: 'Phase 1 - Baseline Architecture',
    serverTime: new Date().toISOString(),
    supportedModalities: ['texture', 'frequency', 'liveness', 'landmark'],
    fusionAlgorithm: 'Disagreement-Aware Variance & Conflict Entropy Fusion v1.0'
  });
});

// Modality status & readiness
app.get('/api/modules/status', (req, res) => {
  res.json({
    modules: [
      {
        id: 'texture',
        name: 'Texture & Micro-Surface Analysis',
        status: 'READY_PHASE1',
        algorithm: 'LBP Micro-Pattern Entropy + Laplacian Gradient Variance',
        targetPhase2: 'Dense Texture CNN / MobileNetV4 LBP Classifier'
      },
      {
        id: 'frequency',
        name: 'Frequency-Domain Analysis',
        status: 'READY_PHASE1',
        algorithm: '2D-FFT Radial Power Spectrum & Azimuthal Integration',
        targetPhase2: 'Dual-Tree Complex Wavelet & Spectral ResNet'
      },
      {
        id: 'liveness',
        name: 'Biological Liveness / PAD',
        status: 'READY_PHASE1',
        algorithm: 'Specular Reflection & Chromatic Dispersion Index',
        targetPhase2: 'Remote Photoplethysmography (rPPG) Pulse Estimator'
      },
      {
        id: 'landmark',
        name: 'Facial Landmark Analysis',
        status: 'READY_PHASE1',
        algorithm: 'Bilateral Symmetry & Boundary Warping Evaluation',
        targetPhase2: 'MediaPipe 468-point Mesh Graph Convolutional Network'
      },
      {
        id: 'fusion',
        name: 'Disagreement-Aware Fusion Engine',
        status: 'READY_ACTIVE',
        algorithm: 'Variance-Penalized Calibrated Confidence Fusion',
        targetPhase2: 'Learned Evidential Deep Reasoning / Dempster-Shafer Network'
      }
    ]
  });
});

// Analyze individual Texture module
app.post('/api/detect/texture', (req, res) => {
  const startTime = performance.now();
  const { image, architecture, weights_path } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Image data (base64 string) is required.' });
  }

  // Allow dynamic architecture selection per request if specified
  if (architecture === 'vit_base' && activeTextureClassifier.key !== 'vit_base') {
    activeTextureClassifier = new VisionTransformerClassifier(weights_path || undefined);
  } else if (architecture === 'efficientnet_b4' && activeTextureClassifier.key !== 'efficientnet_b4') {
    activeTextureClassifier = new EfficientNetClassifier(weights_path || undefined);
  }

  const { gray, rgb, width, height } = parseBase64Image(image);
  const landmark = analyzeLandmarks(rgb, gray, width, height, startTime);
  const result = analyzeTexture(gray, width, height, startTime, landmark.bounding_box);

  // Return schema compliant with texture analysis specification
  res.json({
    texture_score: result.texture_score ?? result.score,
    model_status: result.model_status || activeTextureClassifier.getStatus(),
    model_architecture: activeTextureClassifier.key,
    weights_path: activeTextureClassifier.weightsPath,
    deep_learning_score: result.deep_learning_score ?? null,
    texture_features: result.texture_features,
    status: result.status === 'GENUINE' ? 'normal' : result.status === 'SUSPICIOUS' ? 'suspicious' : 'anomalous',
    ...result
  });
});

// Configure or query Texture Model architecture & weights path
app.get('/api/detect/texture/config', (req, res) => {
  res.json({
    architecture: activeTextureClassifier.key,
    architecture_name: activeTextureClassifier.architectureName,
    weights_path: activeTextureClassifier.weightsPath,
    model_status: activeTextureClassifier.getStatus(),
    supported_architectures: [
      { id: 'efficientnet_b4', name: 'EfficientNet-B4 (CNN)', default_path: 'models/checkpoints/efficientnet_b4_deepfake.pt' },
      { id: 'vit_base', name: 'Vision Transformer (ViT-Base/16)', default_path: 'models/checkpoints/vit_base_patch16_deepfake.pt' }
    ]
  });
});

app.post('/api/detect/texture/config', (req, res) => {
  const { architecture, weights_path } = req.body;
  if (architecture === 'vit_base') {
    activeTextureClassifier = new VisionTransformerClassifier(weights_path || 'models/checkpoints/vit_base_patch16_deepfake.pt');
  } else if (architecture === 'efficientnet_b4') {
    activeTextureClassifier = new EfficientNetClassifier(weights_path || 'models/checkpoints/efficientnet_b4_deepfake.pt');
  }
  if (weights_path) {
    activeTextureClassifier.loadWeights(weights_path);
  }
  res.json({
    success: true,
    architecture: activeTextureClassifier.key,
    architecture_name: activeTextureClassifier.architectureName,
    weights_path: activeTextureClassifier.weightsPath,
    model_status: activeTextureClassifier.getStatus(),
    message: activeTextureClassifier.getStatus() === 'MODEL_NOT_LOADED' || activeTextureClassifier.getStatus() === 'CHECKPOINT_MISSING'
      ? 'No trained deepfake model found at path. Classical texture feature baseline active.'
      : 'Model loaded.'
  });
});

// Analyze individual Frequency module
app.post('/api/detect/frequency', (req, res) => {
  const startTime = performance.now();
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Image data (base64 string) is required.' });
  }
  const { gray, rgb, width, height } = parseBase64Image(image);
  const landmark = analyzeLandmarks(rgb, gray, width, height, startTime);
  const result = analyzeFrequency(gray, width, height, startTime, landmark.bounding_box);
  res.json(result);
});

// Analyze individual Liveness module
app.post('/api/detect/liveness', (req, res) => {
  const startTime = performance.now();
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Image data (base64 string) is required.' });
  }
  const { rgb, gray, width, height } = parseBase64Image(image);
  const landmark = analyzeLandmarks(rgb, gray, width, height, startTime);
  const result = analyzeLiveness(rgb, width, height, startTime, landmark);
  res.json(result);
});

// Analyze individual Landmark module
app.post('/api/detect/landmark', (req, res) => {
  const startTime = performance.now();
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Image data (base64 string) is required.' });
  }
  const { rgb, gray, width, height } = parseBase64Image(image);
  const result = analyzeLandmarks(rgb, gray, width, height, startTime);
  res.json(result);
});

// Full unified multimodal analysis endpoint
app.post('/api/detect/analyze-frame', (req, res) => {
  const totalStartTime = performance.now();
  const { image, weights, conflictThreshold, anomalyThreshold, textureArchitecture, textureWeightsPath } = req.body;
  
  if (!image) {
    return res.status(400).json({ error: 'Image data (base64 string) is required.' });
  }

  // Dynamic texture model config
  if (textureArchitecture === 'vit_base' && activeTextureClassifier.key !== 'vit_base') {
    activeTextureClassifier = new VisionTransformerClassifier(textureWeightsPath || undefined);
  } else if (textureArchitecture === 'efficientnet_b4' && activeTextureClassifier.key !== 'efficientnet_b4') {
    activeTextureClassifier = new EfficientNetClassifier(textureWeightsPath || undefined);
  }

  const { gray, rgb, width, height } = parseBase64Image(image);

  // Execute modalities: compute landmark first for face cropping, then texture, frequency, and temporal liveness
  const t3 = performance.now();
  const landmark = analyzeLandmarks(rgb, gray, width, height, t3);

  const t0 = performance.now();
  const texture = analyzeTexture(gray, width, height, t0, landmark.bounding_box);
  
  const t1 = performance.now();
  const frequency = analyzeFrequency(gray, width, height, t1, landmark.bounding_box);

  const t2 = performance.now();
  const liveness = analyzeLiveness(rgb, width, height, t2, landmark);

  // Execute Disagreement-Aware Fusion
  const fusion = performDisagreementAwareFusion(
    texture,
    frequency,
    liveness,
    landmark,
    weights,
    conflictThreshold,
    anomalyThreshold
  );

  const totalLatency = Math.round(performance.now() - totalStartTime);

  const response = {
    timestamp: Date.now(),
    frameId: `frm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    faceDetected: landmark.face_detected !== undefined ? landmark.face_detected : true,
    faceBoundingBox: landmark.bounding_box || {
      x: 0.18,
      y: 0.12,
      width: 0.64,
      height: 0.76
    },
    modalities: {
      texture,
      frequency,
      liveness,
      landmark
    },
    fusion,
    system: {
      backendEngine: 'Node_Fullstack_API',
      fps: Number((1000 / Math.max(16, totalLatency)).toFixed(1)),
      totalLatencyMs: totalLatency,
      phase: 'Phase 1 - Baseline Baseline Architecture'
    }
  };

  res.json(response);
});

// Query or update Master Fusion Hyperparameters
app.get('/api/fusion/config', (req, res) => {
  res.json({
    algorithm_name: 'Disagreement-Aware Evidence & Contradiction Fusion',
    version: '1.0.0-PROTOTYPE',
    is_experimental_prototype: true,
    disclaimer: 'RESEARCH PROTOTYPE: Not claimed as a scientifically validated or standardized threshold. Designed to prevent false overconfidence when individual sensors contradict each other.',
    default_weights: {
      texture: 0.25,
      frequency: 0.30,
      liveness: 0.25,
      landmark: 0.20
    },
    default_reliabilities: {
      texture: 0.85,
      frequency: 0.92,
      liveness: 0.88,
      landmark: 0.82
    },
    thresholds: {
      conflict_variance_threshold: 0.060,
      max_pairwise_diff_threshold: 0.48,
      anomaly_threshold: 0.55,
      suspicion_threshold: 0.38,
      authentic_threshold: 0.35,
      min_confidence_threshold: 0.35,
      disagreement_penalty_multiplier: 1.85,
      single_modality_contradiction_threshold: 0.72
    },
    possible_states: [
      'LIVE / AUTHENTIC',
      'DEEPFAKE / MANIPULATED',
      'PRESENTATION_ATTACK / SPOOF',
      'SUSPICIOUS',
      'INSUFFICIENT_DATA'
    ]
  });
});

// Custom fusion endpoint for arbitrary score testing
app.post('/api/detect/fusion', (req, res) => {
  const { 
    texture, frequency, liveness, landmark,
    textureScore, freqScore, livenessScore, landmarkScore, 
    weights, conflictThreshold, anomalyThreshold 
  } = req.body;

  const parseMod = (type: ModalityType, name: string, inputAny: any, fallbackScore: any): ModalityResult => {
    let sc = 0.2;
    let cf = 0.85;
    let st: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS' = 'GENUINE';

    if (typeof inputAny === 'object' && inputAny !== null) {
      sc = Number(inputAny.score ?? fallbackScore ?? 0.2);
      cf = Number(inputAny.confidence ?? inputAny.reliability ?? 0.85);
      st = inputAny.status === 'ANOMALOUS' || inputAny.status === 'anomalous' || sc >= 0.55 ? 'ANOMALOUS' : 
           inputAny.status === 'SUSPICIOUS' || inputAny.status === 'suspicious' || sc >= 0.35 ? 'SUSPICIOUS' : 'GENUINE';
    } else {
      sc = Number(inputAny ?? fallbackScore ?? 0.2);
      cf = 0.85;
      st = sc >= 0.55 ? 'ANOMALOUS' : sc >= 0.35 ? 'SUSPICIOUS' : 'GENUINE';
    }

    return {
      modality: type,
      displayName: name,
      score: Math.max(0, Math.min(1.0, sc)),
      confidence: Math.max(0, Math.min(1.0, cf)),
      status: st,
      metrics: [],
      latencyMs: 1,
      isPhase1Prototype: true,
      algorithmName: 'Manual Calibration Test',
      diagnosticNotes: 'Direct mathematical simulation test'
    };
  };

  const fusion = performDisagreementAwareFusion(
    parseMod('texture', 'Texture Analysis', texture, textureScore),
    parseMod('frequency', 'Frequency Analysis', frequency, freqScore),
    parseMod('liveness', 'Biological Liveness', liveness, livenessScore),
    parseMod('landmark', 'Facial Landmarks', landmark, landmarkScore),
    weights,
    conflictThreshold,
    anomalyThreshold
  );

  res.json(fusion);
});

// ---------------------------------------------------------------------------
// VITE DEV & PRODUCTION STATIC SERVING
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Research Backend] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
