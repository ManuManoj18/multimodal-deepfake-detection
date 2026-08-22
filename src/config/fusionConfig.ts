/**
 * Master Configuration for Proposed Disagreement-Aware Fusion Module
 * 
 * All weights, reliability factors, disagreement thresholds, and decision boundaries
 * are centralized in this single configuration file.
 * 
 * IMPORTANT:
 * This algorithm is a research prototype proposal and is not claimed to be a
 * scientifically validated standard. All thresholds and formulas are explainable
 * configurable mathematical models.
 */

import { FusionWeights } from '../types/detection';

export interface FusionAlgorithmConfig {
  algorithmName: string;
  algorithmVersion: string;
  isExperimentalPrototype: boolean;
  scientificValidationDisclaimer: string;

  // 1. Modality Evidence Weights (sum to 1.0)
  weights: FusionWeights;

  // 2. Modality Default Reliabilities / Sensor Confidences (0.0 to 1.0)
  moduleReliability: {
    texture: number;
    frequency: number;
    liveness: number;
    landmark: number;
  };

  // 3. Mathematical Disagreement & Contradiction Thresholds
  thresholds: {
    /** Inter-modality variance σ² threshold for conflict detection */
    conflictVarianceThreshold: number;
    /** Max pairwise difference max(|s_i - s_j|) that triggers conflict flag */
    maxPairwiseDiffThreshold: number;
    /** High anomaly threshold (triggers Deepfake/Presentation Attack when agreed) */
    anomalyThreshold: number;
    /** Moderate anomaly threshold (triggers Suspicious state) */
    suspicionThreshold: number;
    /** Low anomaly threshold (below which is Authentic/Live when agreed) */
    authenticThreshold: number;
    /** Minimum calibrated confidence required; below this => INSUFFICIENT_DATA */
    minConfidenceThreshold: number;
    /** Disagreement penalty scaling factor α in: Penalty = min(0.70, sqrt(variance) * α) */
    disagreementPenaltyMultiplier: number;
    /** Single-modality strong contradiction threshold (e.g. 1 module >= 0.75 with high confidence) */
    singleModalityContradictionThreshold: number;
  };

  // 4. State Categories
  possibleStates: [
    'LIVE / AUTHENTIC',
    'DEEPFAKE / MANIPULATED',
    'PRESENTATION_ATTACK / SPOOF',
    'SUSPICIOUS',
    'INSUFFICIENT_DATA'
  ];
}

export const DEFAULT_FUSION_CONFIG: FusionAlgorithmConfig = {
  algorithmName: 'Disagreement-Aware Evidence & Contradiction Fusion',
  algorithmVersion: '1.0.0-PROTOTYPE',
  isExperimentalPrototype: true,
  scientificValidationDisclaimer:
    'RESEARCH PROTOTYPE NOTICE: This proposed disagreement-aware fusion algorithm is an experimental prototype designed to prevent false overconfidence when individual sensors contradict each other. It is not claimed to be a scientifically validated or standardized threshold.',

  weights: {
    texture: 0.25,
    frequency: 0.30,
    liveness: 0.25,
    landmark: 0.20
  },

  moduleReliability: {
    texture: 0.85,
    frequency: 0.92,
    liveness: 0.88,
    landmark: 0.82
  },

  thresholds: {
    conflictVarianceThreshold: 0.060, // Variance > 0.060 indicates severe disagreement
    maxPairwiseDiffThreshold: 0.48,   // Any two modules differing by > 0.48 indicates strong contradiction
    anomalyThreshold: 0.55,           // Composite anomaly >= 0.55 flags manipulation/spoof
    suspicionThreshold: 0.38,         // Composite anomaly >= 0.38 flags suspicion
    authenticThreshold: 0.35,         // Composite anomaly < 0.35 with low disagreement is authentic
    minConfidenceThreshold: 0.35,     // Calibrated confidence < 0.35 triggers INSUFFICIENT_DATA
    disagreementPenaltyMultiplier: 1.85, // Penalty = min(0.70, sqrt(variance) * 1.85)
    singleModalityContradictionThreshold: 0.72 // 1 detector > 0.72 while others are low
  },

  possibleStates: [
    'LIVE / AUTHENTIC',
    'DEEPFAKE / MANIPULATED',
    'PRESENTATION_ATTACK / SPOOF',
    'SUSPICIOUS',
    'INSUFFICIENT_DATA'
  ]
};
