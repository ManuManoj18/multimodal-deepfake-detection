import { AnalysisHistoryEntry, FullAnalysisResponse, SystemConfig } from '../types/detection';
import { ACADEMIC_PROJECT_INFO } from './academicResearchData';

export class ReportExportService {
  /**
   * Generates a downloadable JSON analysis report file
   */
  static exportJsonReport(
    currentAnalysis: FullAnalysisResponse | null,
    history: AnalysisHistoryEntry[],
    config: SystemConfig
  ) {
    const reportData = {
      project_title: ACADEMIC_PROJECT_INFO.title,
      sdg_alignment: {
        goal: ACADEMIC_PROJECT_INFO.sdgGoal,
        description: ACADEMIC_PROJECT_INFO.sdgDescription
      },
      abstract: ACADEMIC_PROJECT_INFO.abstract,
      export_timestamp: new Date().toISOString(),
      system_config: {
        weights: config.weights,
        conflict_threshold: config.conflictThreshold,
        anomaly_threshold: config.anomalyThreshold,
        backend_mode: config.backendMode
      },
      current_snapshot_analysis: currentAnalysis ? {
        timestamp: currentAnalysis.timestamp,
        date_formatted: new Date(currentAnalysis.timestamp).toLocaleString(),
        face_detected: currentAnalysis.faceDetected,
        final_classification: currentAnalysis.fusion.final_class || currentAnalysis.fusion.decision,
        calibrated_confidence: currentAnalysis.fusion.calibratedConfidence,
        raw_confidence: currentAnalysis.fusion.rawConfidence,
        weighted_spoof_score: currentAnalysis.fusion.weightedSpoofScore,
        agreement_score: currentAnalysis.fusion.agreement_score,
        disagreement_score: currentAnalysis.fusion.disagreement_score,
        variance: currentAnalysis.fusion.variance,
        module_scores: {
          texture_analysis: currentAnalysis.modalities.texture.score,
          frequency_analysis: currentAnalysis.modalities.frequency.score,
          biological_liveness: currentAnalysis.modalities.liveness.score,
          facial_landmarks: currentAnalysis.modalities.landmark.score
        },
        module_confidences: {
          texture_analysis: currentAnalysis.modalities.texture.confidence,
          frequency_analysis: currentAnalysis.modalities.frequency.confidence,
          biological_liveness: currentAnalysis.modalities.liveness.confidence,
          facial_landmarks: currentAnalysis.modalities.landmark.confidence
        },
        natural_explanations: currentAnalysis.fusion.explanation,
        telemetry: {
          fps: currentAnalysis.system.fps,
          total_latency_ms: currentAnalysis.system.totalLatencyMs
        }
      } : null,
      session_history_last_20: history.slice(-20).map(item => ({
        frame_index: item.frameIndex,
        timestamp: item.timestamp,
        formatted_time: new Date(item.timestamp).toISOString(),
        final_class: item.finalClass,
        final_score: item.finalScore,
        confidence: item.confidence,
        agreement_score: item.agreementScore,
        disagreement_score: item.disagreementScore,
        variance: item.variance,
        fps: item.fps,
        module_scores: item.moduleScores,
        module_confidences: item.moduleConfidences,
        explanations: item.explanations
      })),
      literature_survey_references: ACADEMIC_PROJECT_INFO.references
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `multimodal_fusion_research_report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  /**
   * Generates a downloadable Academic Markdown & Printable Summary Report
   */
  static exportMarkdownReport(
    currentAnalysis: FullAnalysisResponse | null,
    history: AnalysisHistoryEntry[],
    config: SystemConfig
  ) {
    const ts = new Date().toLocaleString();
    const last20 = history.slice(-20);
    const curr = currentAnalysis;

    let md = `# ${ACADEMIC_PROJECT_INFO.title}
## Academic Research Verification & Disagreement-Aware Fusion Report
**Generated:** ${ts}  
**Sustainable Development Goal:** ${ACADEMIC_PROJECT_INFO.sdgGoal}  
**Architecture:** Parallel 4-Modality Feature Extraction (Texture, Frequency, Biological Liveness, Landmarks) + Disagreement-Aware Fusion Engine  

---

### Abstract
${ACADEMIC_PROJECT_INFO.abstract}

---

### 1. Executive Summary & Current Frame Verification
`;

    if (curr) {
      const fusion = curr.fusion;
      md += `
- **Final Authentication Classification:** \`${fusion.final_class || fusion.decision}\`
- **Calibrated Confidence:** **${((fusion.calibratedConfidence ?? 0.8) * 100).toFixed(1)}%**
- **Composite Anomaly Score:** ${fusion.weightedSpoofScore.toFixed(3)}
- **Inter-Modality Agreement Score:** **${(((fusion.agreement_score ?? 0.85)) * 100).toFixed(1)}%**
- **Inter-Modality Disagreement Score:** **${(((fusion.disagreement_score ?? fusion.disagreementMetrics.conflictEntropy)) * 100).toFixed(1)}%**
- **Inter-Modality Variance (σ²):** ${(fusion.variance ?? fusion.disagreementMetrics.interModalityVariance).toFixed(5)}
- **Processing Rate:** ${curr.system.fps} FPS (${curr.system.totalLatencyMs} ms latency)

#### Modality Breakdown
| Modality | Score (Anomaly) | Reliability / Conf | Status |
| :--- | :--- | :--- | :--- |
| **Texture Analysis** (EfficientNet / LBP) | ${(curr.modalities.texture.score * 100).toFixed(1)}% | ${(curr.modalities.texture.confidence * 100).toFixed(1)}% | \`${curr.modalities.texture.status}\` |
| **Frequency Analysis** (2D-FFT / DCT) | ${(curr.modalities.frequency.score * 100).toFixed(1)}% | ${(curr.modalities.frequency.confidence * 100).toFixed(1)}% | \`${curr.modalities.frequency.status}\` |
| **Biological Liveness** (EAR / MAR / Strain) | ${(curr.modalities.liveness.score * 100).toFixed(1)}% | ${(curr.modalities.liveness.confidence * 100).toFixed(1)}% | \`${curr.modalities.liveness.status}\` |
| **Facial Landmarks** (468-pt Mesh Coherence) | ${(curr.modalities.landmark.score * 100).toFixed(1)}% | ${(curr.modalities.landmark.confidence * 100).toFixed(1)}% | \`${curr.modalities.landmark.status}\` |

#### Step-by-Step Decision Explanation
`;
      if (fusion.explanation && fusion.explanation.length > 0) {
        fusion.explanation.forEach(line => {
          md += `> - ${line}\n`;
        });
      } else {
        md += `> - Evaluated via 4-modality evidence and contradiction fusion matrix.\n`;
      }
    } else {
      md += `*No current frame analysis data present at export time.*\n`;
    }

    md += `
---

### 2. Session Analysis Log (Last ${last20.length} Records)

| Frame # | Timestamp | Final Class | Texture | Frequency | Liveness | Landmark | Agreement | Disagreement | Conf |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
`;

    last20.forEach(item => {
      const timeStr = new Date(item.timestamp).toLocaleTimeString();
      md += `| #${item.frameIndex} | ${timeStr} | \`${item.finalClass}\` | ${(item.moduleScores.texture * 100).toFixed(0)}% | ${(item.moduleScores.frequency * 100).toFixed(0)}% | ${(item.moduleScores.liveness * 100).toFixed(0)}% | ${(item.moduleScores.landmark * 100).toFixed(0)}% | ${(item.agreementScore * 100).toFixed(0)}% | ${(item.disagreementScore * 100).toFixed(0)}% | ${(item.confidence * 100).toFixed(0)}% |\n`;
    });

    md += `
---

### 3. System Configuration & Hardware Specifications
- **Hardware Minimum:** Intel i5 / Ryzen 5, 8GB RAM, 256GB SSD, 720p Camera
- **Hardware Recommended:** Intel i7 / Ryzen 7, 16GB+ RAM, NVIDIA GPU (T4/RTX), FHD Camera
- **Software Stack:** React / Streamlit Frontend, Python Flask / Node Backend, SQLite Logging, OpenCV, TensorFlow (EfficientNet), MediaPipe (468 pts), scikit-learn
- **Texture Weight:** ${config.weights.texture}
- **Frequency Weight:** ${config.weights.frequency}
- **Liveness Weight:** ${config.weights.liveness}
- **Landmark Weight:** ${config.weights.landmark}
- **Conflict Variance Threshold (σ²):** ${config.conflictThreshold}
- **Anomaly Score Threshold:** ${config.anomalyThreshold}

---

### 4. Formal Academic References
`;

    ACADEMIC_PROJECT_INFO.references.forEach(ref => {
      md += `${ref}\n\n`;
    });

    md += `
*End of Academic Analysis Report.*
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `multimodal_fusion_research_report_${Date.now()}.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  }
}
