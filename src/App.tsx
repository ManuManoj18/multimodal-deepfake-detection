import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { PipelineFlowHeader } from './components/PipelineFlowHeader';
import { ActionBar } from './components/ActionBar';
import { CameraPanel } from './components/CameraPanel';
import { DecisionPanel } from './components/DecisionPanel';
import { VisualExplanationCard } from './components/VisualExplanationCard';
import { AnalysisCard } from './components/AnalysisCard';
import { DisagreementMatrix } from './components/DisagreementMatrix';
import { AnalysisHistoryPanel } from './components/AnalysisHistoryPanel';
import { TexturePanel } from './components/TexturePanel';
import { LivenessPanel } from './components/LivenessPanel';
import { FrequencyPanel } from './components/FrequencyPanel';
import { DisagreementFusionPanel } from './components/DisagreementFusionPanel';
import { TelemetryCharts } from './components/TelemetryCharts';
import { FrameInspectorModal } from './components/FrameInspectorModal';
import { AcademicInfoModal } from './components/AcademicInfoModal';
import { SystemSettingsModal } from './components/SystemSettingsModal';
import { ArchitectureDiagramView } from './components/ArchitectureDiagramView';
import { ACADEMIC_PROJECT_INFO } from './services/academicResearchData';
import { 
  FullAnalysisResponse, 
  SystemConfig, 
  DecisionCategory,
  AnalysisHistoryEntry,
  ProposedFinalClass,
  ProposedFusionOutput
} from './types/detection';
import { DetectionApiService } from './services/apiService';
import { SAMPLE_BENCHMARKS, SampleBenchmark } from './services/sampleData';
import { generateModularExplanations } from './services/explanationGenerator';
import { ReportExportService } from './services/reportExportService';

const DEFAULT_CONFIG: SystemConfig = {
  autoAnalyze: true,
  analyzeIntervalMs: 450,
  conflictThreshold: 0.075,
  anomalyThreshold: 0.55,
  weights: {
    texture: 0.25,
    frequency: 0.30,
    liveness: 0.25,
    landmark: 0.20
  },
  backendMode: 'node_internal',
  pythonApiUrl: 'http://localhost:8000',
  showMeshOverlay: true,
  showSpectrumVisualizer: true,
  storeSnapshotsInHistory: false // Privacy compliant default
};

interface TelemetryPoint {
  frame: number;
  texture: number;
  frequency: number;
  liveness: number;
  landmark: number;
  fused: number;
  variance: number;
}

export default function App() {
  // System Configuration & Streaming State
  const [config, setConfig] = useState<SystemConfig>(DEFAULT_CONFIG);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(true);
  const [systemHealth, setSystemHealth] = useState<{ online: boolean; engine: string; details: any }>({
    online: true,
    engine: 'Node_Fullstack_API',
    details: null
  });
  const [fps, setFps] = useState<number>(24);

  // Analysis Data State
  const [currentAnalysis, setCurrentAnalysis] = useState<FullAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [capturedImageData, setCapturedImageData] = useState<string | null>(null);
  
  // History and Telemetry State
  const [historyEntries, setHistoryEntries] = useState<AnalysisHistoryEntry[]>([]);
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>([]);
  const frameCountRef = useRef<number>(0);

  // Modals State
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(false);
  const [isAcademicModalOpen, setIsAcademicModalOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [showArchitectureView, setShowArchitectureView] = useState<boolean>(false);

  const isProcessingRef = useRef<boolean>(false);

  // Helper to build an AnalysisHistoryEntry from analysis data
  const createHistoryEntry = useCallback((
    analysis: FullAnalysisResponse, 
    frameNum: number,
    imgData?: string | null
  ): AnalysisHistoryEntry => {
    const fusion: ProposedFusionOutput = analysis.fusion.proposed_fusion || {
      final_class: analysis.fusion.final_class || 'LIVE / AUTHENTIC',
      final_score: analysis.fusion.weightedSpoofScore,
      confidence: analysis.fusion.calibratedConfidence,
      agreement_score: analysis.fusion.agreement_score ?? 0.88,
      disagreement_score: analysis.fusion.disagreement_score ?? analysis.fusion.disagreementMetrics.conflictEntropy,
      spread: analysis.fusion.spread ?? analysis.fusion.disagreementMetrics.maxPairwiseDiff,
      variance: analysis.fusion.variance ?? analysis.fusion.disagreementMetrics.interModalityVariance,
      class_support_counts: analysis.fusion.class_support_counts || { REAL: 4, FAKE: 0, SPOOF: 0, UNCERTAIN: 0 },
      module_contributions: analysis.fusion.module_contributions as any,
      explanation: analysis.fusion.explanation || [],
      is_experimental_prototype: true,
      algorithm_label: 'Disagreement-Aware Fusion'
    };

    const explanations = generateModularExplanations(analysis.modalities, fusion);

    return {
      id: `frame_${frameNum}_${Date.now()}`,
      timestamp: analysis.timestamp || Date.now(),
      frameIndex: frameNum,
      finalClass: (analysis.fusion.final_class || 'LIVE / AUTHENTIC') as ProposedFinalClass,
      finalScore: analysis.fusion.weightedSpoofScore,
      confidence: analysis.fusion.calibratedConfidence,
      agreementScore: analysis.fusion.agreement_score ?? Number((1.0 - (analysis.fusion.disagreement_score ?? 0.12)).toFixed(3)),
      disagreementScore: analysis.fusion.disagreement_score ?? Number((analysis.fusion.disagreementMetrics.conflictEntropy).toFixed(3)),
      variance: analysis.fusion.variance ?? Number((analysis.fusion.disagreementMetrics.interModalityVariance).toFixed(5)),
      fps: analysis.system.fps || 24,
      moduleScores: {
        texture: analysis.modalities.texture.score,
        frequency: analysis.modalities.frequency.score,
        liveness: analysis.modalities.liveness.score,
        landmark: analysis.modalities.landmark.score
      },
      moduleConfidences: {
        texture: analysis.modalities.texture.confidence,
        frequency: analysis.modalities.frequency.confidence,
        liveness: analysis.modalities.liveness.confidence,
        landmark: analysis.modalities.landmark.confidence
      },
      explanations,
      imageData: config.storeSnapshotsInHistory ? (imgData || undefined) : undefined,
      hasEvidenceSnapshot: Boolean(imgData)
    };
  }, [config.storeSnapshotsInHistory]);

  // Initialize with initial academic benchmark samples
  useEffect(() => {
    const initialSample = SAMPLE_BENCHMARKS[0];
    setCurrentAnalysis(initialSample.simulatedAnalysis);
    setCapturedImageData(initialSample.imageUrl);
    
    // Seed initial historical entries
    const initialHist: AnalysisHistoryEntry[] = [];
    const initialTele: TelemetryPoint[] = [];

    for (let i = 1; i <= 6; i++) {
      const sample = SAMPLE_BENCHMARKS[(i - 1) % SAMPLE_BENCHMARKS.length];
      const entry = createHistoryEntry(sample.simulatedAnalysis, i, sample.imageUrl);
      initialHist.push(entry);

      initialTele.push({
        frame: i,
        texture: entry.moduleScores.texture,
        frequency: entry.moduleScores.frequency,
        liveness: entry.moduleScores.liveness,
        landmark: entry.moduleScores.landmark,
        fused: entry.finalScore,
        variance: entry.variance
      });
    }

    setHistoryEntries(initialHist);
    setTelemetryHistory(initialTele);
    frameCountRef.current = 6;
  }, [createHistoryEntry]);

  // System Health Polling
  useEffect(() => {
    const checkHealth = async () => {
      const health = await DetectionApiService.checkSystemHealth(config.backendMode, config.pythonApiUrl);
      setSystemHealth(health);
    };
    checkHealth();
    const interval = setInterval(checkHealth, 8000);
    return () => clearInterval(interval);
  }, [config.backendMode, config.pythonApiUrl]);

  // Frame processing pipeline
  const processFrame = useCallback(async (imageDataUrl: string) => {
    if (!isAnalyzing || isProcessingRef.current) return;
    isProcessingRef.current = true;
    setIsLoading(true);

    try {
      const startTime = performance.now();
      const response = await DetectionApiService.analyzeFrame(imageDataUrl, config);
      const latency = performance.now() - startTime;
      const computedFps = Number((1000 / Math.max(16, latency)).toFixed(1));
      
      setCurrentAnalysis(response);
      setFps(computedFps);

      frameCountRef.current += 1;
      const currentFrameNum = frameCountRef.current;

      // Update History (last 20 items)
      const entry = createHistoryEntry(response, currentFrameNum, imageDataUrl);
      setHistoryEntries(prev => [...prev.slice(-19), entry]);

      // Update Telemetry Chart history (last 30 items)
      setTelemetryHistory(prev => [
        ...prev.slice(-29),
        {
          frame: currentFrameNum,
          texture: response.modalities.texture.score,
          frequency: response.modalities.frequency.score,
          liveness: response.modalities.liveness.score,
          landmark: response.modalities.landmark.score,
          fused: response.fusion.weightedSpoofScore,
          variance: response.fusion.disagreementMetrics.interModalityVariance
        }
      ]);
    } catch (err) {
      console.error('Frame processing failed:', err);
    } finally {
      setIsLoading(false);
      isProcessingRef.current = false;
    }
  }, [isAnalyzing, config, createHistoryEntry]);

  // Handle Capture Evidence
  const handleCaptureEvidence = (imgUrl?: string) => {
    const targetImage = imgUrl || capturedImageData || (currentAnalysis ? SAMPLE_BENCHMARKS[0].imageUrl : null);
    if (targetImage) {
      setCapturedImageData(targetImage);
      if (currentAnalysis) {
        frameCountRef.current += 1;
        const entry = createHistoryEntry(currentAnalysis, frameCountRef.current, targetImage);
        setHistoryEntries(prev => [...prev.slice(-19), entry]);
      }
      setIsInspectorOpen(true);
    }
  };

  // Handle Curated Benchmark Sample Selection
  const handleSelectSample = (sample: SampleBenchmark) => {
    setCapturedImageData(sample.imageUrl);
    setCurrentAnalysis(sample.simulatedAnalysis);
    
    frameCountRef.current += 1;
    const entry = createHistoryEntry(sample.simulatedAnalysis, frameCountRef.current, sample.imageUrl);
    setHistoryEntries(prev => [...prev.slice(-19), entry]);
    
    setTelemetryHistory(prev => [
      ...prev.slice(-29),
      {
        frame: frameCountRef.current,
        texture: entry.moduleScores.texture,
        frequency: entry.moduleScores.frequency,
        liveness: entry.moduleScores.liveness,
        landmark: entry.moduleScores.landmark,
        fused: entry.finalScore,
        variance: entry.variance
      }
    ]);
  };

  // Reset Handler
  const handleReset = () => {
    frameCountRef.current = 0;
    setHistoryEntries([]);
    setTelemetryHistory([]);
    const initialSample = SAMPLE_BENCHMARKS[0];
    setCurrentAnalysis(initialSample.simulatedAnalysis);
    setCapturedImageData(initialSample.imageUrl);
  };

  // Inspect specific history entry
  const handleInspectEntry = (entry: AnalysisHistoryEntry) => {
    if (entry.imageData) {
      setCapturedImageData(entry.imageData);
    }
    setIsInspectorOpen(true);
  };

  const activeDecision: DecisionCategory = currentAnalysis?.fusion.decision || 'GENUINE_LIVE';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Top Academic Header */}
      <Header
        systemHealth={systemHealth}
        fps={fps}
        config={config}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAcademicModal={() => setIsAcademicModalOpen(true)}
      />

      {/* Main Research Cockpit */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* 1. End-to-End Pipeline Visualization Flow Header */}
        <PipelineFlowHeader
          currentAnalysis={currentAnalysis}
          isStreaming={isStreaming}
        />

        {/* 1b. Architecture Diagrams Collapsible Toggle Strip */}
        <div className="flex items-center justify-between p-3 bg-slate-900/90 border border-slate-800 rounded-xl">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-white uppercase">
              System Architecture &amp; Execution Diagrams (Diagram 1 &amp; 2)
            </span>
            <span className="text-[10px] text-slate-400 font-mono hidden md:inline">
              • Media Preprocessing → 4-Modality Extraction → Disagreement-Aware Fusion Core → SQLite Logs
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowArchitectureView(prev => !prev)}
              className="px-3 py-1 text-xs font-mono font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 hover:border-slate-600 transition-all cursor-pointer"
            >
              {showArchitectureView ? 'Hide Diagrams' : 'View Architecture Flow (Diagram 1 & 2)'}
            </button>
            <button
              onClick={() => setIsAcademicModalOpen(true)}
              className="px-3 py-1 text-xs font-mono font-semibold rounded-lg bg-indigo-600/90 hover:bg-indigo-500 text-white transition-all cursor-pointer hidden sm:inline"
            >
              Literature Survey &amp; Dossier
            </button>
          </div>
        </div>

        {/* Embedded Architecture Diagram if toggled */}
        {showArchitectureView && (
          <div className="animate-in fade-in duration-200">
            <ArchitectureDiagramView
              currentAnalysis={currentAnalysis}
              isStreaming={isStreaming}
            />
          </div>
        )}

        {/* 2. Master Interactive Action & Control Bar */}
        <ActionBar
          isAnalyzing={isAnalyzing}
          isStreaming={isStreaming}
          fps={fps}
          config={config}
          onStartAnalysis={() => {
            setIsAnalyzing(true);
            if (!isStreaming) setIsStreaming(true);
          }}
          onStopAnalysis={() => setIsAnalyzing(false)}
          onReset={handleReset}
          onCaptureEvidence={() => handleCaptureEvidence()}
          onExportReport={() => ReportExportService.exportJsonReport(currentAnalysis, historyEntries, config)}
          onExportMarkdown={() => ReportExportService.exportMarkdownReport(currentAnalysis, historyEntries, config)}
        />

        {/* 3. Top Split: Live Camera & Disagreement Matrix (Left) + Fused Decision & 4 Modalities (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (5 Cols): Live Sensor & Disagreement Matrix */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Camera Viewport & Detection Overlay */}
            <CameraPanel
              isStreaming={isStreaming}
              isAutoAnalyzing={isAnalyzing}
              activeDecision={activeDecision}
              showMeshOverlay={config.showMeshOverlay}
              landmarkResult={currentAnalysis?.modalities.landmark || null}
              livenessResult={currentAnalysis?.modalities.liveness || null}
              onToggleStream={() => setIsStreaming(prev => !prev)}
              onToggleAutoAnalyze={() => setIsAnalyzing(prev => !prev)}
              onCaptureFrame={(img) => {
                setCapturedImageData(img);
                processFrame(img);
                handleCaptureEvidence(img);
              }}
              onAutoScanFrame={processFrame}
              onSelectSample={handleSelectSample}
              onToggleMesh={() => setConfig(c => ({ ...c, showMeshOverlay: !c.showMeshOverlay }))}
              analyzeIntervalMs={config.analyzeIntervalMs}
            />

            {/* Disagreement-Aware Fusion Pairwise Matrix & Variance Gauge */}
            <DisagreementMatrix
              metrics={currentAnalysis?.fusion.disagreementMetrics || null}
              weights={config.weights}
              conflictThreshold={config.conflictThreshold}
            />
          </div>

          {/* RIGHT COLUMN (7 Cols): Decision Center & 4 Analysis Modalities */}
          <div className="lg:col-span-7 space-y-6">
            {/* Final Fused Decision Banner */}
            <DecisionPanel
              fusion={currentAnalysis?.fusion || null}
              isLoading={isLoading}
            />

            {/* Visual Explanation Card: Module-by-Module Reasoning */}
            <VisualExplanationCard
              currentAnalysis={currentAnalysis}
            />

            {/* 4 Complementary Detection Modalities Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Texture Analysis */}
              <AnalysisCard
                result={currentAnalysis?.modalities.texture || null}
                weight={config.weights.texture}
                isLoading={isLoading}
              />

              {/* 2. Frequency-Domain Analysis */}
              <AnalysisCard
                result={currentAnalysis?.modalities.frequency || null}
                weight={config.weights.frequency}
                isLoading={isLoading}
              />

              {/* 3. Biological Liveness / PAD Analysis */}
              <AnalysisCard
                result={currentAnalysis?.modalities.liveness || null}
                weight={config.weights.liveness}
                isLoading={isLoading}
              />

              {/* 4. Facial Landmark Geometry Analysis */}
              <AnalysisCard
                result={currentAnalysis?.modalities.landmark || null}
                weight={config.weights.landmark}
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>

        {/* 4. DISAGREEMENT-AWARE FUSION COCKPIT & PROPOSED SIMULATION BENCH */}
        <DisagreementFusionPanel
          fusionResult={currentAnalysis?.fusion || null}
          liveModalities={currentAnalysis?.modalities || null}
        />

        {/* 5. ACADEMIC SESSION HISTORY PANEL (LAST 20 ANALYSES) */}
        <AnalysisHistoryPanel
          history={historyEntries}
          config={config}
          onClearHistory={() => setHistoryEntries([])}
          onInspectEntry={handleInspectEntry}
          onTogglePrivacyOptIn={() => setConfig(c => ({ ...c, storeSnapshotsInHistory: !c.storeSnapshotsInHistory }))}
          onExportReport={() => ReportExportService.exportJsonReport(currentAnalysis, historyEntries, config)}
        />

        {/* 6. Dedicated Texture & Micro-Surface Analysis Engine */}
        <TexturePanel
          textureResult={currentAnalysis?.modalities.texture || null}
          capturedImageData={capturedImageData}
          isLoading={isLoading}
        />

        {/* 7. Dedicated Frequency-Domain & 2D FFT Spectral Engine */}
        <FrequencyPanel
          frequencyResult={currentAnalysis?.modalities.frequency || null}
          isLoading={isLoading}
        />

        {/* 8. Dedicated Biological Liveness & Temporal Dynamics Engine */}
        <LivenessPanel
          livenessResult={currentAnalysis?.modalities.liveness || null}
          isLoading={isLoading}
        />

        {/* 9. Telemetry Radar Profile & Rolling Temporal Dynamics */}
        <TelemetryCharts
          modalities={currentAnalysis?.modalities || null}
          history={telemetryHistory}
        />
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950 py-4 px-6 text-center text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {ACADEMIC_PROJECT_INFO.title} • <strong className="text-emerald-400">SDG No. 9</strong>
          </span>
          <span className="text-slate-400">
            Pipeline: Webcam → Preprocessing → Texture + Frequency + Biological + Landmarks → Disagreement Fusion → Decision [Accept/Reject] → SQLite Logs
          </span>
        </div>
      </footer>

      {/* Modals */}
      <FrameInspectorModal
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        imageData={capturedImageData}
        analysis={currentAnalysis}
      />

      <AcademicInfoModal
        isOpen={isAcademicModalOpen}
        onClose={() => setIsAcademicModalOpen(false)}
      />

      <SystemSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSaveConfig={(newConfig) => setConfig(newConfig)}
      />
    </div>
  );
}
