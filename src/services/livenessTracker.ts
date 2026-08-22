/**
 * Biological Liveness & Presentation Attack Detection Analyzer
 * 
 * Uses a temporal frame buffer to evaluate multi-cue physiological movement evidence:
 * 1. Eye blink state machine (EAR thresholding & refractory timing)
 * 2. Continuous eye-opening / saccadic movement dynamics
 * 3. Mouth / lip articulation dynamics (MAR variance & velocity)
 * 4. Non-rigid landmark micro-motion (3D biological deformation vs 2D static attack)
 * 5. Temporal consistency and velocity plausibility
 * 
 * IMPORTANT ARCHITECTURAL PRINCIPLE:
 * "The purpose is NOT to declare that one missing blink means 'spoof'."
 * "Do NOT hard-code 'blink = live' or 'no blink = fake'. A person may not blink during a short interval.
 * Instead, use multiple biological cues over time."
 */

import { Point2D, BiologicalLivenessFeatures, LivenessStatus, FacialGeometryFeatures } from '../types/detection';

interface FrameObservation {
  timestamp: number;
  ear: number;
  mar: number;
  landmarks: Point2D[];
}

export class BiologicalLivenessTracker {
  private buffer: FrameObservation[] = [];
  private readonly maxBufferSize: number = 30; // ~1.5 - 2.5 seconds of history
  
  // Blink state machine
  private eyeClosedFrames: number = 0;
  private isBlinking: boolean = false;
  private totalBlinks: number = 0;
  private lastBlinkTimestamp: number = 0;
  private readonly earBlinkThreshold: number = 0.21;
  private readonly earOpenThreshold: number = 0.26;
  private readonly minBlinkFrames: number = 2; // ~50ms
  private readonly maxBlinkFrames: number = 16; // ~500ms

  /**
   * Reset temporal tracker buffer (e.g. on new session or camera stop)
   */
  public reset() {
    this.buffer = [];
    this.eyeClosedFrames = 0;
    this.isBlinking = false;
    this.totalBlinks = 0;
    this.lastBlinkTimestamp = 0;
  }

  /**
   * Ingest a new frame's landmark & geometric data into the temporal window
   */
  public update(
    landmarks: Point2D[],
    geometryFeatures: FacialGeometryFeatures,
    timestamp: number = Date.now()
  ): BiologicalLivenessFeatures {
    const ear = (geometryFeatures.eyeAspectRatioLeft + geometryFeatures.eyeAspectRatioRight) / 2.0;
    const mar = geometryFeatures.mouthAspectRatio;

    // 1. Blink State Machine
    if (ear < this.earBlinkThreshold) {
      this.eyeClosedFrames++;
      if (this.eyeClosedFrames >= this.minBlinkFrames && !this.isBlinking) {
        this.isBlinking = true;
      }
    } else if (ear > this.earOpenThreshold) {
      if (this.isBlinking && this.eyeClosedFrames <= this.maxBlinkFrames) {
        // Valid blink event registered
        const timeSinceLast = timestamp - this.lastBlinkTimestamp;
        if (timeSinceLast > 250) { // Refractory period: at least 250ms between blinks
          this.totalBlinks++;
          this.lastBlinkTimestamp = timestamp;
        }
      }
      this.eyeClosedFrames = 0;
      this.isBlinking = false;
    }

    // 2. Append to ring buffer
    this.buffer.push({
      timestamp,
      ear,
      mar,
      landmarks
    });

    if (this.buffer.length > this.maxBufferSize) {
      this.buffer.shift();
    }

    return this.calculateFeatures();
  }

  /**
   * Compute multi-cue biological evidence across the active temporal window
   */
  public calculateFeatures(): BiologicalLivenessFeatures {
    const N = this.buffer.length;

    // Handle initial warmup / insufficient data
    if (N < 5) {
      return {
        liveness_score: 0.50,
        blink_count: this.totalBlinks,
        eye_movement: 0.0,
        mouth_movement: 0.0,
        facial_motion: 0.0,
        temporal_consistency: 0.50,
        buffer_frames: N,
        status: 'insufficient_data',
        ear_history: this.buffer.map(b => Number(b.ear.toFixed(3))),
        mar_history: this.buffer.map(b => Number(b.mar.toFixed(3)))
      };
    }

    const ears = this.buffer.map(b => b.ear);
    const mars = this.buffer.map(b => b.mar);

    // 1. Eye Movement & Dynamics (EAR Variance & Dynamic Range)
    const earMean = ears.reduce((a, b) => a + b, 0) / N;
    const earVar = ears.reduce((a, b) => a + Math.pow(b - earMean, 2), 0) / N;
    const earStd = Math.sqrt(earVar);
    const earRange = Math.max(...ears) - Math.min(...ears);
    // Live eyes exhibit continuous micro-fluctuations (0.015 to 0.12)
    const eyeMovementScore = Math.min(1.0, (earStd * 18.0) + (earRange * 3.5));

    // 2. Mouth Movement Dynamics (MAR Variance & Temporal Velocity)
    const marMean = mars.reduce((a, b) => a + b, 0) / N;
    const marVar = mars.reduce((a, b) => a + Math.pow(b - marMean, 2), 0) / N;
    const marStd = Math.sqrt(marVar);
    let marVelocitySum = 0;
    for (let i = 1; i < N; i++) {
      marVelocitySum += Math.abs(mars[i] - mars[i - 1]);
    }
    const meanMarVel = marVelocitySum / (N - 1);
    const mouthMovementScore = Math.min(1.0, (marStd * 12.0) + (meanMarVel * 16.0));

    // 3. Subtle Non-Rigid Facial Motion (Relative to Nose Anchor)
    // To distinguish a 3D live human from a 2D printed photo (or rigid photo moving together),
    // we measure internal non-rigid strain across anchor points relative to the nose tip (landmark index 33/30).
    let nonRigidStrainSum = 0;
    let validPairs = 0;

    // Evaluate distance variations between eye corners / mouth corners and nose tip across frames
    const anchorIndex = 30; // Nose bridge center
    const checkIndices = [36, 45, 48, 54, 8]; // Left eye outer, right eye outer, mouth left, mouth right, chin

    for (const targetIdx of checkIndices) {
      const distances: number[] = [];
      for (let f = 0; f < N; f++) {
        const lms = this.buffer[f].landmarks;
        if (lms && lms.length > targetIdx && lms.length > anchorIndex) {
          const d = Math.hypot(lms[targetIdx].x - lms[anchorIndex].x, lms[targetIdx].y - lms[anchorIndex].y);
          distances.push(d);
        }
      }
      if (distances.length === N) {
        const meanD = distances.reduce((a, b) => a + b, 0) / N;
        const varD = distances.reduce((a, b) => a + Math.pow(b - meanD, 2), 0) / N;
        const stdD = Math.sqrt(varD);
        nonRigidStrainSum += stdD;
        validPairs++;
      }
    }

    const avgNonRigidStrain = validPairs > 0 ? (nonRigidStrainSum / validPairs) : 0.005;
    // Live human facial micro-motion typically has subtle non-zero strain (0.002 to 0.035)
    // Completely frozen photos have ~0.0001; violently manipulated photos have > 0.08
    const facialMotionScore = Math.min(1.0, Math.max(0.05, avgNonRigidStrain * 140.0));

    // 4. Temporal Consistency & Physical Smoothness
    // Natural human movements have continuous, smooth trajectories (not instantaneous jumps or erratic warp cuts)
    let jumpCount = 0;
    for (let i = 1; i < N; i++) {
      const dEar = Math.abs(ears[i] - ears[i - 1]);
      const dMar = Math.abs(mars[i] - mars[i - 1]);
      if (dEar > 0.28 || dMar > 0.35) {
        jumpCount++;
      }
    }
    const temporalConsistency = Number(Math.max(0.20, Math.min(1.0, 1.0 - (jumpCount / N) * 2.5)).toFixed(3));

    // 5. Blink Evidence Factor
    // Note: Do NOT require a blink to declare live, but if blinks are present within natural cadence,
    // it contributes positively to biological confidence.
    const blinkEvidence = this.totalBlinks > 0 ? Math.min(1.0, 0.5 + this.totalBlinks * 0.25) : 0.40;

    // 6. Multi-Cue Biological Fusion Formula
    // Weights:
    // - Facial Non-Rigid Motion: 35% (Core defense against static 2D prints)
    // - Eye Dynamics / Micro-movement: 25% (Detects natural saccades & blinks)
    // - Mouth Dynamics: 15% (Speech, breathing, smiling)
    // - Blink Evidence: 10% (Positive boost when present, but not blocking)
    // - Temporal Consistency: 15% (Detects jerky replay or synthetic warping)
    const rawLiveness = (
      0.35 * facialMotionScore +
      0.25 * eyeMovementScore +
      0.15 * mouthMovementScore +
      0.10 * blinkEvidence +
      0.15 * temporalConsistency
    );

    // Bound and calibrate
    const livenessScore = Number(Math.max(0.08, Math.min(0.96, rawLiveness)).toFixed(3));

    // Determine status categorization
    let status: LivenessStatus = 'live';
    if (livenessScore < 0.38 && facialMotionScore < 0.20 && eyeMovementScore < 0.20) {
      status = 'suspicious';
    } else if (livenessScore >= 0.60) {
      status = 'live';
    } else {
      status = 'suspicious';
    }

    return {
      liveness_score: livenessScore,
      blink_count: this.totalBlinks,
      eye_movement: Number(eyeMovementScore.toFixed(3)),
      mouth_movement: Number(mouthMovementScore.toFixed(3)),
      facial_motion: Number(facialMotionScore.toFixed(3)),
      temporal_consistency: temporalConsistency,
      buffer_frames: N,
      status,
      ear_history: ears.slice(-20).map(v => Number(v.toFixed(3))),
      mar_history: mars.slice(-20).map(v => Number(v.toFixed(3)))
    };
  }
}

// Global shared singleton for continuous browser tracking
export const globalLivenessTracker = new BiologicalLivenessTracker();
