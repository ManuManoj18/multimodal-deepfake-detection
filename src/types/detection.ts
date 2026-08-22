/**
 * Types for Multimodal Deepfake and Presentation Attack Detection
 * with Disagreement-Aware Fusion (Phase 1 Baseline)
 */

export type DecisionCategory =
  | 'GENUINE_LIVE'
  | 'DEEPFAKE_MANIPULATION'
  | 'PRESENTATION_ATTACK'
  | 'DISAGREEMENT_UNCERTAIN';

export type ProposedFinalClass =
  | 'LIVE / AUTHENTIC'
  | 'DEEPFAKE / MANIPULATED'
  | 'PRESENTATION_ATTACK / SPOOF'
  | 'SUSPICIOUS'
  | 'INSUFFICIENT_DATA';

export type ModalityType = 'texture' | 'frequency' | 'liveness' | 'landmark';

export interface ModalityMetric {
  name: string;
  value: number;
  unit?: string;
  threshold?: number;
  description: string;
}

export interface Point2D {
  x: number;
  y: number;
  name?: string;
}

export interface FaceBoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence?: number;
}

export type LandmarkDetectionStatus =
  | 'normal'
  | 'suspicious'
  | 'anomalous'
  | 'no_face'
  | 'multiple_faces'
  | 'poor_lighting'
  | 'partially_out_of_frame';

export interface FacialGeometryFeatures {
  eyeAspectRatioLeft: number;
  eyeAspectRatioRight: number;
  earSymmetry: number;
  mouthAspectRatio: number;
  bilateralSymmetryIndex: number;
  interPupillaryDistance: number;
  faceWidthHeightRatio: number;
  jawContourSmoothness: number;
  temporalJitterIndex: number;
}

export type LivenessStatus = 'live' | 'suspicious' | 'insufficient_data';

export type FrequencyDetectionStatus = 'normal' | 'suspicious' | 'anomalous';

export type TextureModelArchitecture = 'efficientnet_b4' | 'vit_base' | 'custom';

export type TextureModelStatus = 
  | 'MODEL_NOT_LOADED'
  | 'LOADED'
  | 'CHECKPOINT_MISSING'
  | 'INFERENCE_SUCCESS';

export interface LocalTextureStatistics {
  mean: number;
  variance: number;
  entropy: number;
  contrast: number;
  homogeneity: number;
  energy: number;
}

export interface TextureFeatures {
  local_variance: number;
  edge_density: number;
  laplacian_variance: number;
  image_sharpness: number;
  local_texture_statistics: LocalTextureStatistics;
  lbp_entropy?: number;
  smoothing_index?: number;
  specular_glare_ratio?: number;
}

export interface TextureResponse {
  texture_score: number;
  model_status: TextureModelStatus;
  model_architecture?: TextureModelArchitecture;
  weights_path?: string;
  deep_learning_score?: number | null;
  texture_features: TextureFeatures;
  status: 'normal' | 'suspicious' | 'anomalous' | 'model_unavailable';
}

export interface SpectralStatistics {
  highToLowRatio: number;
  radialPowerSlope: number;
  azimuthalPeakAnomaly: number;
  spectralEntropy: number;
  spectralFlatness: number;
  radialProfile?: number[];
  azimuthalProfile?: number[];
}

export interface FrequencyFeatures {
  frequency_score: number;
  high_frequency_energy: number;
  low_frequency_energy: number;
  spectral_statistics: SpectralStatistics;
  status: FrequencyDetectionStatus;
  magnitude_spectrum_thumbnail?: string;
}

export interface BiologicalLivenessFeatures {
  liveness_score: number; // 0.00 to 1.00 (High = Genuine biological presence)
  blink_count: number;
  eye_movement: number;
  mouth_movement: number;
  facial_motion: number;
  temporal_consistency: number;
  buffer_frames: number;
  status: LivenessStatus;
  ear_history?: number[];
  mar_history?: number[];
}

export interface ModalityResult {
  modality: ModalityType;
  displayName: string;
  score: number; // 0.00 (Genuine) to 1.00 (Anomalous / Fake / Spoof)
  rawScore?: number;
  confidence: number; // 0.00 to 1.00
  status: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS';
  metrics: ModalityMetric[];
  latencyMs: number;
  isPhase1Prototype: boolean;
  algorithmName: string;
  diagnosticNotes: string;
  // Specific Landmark Fields
  face_detected?: boolean;
  face_count?: number;
  landmark_count?: number;
  landmarks?: Point2D[];
  bounding_box?: FaceBoundingBox | null;
  geometry_consistency?: number;
  temporal_stability?: number;
  landmark_status?: LandmarkDetectionStatus;
  lighting_condition?: 'optimal' | 'low_light' | 'overexposed' | 'normal';
  error_message?: string;
  geometry_features?: FacialGeometryFeatures;
  // Specific Biological Liveness Fields
  biological_features?: BiologicalLivenessFeatures;
  liveness_score?: number;
  blink_count?: number;
  mouth_movement?: number;
  facial_motion?: number;
  temporal_consistency?: number;
  liveness_status?: LivenessStatus;
  // Specific Frequency Domain Fields
  frequency_score?: number;
  high_frequency_energy?: number;
  low_frequency_energy?: number;
  spectral_statistics?: SpectralStatistics;
  frequency_status?: FrequencyDetectionStatus;
  frequency_features?: FrequencyFeatures;
  // Specific Texture Analysis & DL Model Fields
  texture_score?: number;
  model_status?: TextureModelStatus;
  model_architecture?: TextureModelArchitecture;
  weights_path?: string;
  deep_learning_score?: number | null;
  texture_features?: TextureFeatures;
}

export interface PairwiseDisagreement {
  modalityA: ModalityType;
  modalityB: ModalityType;
  difference: number;
  isConflict: boolean;
}

export interface DisagreementMetrics {
  interModalityVariance: number; // σ² of the 4 scores
  maxPairwiseDiff: number; // max(|s_i - s_j|)
  conflictEntropy: number; // normalized disagreement entropy [0, 1]
  disagreementLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  isDisagreementTriggered: boolean; // True if variance/conflict > threshold
  penaltyFactor: number; // Confidence attenuation penalty
  pairwiseMatrix: PairwiseDisagreement[];
}

export interface FusionWeights {
  texture: number;
  frequency: number;
  liveness: number;
  landmark: number;
}

export interface ModuleContribution {
  modality: ModalityType;
  displayName: string;
  score: number;
  weight: number;
  reliability: number;
  status: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS';
  supported_class: 'REAL' | 'FAKE' | 'SPOOF' | 'UNCERTAIN';
  contribution: number;
  disagreement_with_mean: number;
}

export interface ProposedFusionOutput {
  final_class: ProposedFinalClass;
  final_score: number;
  confidence: number;
  agreement_score: number;
  disagreement_score: number;
  spread: number;
  variance: number;
  class_support_counts: {
    REAL: number;
    FAKE: number;
    SPOOF: number;
    UNCERTAIN: number;
  };
  module_contributions: {
    texture: ModuleContribution;
    frequency: ModuleContribution;
    liveness: ModuleContribution;
    landmark: ModuleContribution;
  };
  explanation: string[];
  is_experimental_prototype: true;
  algorithm_label: string;
}

export interface FusionResult {
  decision: DecisionCategory;
  rawConfidence: number; // 0.00 - 1.00
  calibratedConfidence: number; // After disagreement penalty [0.00 - 1.00]
  weightedSpoofScore: number; // Combined anomalous score
  disagreementMetrics: DisagreementMetrics;
  weightsUsed: FusionWeights;
  decisionRationale: string;
  timestamp: number;
  processingTimeMs: number;
  // Proposed Disagreement-Aware Fusion Schema
  final_class?: ProposedFinalClass;
  final_score?: number;
  confidence?: number;
  agreement_score?: number;
  disagreement_score?: number;
  spread?: number;
  variance?: number;
  class_support_counts?: {
    REAL: number;
    FAKE: number;
    SPOOF: number;
    UNCERTAIN: number;
  };
  module_contributions?: {
    texture: ModuleContribution;
    frequency: ModuleContribution;
    liveness: ModuleContribution;
    landmark: ModuleContribution;
  };
  explanation?: string[];
  proposed_fusion?: ProposedFusionOutput;
}

export interface FullAnalysisResponse {
  timestamp: number;
  frameId: string;
  faceDetected: boolean;
  faceBoundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  modalities: {
    texture: ModalityResult;
    frequency: ModalityResult;
    liveness: ModalityResult;
    landmark: ModalityResult;
  };
  fusion: FusionResult;
  system: {
    backendEngine: 'Node_Fullstack_API' | 'Python_FastAPI_CV';
    fps: number;
    totalLatencyMs: number;
    phase: 'Phase 1 - Baseline Baseline Architecture';
  };
}

export interface CapturedFrameRecord {
  id: string;
  timestamp: number;
  imageData: string; // base64 or blob URL
  analysis: FullAnalysisResponse;
  label?: string;
  notes?: string;
}

export interface ModularExplanations {
  texture: string;
  frequency: string;
  liveness: string;
  landmark: string;
  fusionVerdict: string;
  allLines: string[];
}

export interface AnalysisHistoryEntry {
  id: string;
  timestamp: number;
  frameIndex: number;
  finalClass: ProposedFinalClass;
  finalScore: number;
  confidence: number;
  agreementScore: number;
  disagreementScore: number;
  variance: number;
  fps: number;
  moduleScores: {
    texture: number;
    frequency: number;
    liveness: number;
    landmark: number;
  };
  moduleConfidences: {
    texture: number;
    frequency: number;
    liveness: number;
    landmark: number;
  };
  explanations: ModularExplanations;
  imageData?: string; // Opt-in or Captured Evidence Only
  hasEvidenceSnapshot: boolean;
}

export interface SystemConfig {
  autoAnalyze: boolean;
  analyzeIntervalMs: number;
  conflictThreshold: number; // Variance threshold for DISAGREEMENT_UNCERTAIN (default ~0.08)
  anomalyThreshold: number; // Score threshold to flag as fake/spoof (default ~0.55)
  weights: FusionWeights;
  backendMode: 'node_internal' | 'python_fastapi';
  pythonApiUrl: string;
  showMeshOverlay: boolean;
  showSpectrumVisualizer: boolean;
  storeSnapshotsInHistory: boolean; // Explicit user opt-in for privacy compliance
}
