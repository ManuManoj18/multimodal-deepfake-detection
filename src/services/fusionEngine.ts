/**
 * PROPOSED DISAGREEMENT-AWARE FUSION ENGINE (EXPERIMENTAL PROTOTYPE)
 * 
 * Inputs:
 * 1. Texture Analysis (score, confidence, status)
 * 2. Frequency Analysis (score, confidence, status)
 * 3. Liveness Analysis (score, confidence, status)
 * 4. Facial Landmark Analysis (score, confidence, status)
 * 
 * Mathematical Approach:
 * - Weighted Evidence
 * - Inter-Modality Variance & Spread
 * - Pairwise Disagreement Matrix
 * - Class Support Counting (REAL vs FAKE vs SPOOF)
 * - Module Reliability Weighting
 * - Disagreement Penalty Function
 * 
 * IMPORTANT:
 * This algorithm is a research prototype proposal and is not claimed to be scientifically validated.
 */

import { 
  ModalityResult, 
  ModalityType, 
  ProposedFinalClass, 
  ProposedFusionOutput, 
  ModuleContribution,
  FusionWeights,
  DecisionCategory,
  FusionResult
} from '../types/detection';
import { DEFAULT_FUSION_CONFIG, FusionAlgorithmConfig } from '../config/fusionConfig';

export interface FusionInputScores {
  texture: { score: number; confidence?: number; status?: string };
  frequency: { score: number; confidence?: number; status?: string };
  liveness: { score: number; confidence?: number; status?: string };
  landmark: { score: number; confidence?: number; status?: string };
}

export class DisagreementAwareFusionEngine {
  /**
   * Execute the proposed disagreement-aware fusion algorithm
   */
  static evaluate(
    texture: ModalityResult | { score: number; confidence?: number; status?: string },
    frequency: ModalityResult | { score: number; confidence?: number; status?: string },
    liveness: ModalityResult | { score: number; confidence?: number; status?: string },
    landmark: ModalityResult | { score: number; confidence?: number; status?: string },
    configOverrides?: Partial<FusionAlgorithmConfig>
  ): ProposedFusionOutput {
    const config: FusionAlgorithmConfig = {
      ...DEFAULT_FUSION_CONFIG,
      ...configOverrides,
      weights: { ...DEFAULT_FUSION_CONFIG.weights, ...configOverrides?.weights },
      thresholds: { ...DEFAULT_FUSION_CONFIG.thresholds, ...configOverrides?.thresholds },
      moduleReliability: { ...DEFAULT_FUSION_CONFIG.moduleReliability, ...configOverrides?.moduleReliability }
    };

    const modules: {
      key: ModalityType;
      displayName: string;
      score: number;
      confidence: number;
      configuredWeight: number;
      reliability: number;
      rawStatus: string;
    }[] = [
      {
        key: 'texture',
        displayName: 'Texture Analysis',
        score: Math.max(0, Math.min(1.0, texture.score)),
        confidence: texture.confidence ?? config.moduleReliability.texture,
        configuredWeight: config.weights.texture,
        reliability: config.moduleReliability.texture,
        rawStatus: texture.status ?? 'GENUINE'
      },
      {
        key: 'frequency',
        displayName: 'Frequency Analysis',
        score: Math.max(0, Math.min(1.0, frequency.score)),
        confidence: frequency.confidence ?? config.moduleReliability.frequency,
        configuredWeight: config.weights.frequency,
        reliability: config.moduleReliability.frequency,
        rawStatus: frequency.status ?? 'GENUINE'
      },
      {
        key: 'liveness',
        displayName: 'Biological Liveness',
        score: Math.max(0, Math.min(1.0, liveness.score)),
        confidence: liveness.confidence ?? config.moduleReliability.liveness,
        configuredWeight: config.weights.liveness,
        reliability: config.moduleReliability.liveness,
        rawStatus: liveness.status ?? 'GENUINE'
      },
      {
        key: 'landmark',
        displayName: 'Facial Landmarks',
        score: Math.max(0, Math.min(1.0, landmark.score)),
        confidence: landmark.confidence ?? config.moduleReliability.landmark,
        configuredWeight: config.weights.landmark,
        reliability: config.moduleReliability.landmark,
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
    let maxPairwiseDiff = 0;
    const conflictPairs: { modA: string; modB: string; diff: number }[] = [];

    for (let i = 0; i < modules.length; i++) {
      for (let j = i + 1; j < modules.length; j++) {
        const diff = Math.abs(modules[i].score - modules[j].score);
        if (diff > maxPairwiseDiff) maxPairwiseDiff = diff;
        if (diff > config.thresholds.maxPairwiseDiffThreshold) {
          conflictPairs.push({
            modA: modules[i].displayName,
            modB: modules[j].displayName,
            diff: Number(diff.toFixed(3))
          });
        }
      }
    }

    // 3. Reliability-Weighted Evidence Calculation
    // Effective weight = user_weight * module_confidence * module_reliability
    const effectiveWeights = modules.map(m => m.configuredWeight * m.confidence * m.reliability);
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

    const moduleContributions: Record<ModalityType, ModuleContribution> = {} as any;

    modules.forEach((m, idx) => {
      let supportedClass: 'REAL' | 'FAKE' | 'SPOOF' | 'UNCERTAIN' = 'UNCERTAIN';
      let modStatus: 'GENUINE' | 'SUSPICIOUS' | 'ANOMALOUS' = 'GENUINE';

      if (m.score < config.thresholds.authenticThreshold) {
        supportedClass = 'REAL';
        modStatus = 'GENUINE';
        classSupportCounts.REAL += 1;
      } else if (m.score >= config.thresholds.anomalyThreshold) {
        modStatus = 'ANOMALOUS';
        if (m.key === 'frequency' || m.key === 'landmark') {
          supportedClass = 'FAKE';
          classSupportCounts.FAKE += 1;
        } else if (m.key === 'liveness') {
          supportedClass = 'SPOOF';
          classSupportCounts.SPOOF += 1;
        } else {
          // Texture can be fake or spoof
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
        weight: Number(m.configuredWeight.toFixed(2)),
        reliability: Number(m.confidence.toFixed(2)),
        status: modStatus,
        supported_class: supportedClass,
        contribution,
        disagreement_with_mean: Number(Math.abs(m.score - meanScore).toFixed(3))
      };
    });

    // 5. Overall Disagreement and Agreement Scores
    // Disagreement metric combines normalized standard deviation and peak pairwise gap
    const disagreementScore = Number(
      Math.min(1.0, Math.max(stdDev * 2.8, spread * 0.92, (maxPairwiseDiff / 0.75) * 0.85)).toFixed(4)
    );
    const agreementScore = Number((1.0 - disagreementScore).toFixed(4));

    // 6. Disagreement Penalty & Calibrated Confidence
    // Raw confidence is reliability-weighted average confidence
    const rawConfidence = modules.reduce((sum, m) => sum + m.confidence * m.configuredWeight, 0) /
      modules.reduce((sum, m) => sum + m.configuredWeight, 0);

    const penaltyFactor = Number(
      Math.min(0.68, stdDev * config.thresholds.disagreementPenaltyMultiplier).toFixed(4)
    );
    const calibratedConfidence = Number(
      Math.max(0.05, rawConfidence * (1.0 - penaltyFactor)).toFixed(4)
    );

    // 7. Decision Categorization with Strong Single-Modality Contradiction Detection
    let finalClass: ProposedFinalClass;
    const explanation: string[] = [];

    const isHighVariance = variance > config.thresholds.conflictVarianceThreshold;
    const isHighPairwiseConflict = maxPairwiseDiff > config.thresholds.maxPairwiseDiffThreshold;
    const isDisagreementTriggered = isHighVariance || isHighPairwiseConflict;

    // Check for single-modality contradiction (e.g. Frequency or Texture FAKE with high confidence while others are REAL)
    const strongContradictingModule = modules.find(
      m => m.score >= config.thresholds.singleModalityContradictionThreshold && m.confidence >= 0.80
    );
    const isContradictionPresent = Boolean(
      strongContradictingModule && classSupportCounts.REAL >= 2 && classSupportCounts.FAKE + classSupportCounts.SPOOF <= 2
    );

    // Build Step-by-Step Explanation Log
    explanation.push(
      `Class Support Tally: ${classSupportCounts.REAL} REAL, ${classSupportCounts.FAKE} FAKE (Deepfake), ${classSupportCounts.SPOOF} SPOOF (PAD), ${classSupportCounts.UNCERTAIN} UNCERTAIN.`
    );

    explanation.push(
      `Evidence Synthesis: Weighted Score = ${finalScore.toFixed(3)}, Mean = ${meanScore.toFixed(3)}, Inter-Modality Variance σ² = ${variance.toFixed(4)} (Spread Δ = ${spread.toFixed(3)}).`
    );

    if (conflictPairs.length > 0) {
      const topConflict = conflictPairs[0];
      explanation.push(
        `High Pairwise Contradiction: ${topConflict.modA} vs ${topConflict.modB} differs by ${(topConflict.diff * 100).toFixed(1)}% (Threshold = ${(config.thresholds.maxPairwiseDiffThreshold * 100).toFixed(0)}%).`
      );
    }

    if (penaltyFactor > 0.05) {
      explanation.push(
        `Confidence Calibration: Applied ${(penaltyFactor * 100).toFixed(1)}% disagreement penalty to raw confidence (${rawConfidence.toFixed(2)} → ${calibratedConfidence.toFixed(2)}).`
      );
    }

    // Determine Final Class
    if (rawConfidence < 0.35) {
      finalClass = 'INSUFFICIENT_DATA';
      explanation.push(
        `Decision Result: INSUFFICIENT_DATA due to degraded raw sensor tracking confidence (${rawConfidence.toFixed(2)} < 0.35).`
      );
    } else if (isContradictionPresent) {
      // The specific scenario highlighted by the user: Majority REAL, but 1 detector strongly indicates FAKE/SPOOF
      finalClass = 'SUSPICIOUS';
      explanation.push(
        `Contradiction Flag: Although majority (${classSupportCounts.REAL}/4) supports REAL, ${strongContradictingModule?.displayName} strongly indicates anomaly (${strongContradictingModule?.score.toFixed(2)}). System flags result as SUSPICIOUS rather than overconfident authentic.`
      );
    } else if (isDisagreementTriggered) {
      finalClass = 'SUSPICIOUS';
      explanation.push(
        `Disagreement Flag: High inter-modality conflict (Variance σ² = ${variance.toFixed(4)} > ${config.thresholds.conflictVarianceThreshold}). Result flagged as SUSPICIOUS.`
      );
    } else if (finalScore < config.thresholds.authenticThreshold && agreementScore >= 0.55) {
      finalClass = 'LIVE / AUTHENTIC';
      explanation.push(
        `Decision Result: LIVE / AUTHENTIC. All modules demonstrate concordant low anomaly evidence with low disagreement.`
      );
    } else if (finalScore >= config.thresholds.anomalyThreshold) {
      if (classSupportCounts.FAKE >= classSupportCounts.SPOOF) {
        finalClass = 'DEEPFAKE / MANIPULATED';
        explanation.push(
          `Decision Result: DEEPFAKE / MANIPULATED. Consistent neural frequency/texture/landmark manipulation artifacts detected.`
        );
      } else {
        finalClass = 'PRESENTATION_ATTACK / SPOOF';
        explanation.push(
          `Decision Result: PRESENTATION_ATTACK / SPOOF. Consistent presentation attack artifacts (specular reflection / lack of liveness) detected.`
        );
      }
    } else {
      finalClass = 'SUSPICIOUS';
      explanation.push(
        `Decision Result: SUSPICIOUS. Intermediate composite anomaly score (${finalScore.toFixed(3)}) warrants cautious verification.`
      );
    }

    return {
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
      is_experimental_prototype: true,
      algorithm_label: config.algorithmName
    };
  }

  /**
   * Helper to map ProposedFusionOutput into backward-compatible FusionResult structure
   */
  static toFusionResult(
    output: ProposedFusionOutput,
    weights: FusionWeights,
    processingTimeMs = 1
  ): FusionResult {
    let legacyDecision: DecisionCategory = 'GENUINE_LIVE';
    if (output.final_class === 'LIVE / AUTHENTIC') legacyDecision = 'GENUINE_LIVE';
    else if (output.final_class === 'DEEPFAKE / MANIPULATED') legacyDecision = 'DEEPFAKE_MANIPULATION';
    else if (output.final_class === 'PRESENTATION_ATTACK / SPOOF') legacyDecision = 'PRESENTATION_ATTACK';
    else legacyDecision = 'DISAGREEMENT_UNCERTAIN';

    const pairs: { modalityA: ModalityType; modalityB: ModalityType; difference: number; isConflict: boolean }[] = [];
    const keys: ModalityType[] = ['texture', 'frequency', 'liveness', 'landmark'];
    for (let i = 0; i < keys.length; i++) {
      for (let j = i + 1; j < keys.length; j++) {
        const scA = output.module_contributions[keys[i]].score;
        const scB = output.module_contributions[keys[j]].score;
        const diff = Math.abs(scA - scB);
        pairs.push({
          modalityA: keys[i],
          modalityB: keys[j],
          difference: Number(diff.toFixed(4)),
          isConflict: diff > 0.45
        });
      }
    }

    return {
      decision: legacyDecision,
      rawConfidence: Number((output.confidence / Math.max(0.01, 1 - output.disagreement_score * 0.4)).toFixed(3)),
      calibratedConfidence: output.confidence,
      weightedSpoofScore: output.final_score,
      disagreementMetrics: {
        interModalityVariance: output.variance,
        maxPairwiseDiff: output.spread,
        conflictEntropy: output.disagreement_score,
        disagreementLevel: output.disagreement_score > 0.65 ? 'CRITICAL' : output.disagreement_score > 0.45 ? 'HIGH' : output.disagreement_score > 0.25 ? 'MODERATE' : 'LOW',
        isDisagreementTriggered: output.disagreement_score > 0.40 || output.final_class === 'SUSPICIOUS',
        penaltyFactor: Number((1.0 - output.agreement_score).toFixed(3)),
        pairwiseMatrix: pairs
      },
      weightsUsed: weights,
      decisionRationale: output.explanation[output.explanation.length - 1] || 'Evaluated via Disagreement-Aware Fusion Engine',
      timestamp: Date.now(),
      processingTimeMs,
      // Attached Proposed fields
      final_class: output.final_class,
      final_score: output.final_score,
      confidence: output.confidence,
      agreement_score: output.agreement_score,
      disagreement_score: output.disagreement_score,
      spread: output.spread,
      variance: output.variance,
      class_support_counts: output.class_support_counts,
      module_contributions: output.module_contributions,
      explanation: output.explanation,
      proposed_fusion: output
    };
  }
}
