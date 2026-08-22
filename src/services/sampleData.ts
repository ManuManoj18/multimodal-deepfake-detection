import { FullAnalysisResponse } from '../types/detection';

export interface SampleBenchmark {
  id: string;
  name: string;
  category: 'GENUINE_LIVE' | 'DEEPFAKE_MANIPULATION' | 'PRESENTATION_ATTACK' | 'DISAGREEMENT_UNCERTAIN';
  description: string;
  imageUrl: string;
  simulatedAnalysis: FullAnalysisResponse;
}

// Generate high quality SVG data URLs for benchmark samples
function generateBenchmarkSvg(title: string, subtitle: string, badgeColor: string, isGrid = false): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs>
      <radialGradient id="grad" cx="50%" cy="45%" r="60%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#090d16"/>
      </radialGradient>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="400" height="400" fill="url(#grad)"/>
    <rect width="400" height="400" fill="url(#grid)"/>
    
    <!-- Face Silhouette / Wireframe -->
    <ellipse cx="200" cy="180" rx="85" ry="110" fill="none" stroke="${badgeColor}" stroke-width="2" stroke-dasharray="${isGrid ? '4 4' : 'none'}"/>
    <circle cx="165" cy="160" r="10" fill="none" stroke="${badgeColor}" stroke-width="2"/>
    <circle cx="235" cy="160" r="10" fill="none" stroke="${badgeColor}" stroke-width="2"/>
    <path d="M 195 185 L 205 185 L 200 205 Z" fill="none" stroke="${badgeColor}" stroke-width="2"/>
    <path d="M 170 230 Q 200 250 230 230" fill="none" stroke="${badgeColor}" stroke-width="2"/>

    <!-- Mesh Lines -->
    <line x1="165" y1="160" x2="200" y2="185" stroke="${badgeColor}" stroke-width="1" opacity="0.4"/>
    <line x1="235" y1="160" x2="200" y2="185" stroke="${badgeColor}" stroke-width="1" opacity="0.4"/>
    <line x1="200" y1="205" x2="200" y2="230" stroke="${badgeColor}" stroke-width="1" opacity="0.4"/>
    <line x1="115" y1="180" x2="165" y2="160" stroke="${badgeColor}" stroke-width="1" opacity="0.4"/>
    <line x1="285" y1="180" x2="235" y2="160" stroke="${badgeColor}" stroke-width="1" opacity="0.4"/>

    <!-- Academic Metadata Overlay -->
    <rect x="20" y="310" width="360" height="70" rx="8" fill="#0f172a" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
    <circle cx="45" cy="345" r="8" fill="${badgeColor}"/>
    <text x="65" y="340" fill="#f8fafc" font-family="monospace" font-size="14" font-weight="bold">${title}</text>
    <text x="65" y="362" fill="#94a3b8" font-family="monospace" font-size="11">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_BENCHMARKS: SampleBenchmark[] = [
  {
    id: 'sample_genuine_01',
    name: 'Genuine Live Person (Lab Subject #04)',
    category: 'GENUINE_LIVE',
    description: 'High biometric naturalness, consistent micro-texture, natural 1/f spectral decay, organic specular reflection.',
    imageUrl: generateBenchmarkSvg('SUBJECT #04 [AUTHENTIC]', 'Natural skin gamut • Normal FFT profile', '#10b981'),
    simulatedAnalysis: {
      timestamp: Date.now(),
      frameId: 'bench_gen_01',
      faceDetected: true,
      faceBoundingBox: { x: 0.22, y: 0.15, width: 0.56, height: 0.70 },
      modalities: {
        texture: {
          modality: 'texture',
          displayName: 'Texture & Micro-Surface Analysis',
          score: 0.14,
          confidence: 0.89,
          status: 'GENUINE',
          metrics: [
            { name: 'Laplacian Blur Variance', value: 342.1, description: 'Natural sharp epidermal edge variance.' },
            { name: 'LBP Texture Entropy', value: 4.31, description: 'Normal skin porosity micro-pattern.' },
            { name: 'Gradient Energy Density', value: 28.4, description: 'Natural organic contrast.' }
          ],
          latencyMs: 3.2,
          isPhase1Prototype: true,
          algorithmName: 'LBP + Laplacian Variance Baseline',
          diagnosticNotes: 'Organic skin porosity, high microscopic gradient variability.'
        },
        frequency: {
          modality: 'frequency',
          displayName: 'Frequency-Domain Analysis',
          score: 0.18,
          confidence: 0.88,
          status: 'GENUINE',
          metrics: [
            { name: 'High-Freq Power Ratio', value: 0.395, description: 'Complies with natural 1/f power decay law.' },
            { name: 'Azimuthal Quadrant Variance', value: 0.012, description: 'No periodic GAN checkerboard spikes.' },
            { name: 'Spectral Decay Slope', value: 1.48, description: 'Smooth continuous radial decay.' }
          ],
          latencyMs: 4.1,
          isPhase1Prototype: true,
          algorithmName: '2D-FFT Radial Power Spectrum Baseline',
          diagnosticNotes: 'Smooth continuous power spectrum with no grid discontinuities.'
        },
        liveness: {
          modality: 'liveness',
          displayName: 'Biological Liveness / PAD',
          score: 0.12,
          confidence: 0.91,
          status: 'GENUINE',
          metrics: [
            { name: 'Specular Glare Coefficient', value: 0.008, description: 'Diffuse organic illumination with no screen reflection.' },
            { name: 'YCbCr Chromatic Dispersion', value: 32.4, description: 'Rich blood perfusion chromatic range.' },
            { name: 'Moiré Interference Potential', value: 0.02, description: 'Zero screen grid interference.' }
          ],
          latencyMs: 2.8,
          isPhase1Prototype: true,
          algorithmName: 'Chromatic Dispersion Baseline',
          diagnosticNotes: 'Healthy hemoglobin chromatic dispersion in YCbCr.'
        },
        landmark: {
          modality: 'landmark',
          displayName: 'Facial Landmark & Geometry',
          score: 0.15,
          confidence: 0.92,
          status: 'GENUINE',
          metrics: [
            { name: 'Bilateral Symmetry Deviation', value: 0.082, description: 'Organic natural facial asymmetry.' },
            { name: 'Facial Boundary Edge Gradient', value: 0.38, description: 'No boundary warping or blending seams.' },
            { name: 'Geometric Stability Ratio', value: 0.94, description: 'Consistent anatomical landmark rigidity.' }
          ],
          latencyMs: 3.5,
          isPhase1Prototype: true,
          algorithmName: 'Bilateral Symmetry Baseline',
          diagnosticNotes: 'Consistent anatomical anchor point alignment.'
        }
      },
      fusion: {
        decision: 'GENUINE_LIVE',
        rawConfidence: 0.90,
        calibratedConfidence: 0.88,
        weightedSpoofScore: 0.148,
        disagreementMetrics: {
          interModalityVariance: 0.00045,
          maxPairwiseDiff: 0.06,
          conflictEntropy: 0.068,
          disagreementLevel: 'LOW',
          isDisagreementTriggered: false,
          penaltyFactor: 0.98,
          pairwiseMatrix: [
            { modalityA: 'texture', modalityB: 'frequency', difference: 0.04, isConflict: false },
            { modalityA: 'texture', modalityB: 'liveness', difference: 0.02, isConflict: false },
            { modalityA: 'texture', modalityB: 'landmark', difference: 0.01, isConflict: false },
            { modalityA: 'frequency', modalityB: 'liveness', difference: 0.06, isConflict: false },
            { modalityA: 'frequency', modalityB: 'landmark', difference: 0.03, isConflict: false },
            { modalityA: 'liveness', modalityB: 'landmark', difference: 0.03, isConflict: false }
          ]
        },
        weightsUsed: { texture: 0.25, frequency: 0.30, liveness: 0.25, landmark: 0.20 },
        decisionRationale: 'All 4 modules agree with high consistency on low spoof probability (Weighted Score = 0.148, Variance σ² = 0.00045). Authentic live human confirmed.',
        timestamp: Date.now(),
        processingTimeMs: 14
      },
      system: {
        backendEngine: 'Node_Fullstack_API',
        fps: 58.4,
        totalLatencyMs: 14,
        phase: 'Phase 1 - Baseline Baseline Architecture'
      }
    }
  },
  {
    id: 'sample_deepfake_01',
    name: 'FaceSwap AI Deepfake (SimSwap/RoOP Benchmark)',
    category: 'DEEPFAKE_MANIPULATION',
    description: 'Neural boundary blending artifacts, high-frequency spectral attenuation from upsampling layers, and facial mask warping.',
    imageUrl: generateBenchmarkSvg('SYNTHETIC FACESWAP [DEEPFAKE]', 'Spectral Azimuthal Spike • Boundary Warping', '#ef4444', true),
    simulatedAnalysis: {
      timestamp: Date.now(),
      frameId: 'bench_df_01',
      faceDetected: true,
      faceBoundingBox: { x: 0.20, y: 0.12, width: 0.60, height: 0.76 },
      modalities: {
        texture: {
          modality: 'texture',
          displayName: 'Texture & Micro-Surface Analysis',
          score: 0.68,
          confidence: 0.84,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'Laplacian Blur Variance', value: 89.2, description: 'Artificial smoothing around nose and cheeks.' },
            { name: 'LBP Texture Entropy', value: 2.84, description: 'Abnormally low epidermal entropy.' },
            { name: 'Gradient Energy Density', value: 14.1, description: 'Synthetic pixelation artifacts.' }
          ],
          latencyMs: 3.1,
          isPhase1Prototype: true,
          algorithmName: 'LBP + Laplacian Variance Baseline',
          diagnosticNotes: 'Over-smoothed neural skin texture with lost pore structure.'
        },
        frequency: {
          modality: 'frequency',
          displayName: 'Frequency-Domain Analysis',
          score: 0.89,
          confidence: 0.91,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'High-Freq Power Ratio', value: 0.185, description: 'Severe high-frequency attenuation.' },
            { name: 'Azimuthal Quadrant Variance', value: 0.184, description: 'Pronounced 4-quadrant GAN upsampling grid spikes.' },
            { name: 'Spectral Decay Slope', value: 4.82, description: 'Abnormal steep power falloff.' }
          ],
          latencyMs: 4.3,
          isPhase1Prototype: true,
          algorithmName: '2D-FFT Radial Power Spectrum Baseline',
          diagnosticNotes: 'Distinctive transposed convolution checkerboard peaks detected in 2D FFT.'
        },
        liveness: {
          modality: 'liveness',
          displayName: 'Biological Liveness / PAD',
          score: 0.58,
          confidence: 0.79,
          status: 'SUSPICIOUS',
          metrics: [
            { name: 'Specular Glare Coefficient', value: 0.021, description: 'Slightly muted lighting highlights.' },
            { name: 'YCbCr Chromatic Dispersion', value: 19.8, description: 'Compressed skin chromatic spectrum.' },
            { name: 'Moiré Interference Potential', value: 0.04, description: 'Low moiré pattern.' }
          ],
          latencyMs: 2.9,
          isPhase1Prototype: true,
          algorithmName: 'Chromatic Dispersion Baseline',
          diagnosticNotes: 'Moderate chromatic compression from neural color transfer.'
        },
        landmark: {
          modality: 'landmark',
          displayName: 'Facial Landmark & Geometry',
          score: 0.82,
          confidence: 0.89,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'Bilateral Symmetry Deviation', value: 0.285, description: 'Asymmetrical landmark jitter.' },
            { name: 'Facial Boundary Edge Gradient', value: 0.76, description: 'High gradient discontinuity at face-swap perimeter.' },
            { name: 'Geometric Stability Ratio', value: 0.62, description: 'Warped jawline contour.' }
          ],
          latencyMs: 3.8,
          isPhase1Prototype: true,
          algorithmName: 'Bilateral Symmetry Baseline',
          diagnosticNotes: 'Severe boundary warping and jawline blending step discontinuity.'
        }
      },
      fusion: {
        decision: 'DEEPFAKE_MANIPULATION',
        rawConfidence: 0.86,
        calibratedConfidence: 0.81,
        weightedSpoofScore: 0.758,
        disagreementMetrics: {
          interModalityVariance: 0.0132,
          maxPairwiseDiff: 0.31,
          conflictEntropy: 0.368,
          disagreementLevel: 'LOW',
          isDisagreementTriggered: false,
          penaltyFactor: 0.94,
          pairwiseMatrix: [
            { modalityA: 'texture', modalityB: 'frequency', difference: 0.21, isConflict: false },
            { modalityA: 'texture', modalityB: 'liveness', difference: 0.10, isConflict: false },
            { modalityA: 'texture', modalityB: 'landmark', difference: 0.14, isConflict: false },
            { modalityA: 'frequency', modalityB: 'liveness', difference: 0.31, isConflict: false },
            { modalityA: 'frequency', modalityB: 'landmark', difference: 0.07, isConflict: false },
            { modalityA: 'liveness', modalityB: 'landmark', difference: 0.24, isConflict: false }
          ]
        },
        weightsUsed: { texture: 0.25, frequency: 0.30, liveness: 0.25, landmark: 0.20 },
        decisionRationale: 'Frequency-domain (0.89) and landmark analysis (0.82) show high anomaly scores, indicating neural generator upsampling artifacts and boundary blending seams.',
        timestamp: Date.now(),
        processingTimeMs: 16
      },
      system: {
        backendEngine: 'Node_Fullstack_API',
        fps: 52.1,
        totalLatencyMs: 16,
        phase: 'Phase 1 - Baseline Baseline Architecture'
      }
    }
  },
  {
    id: 'sample_pad_01',
    name: 'Presentation Replay Attack (Tablet Screen)',
    category: 'PRESENTATION_ATTACK',
    description: 'High specular glare, screen pixel moiré patterns, rigid 2D planar surface, and compressed color space gamut.',
    imageUrl: generateBenchmarkSvg('SCREEN REPLAY ATTACK [PAD]', 'Specular Reflection • Moiré Interferences', '#f97316', false),
    simulatedAnalysis: {
      timestamp: Date.now(),
      frameId: 'bench_pad_01',
      faceDetected: true,
      faceBoundingBox: { x: 0.24, y: 0.16, width: 0.52, height: 0.68 },
      modalities: {
        texture: {
          modality: 'texture',
          displayName: 'Texture & Micro-Surface Analysis',
          score: 0.88,
          confidence: 0.92,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'Laplacian Blur Variance', value: 580.4, description: 'Harsh pixel grid sub-sampling edges.' },
            { name: 'LBP Texture Entropy', value: 5.62, description: 'Artificial high-frequency grid noise.' },
            { name: 'Gradient Energy Density', value: 45.8, description: 'Digital screen edge enhancement.' }
          ],
          latencyMs: 3.3,
          isPhase1Prototype: true,
          algorithmName: 'LBP + Laplacian Variance Baseline',
          diagnosticNotes: 'Micro-texture indicates digital screen subpixel raster.'
        },
        frequency: {
          modality: 'frequency',
          displayName: 'Frequency-Domain Analysis',
          score: 0.72,
          confidence: 0.85,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'High-Freq Power Ratio', value: 0.612, description: 'High frequency boost from display glass & backlight.' },
            { name: 'Azimuthal Quadrant Variance', value: 0.088, description: 'Screen refresh line harmonics.' },
            { name: 'Spectral Decay Slope', value: 0.84, description: 'Unnatural high-frequency shelf.' }
          ],
          latencyMs: 4.0,
          isPhase1Prototype: true,
          algorithmName: '2D-FFT Radial Power Spectrum Baseline',
          diagnosticNotes: 'Moiré harmonics detected in diagonal spatial frequencies.'
        },
        liveness: {
          modality: 'liveness',
          displayName: 'Biological Liveness / PAD',
          score: 0.95,
          confidence: 0.96,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'Specular Glare Coefficient', value: 0.142, description: 'Severe glass reflection and specular glare.' },
            { name: 'YCbCr Chromatic Dispersion', value: 8.4, description: 'Flat sRGB display gamut with zero vascular pulse.' },
            { name: 'Moiré Interference Potential', value: 0.89, description: 'Extreme screen moiré pattern.' }
          ],
          latencyMs: 2.7,
          isPhase1Prototype: true,
          algorithmName: 'Chromatic Dispersion Baseline',
          diagnosticNotes: 'Direct display glare & planar color compression confirmed.'
        },
        landmark: {
          modality: 'landmark',
          displayName: 'Facial Landmark & Geometry',
          score: 0.54,
          confidence: 0.80,
          status: 'SUSPICIOUS',
          metrics: [
            { name: 'Bilateral Symmetry Deviation', value: 0.12, description: 'Rigid planar face orientation.' },
            { name: 'Facial Boundary Edge Gradient', value: 0.44, description: 'Display border shadow artifacts.' },
            { name: 'Geometric Stability Ratio', value: 0.88, description: 'Completely static 2D planar depth.' }
          ],
          latencyMs: 3.4,
          isPhase1Prototype: true,
          algorithmName: 'Bilateral Symmetry Baseline',
          diagnosticNotes: 'Landmarks conform to flat 2D plane with zero 3D parallax.'
        }
      },
      fusion: {
        decision: 'PRESENTATION_ATTACK',
        rawConfidence: 0.88,
        calibratedConfidence: 0.85,
        weightedSpoofScore: 0.812,
        disagreementMetrics: {
          interModalityVariance: 0.0235,
          maxPairwiseDiff: 0.41,
          conflictEntropy: 0.490,
          disagreementLevel: 'MODERATE',
          isDisagreementTriggered: false,
          penaltyFactor: 0.91,
          pairwiseMatrix: [
            { modalityA: 'texture', modalityB: 'frequency', difference: 0.16, isConflict: false },
            { modalityA: 'texture', modalityB: 'liveness', difference: 0.07, isConflict: false },
            { modalityA: 'texture', modalityB: 'landmark', difference: 0.34, isConflict: false },
            { modalityA: 'frequency', modalityB: 'liveness', difference: 0.23, isConflict: false },
            { modalityA: 'frequency', modalityB: 'landmark', difference: 0.18, isConflict: false },
            { modalityA: 'liveness', modalityB: 'landmark', difference: 0.41, isConflict: false }
          ]
        },
        weightsUsed: { texture: 0.25, frequency: 0.30, liveness: 0.25, landmark: 0.20 },
        decisionRationale: 'Biological liveness (0.95) and texture analysis (0.88) confirm strong presentation spoof indicators: specular screen glare and display moiré patterns.',
        timestamp: Date.now(),
        processingTimeMs: 15
      },
      system: {
        backendEngine: 'Node_Fullstack_API',
        fps: 54.0,
        totalLatencyMs: 15,
        phase: 'Phase 1 - Baseline Baseline Architecture'
      }
    }
  },
  {
    id: 'sample_conflict_01',
    name: 'Edge-Case Conflict Frame (High Modality Disagreement)',
    category: 'DISAGREEMENT_UNCERTAIN',
    description: 'High conflict scenario: Texture & Liveness flag genuine, while Frequency & Landmark flag deepfake. Disagreement-Aware Fusion safely triggers UNCERTAIN.',
    imageUrl: generateBenchmarkSvg('EPISTEMIC UNCERTAINTY', 'High Inter-Modality Conflict σ² > 0.08', '#a855f7', true),
    simulatedAnalysis: {
      timestamp: Date.now(),
      frameId: 'bench_unc_01',
      faceDetected: true,
      faceBoundingBox: { x: 0.20, y: 0.14, width: 0.60, height: 0.72 },
      modalities: {
        texture: {
          modality: 'texture',
          displayName: 'Texture & Micro-Surface Analysis',
          score: 0.15,
          confidence: 0.88,
          status: 'GENUINE',
          metrics: [
            { name: 'Laplacian Blur Variance', value: 310.5, description: 'Natural crisp skin texture.' },
            { name: 'LBP Texture Entropy', value: 4.12, description: 'High organic pore variance.' },
            { name: 'Gradient Energy Density', value: 24.5, description: 'Normal skin contrast.' }
          ],
          latencyMs: 3.2,
          isPhase1Prototype: true,
          algorithmName: 'LBP + Laplacian Variance Baseline',
          diagnosticNotes: 'Module classifies as strongly genuine live skin.'
        },
        frequency: {
          modality: 'frequency',
          displayName: 'Frequency-Domain Analysis',
          score: 0.91,
          confidence: 0.90,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'High-Freq Power Ratio', value: 0.142, description: 'Severe spectral cutoff.' },
            { name: 'Azimuthal Quadrant Variance', value: 0.245, description: 'Extreme checkerboard upsampling spikes.' },
            { name: 'Spectral Decay Slope', value: 5.12, description: 'Unnatural frequency slope.' }
          ],
          latencyMs: 4.2,
          isPhase1Prototype: true,
          algorithmName: '2D-FFT Radial Power Spectrum Baseline',
          diagnosticNotes: 'Module classifies as synthetic deepfake manipulation.'
        },
        liveness: {
          modality: 'liveness',
          displayName: 'Biological Liveness / PAD',
          score: 0.12,
          confidence: 0.89,
          status: 'GENUINE',
          metrics: [
            { name: 'Specular Glare Coefficient', value: 0.009, description: 'Zero screen glare.' },
            { name: 'YCbCr Chromatic Dispersion', value: 31.8, description: 'High natural vascular perfusion gamut.' },
            { name: 'Moiré Interference Potential', value: 0.01, description: 'Zero moiré interference.' }
          ],
          latencyMs: 2.8,
          isPhase1Prototype: true,
          algorithmName: 'Chromatic Dispersion Baseline',
          diagnosticNotes: 'Module classifies as live human face.'
        },
        landmark: {
          modality: 'landmark',
          displayName: 'Facial Landmark & Geometry',
          score: 0.88,
          confidence: 0.87,
          status: 'ANOMALOUS',
          metrics: [
            { name: 'Bilateral Symmetry Deviation', value: 0.312, description: 'Extreme structural misalignment.' },
            { name: 'Facial Boundary Edge Gradient', value: 0.84, description: 'Strong boundary warping.' },
            { name: 'Geometric Stability Ratio', value: 0.54, description: 'Unstable anchor point geometry.' }
          ],
          latencyMs: 3.6,
          isPhase1Prototype: true,
          algorithmName: 'Bilateral Symmetry Baseline',
          diagnosticNotes: 'Module classifies as manipulated facial boundary.'
        }
      },
      fusion: {
        decision: 'DISAGREEMENT_UNCERTAIN',
        rawConfidence: 0.885,
        calibratedConfidence: 0.442,
        weightedSpoofScore: 0.537,
        disagreementMetrics: {
          interModalityVariance: 0.1584,
          maxPairwiseDiff: 0.79,
          conflictEntropy: 0.985,
          disagreementLevel: 'CRITICAL',
          isDisagreementTriggered: true,
          penaltyFactor: 0.50,
          pairwiseMatrix: [
            { modalityA: 'texture', modalityB: 'frequency', difference: 0.76, isConflict: true },
            { modalityA: 'texture', modalityB: 'liveness', difference: 0.03, isConflict: false },
            { modalityA: 'texture', modalityB: 'landmark', difference: 0.73, isConflict: true },
            { modalityA: 'frequency', modalityB: 'liveness', difference: 0.79, isConflict: true },
            { modalityA: 'frequency', modalityB: 'landmark', difference: 0.03, isConflict: false },
            { modalityA: 'liveness', modalityB: 'landmark', difference: 0.76, isConflict: true }
          ]
        },
        weightsUsed: { texture: 0.25, frequency: 0.30, liveness: 0.25, landmark: 0.20 },
        decisionRationale: 'CRITICAL inter-modality conflict detected (Variance σ² = 0.1584 > 0.075, Max Δ = 0.79). Texture/Liveness (Genuine ~0.13) directly contradict Frequency/Landmarks (Fake ~0.89). Epistemic disagreement rule overrides naive averaging.',
        timestamp: Date.now(),
        processingTimeMs: 16
      },
      system: {
        backendEngine: 'Node_Fullstack_API',
        fps: 51.2,
        totalLatencyMs: 16,
        phase: 'Phase 1 - Baseline Baseline Architecture'
      }
    }
  }
];
