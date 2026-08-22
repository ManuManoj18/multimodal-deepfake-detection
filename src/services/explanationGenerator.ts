import { ModalityResult, ModularExplanations, ProposedFusionOutput } from '../types/detection';

/**
 * Generates natural language visual explanations for the decision audit trail
 * according to academic explainable AI standards.
 */
export function generateModularExplanations(
  modalities: {
    texture: ModalityResult | { score: number; confidence?: number; status?: string };
    frequency: ModalityResult | { score: number; confidence?: number; status?: string };
    liveness: ModalityResult | { score: number; confidence?: number; status?: string };
    landmark: ModalityResult | { score: number; confidence?: number; status?: string };
  },
  fusion: ProposedFusionOutput
): ModularExplanations {
  const texScore = modalities.texture.score;
  const freqScore = modalities.frequency.score;
  const liveScore = modalities.liveness.score;
  const landScore = modalities.landmark.score;

  // 1. Texture Explanation Line
  let textureExplanation = 'Texture module indicates authentic appearance.';
  if (texScore >= 0.65) {
    textureExplanation = 'Texture module indicates anomalous micro-surface smoothing and synthetic skin artifacts.';
  } else if (texScore >= 0.38) {
    textureExplanation = 'Texture module indicates suspicious edge density and specular inconsistencies.';
  } else {
    textureExplanation = 'Texture module indicates authentic appearance.';
  }

  // 2. Frequency Explanation Line
  let frequencyExplanation = 'Frequency module indicates natural 1/f spectral energy decay.';
  if (freqScore >= 0.65) {
    frequencyExplanation = 'Frequency module indicates suspicious high-frequency artifacts.';
  } else if (freqScore >= 0.38) {
    frequencyExplanation = 'Frequency module indicates elevated azimuthal spectral energy spikes.';
  } else {
    frequencyExplanation = 'Frequency module indicates natural 1/f spectral energy decay.';
  }

  // 3. Biological Liveness Explanation Line
  let livenessExplanation = 'Liveness module indicates natural facial movement.';
  if (liveScore >= 0.65) {
    livenessExplanation = 'Liveness module indicates non-living presentation medium (screen replay/photo print).';
  } else if (liveScore >= 0.38) {
    livenessExplanation = 'Liveness module indicates suspicious blink rhythm and micro-motion attenuation.';
  } else {
    livenessExplanation = 'Liveness module indicates natural facial movement.';
  }

  // 4. Landmark Explanation Line
  let landmarkExplanation = 'Landmark module indicates consistent facial geometry.';
  if (landScore >= 0.65) {
    landmarkExplanation = 'Landmark module indicates severe geometric warping and landmark jitter.';
  } else if (landScore >= 0.38) {
    landmarkExplanation = 'Landmark module indicates minor facial boundary alignment deviations.';
  } else {
    landmarkExplanation = 'Landmark module indicates consistent facial geometry.';
  }

  // 5. Final Disagreement / Agreement Verdict Line
  let fusionVerdict = 'Modules agree; high confidence assigned.';
  if (fusion.final_class === 'SUSPICIOUS' || fusion.disagreement_score > 0.38 || fusion.variance > 0.055) {
    fusionVerdict = 'Modules disagree; final confidence reduced.';
  } else if (fusion.final_class === 'LIVE / AUTHENTIC') {
    fusionVerdict = 'Modules agree; authentic live presence verified with low inter-modality conflict.';
  } else if (fusion.final_class === 'DEEPFAKE / MANIPULATED') {
    fusionVerdict = 'Modules agree; neural synthesis manipulation detected with high consensus.';
  } else if (fusion.final_class === 'PRESENTATION_ATTACK / SPOOF') {
    fusionVerdict = 'Modules agree; presentation attack medium identified with high consensus.';
  } else if (fusion.final_class === 'INSUFFICIENT_DATA') {
    fusionVerdict = 'Insufficient biometric data; please align face clearly in optical viewport.';
  }

  return {
    texture: textureExplanation,
    frequency: frequencyExplanation,
    liveness: livenessExplanation,
    landmark: landmarkExplanation,
    fusionVerdict,
    allLines: [
      textureExplanation,
      frequencyExplanation,
      livenessExplanation,
      landmarkExplanation,
      fusionVerdict
    ]
  };
}
