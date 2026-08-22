import React, { useState } from 'react';
import { 
  Camera, 
  Scan, 
  Layers, 
  Activity, 
  HeartPulse, 
  GitCommit, 
  Scale, 
  Database, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle,
  Cpu,
  ArrowRight,
  Sparkles,
  Info,
  Maximize2,
  Workflow,
  Network
} from 'lucide-react';
import { FullAnalysisResponse } from '../types/detection';

interface ArchitectureDiagramViewProps {
  currentAnalysis?: FullAnalysisResponse | null;
  isStreaming?: boolean;
}

export const ArchitectureDiagramView: React.FC<ArchitectureDiagramViewProps> = ({
  currentAnalysis,
  isStreaming
}) => {
  const [selectedDiagram, setSelectedDiagram] = useState<'block_architecture' | 'flowchart'>('block_architecture');
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const finalClass = currentAnalysis?.fusion.final_class || 'LIVE / AUTHENTIC';
  const isAccepted = finalClass === 'LIVE / AUTHENTIC';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
      {/* Diagram Selector & Title Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              System Architecture &amp; Execution Pipeline (Diagram 1 &amp; 2)
            </h3>
          </div>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            Interactive visual modeling of the Multimodal Fusion Network, Media Preprocessing, and Disagreement-Aware Fusion Core
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setSelectedDiagram('block_architecture')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedDiagram === 'block_architecture'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            Diagram 1: System Block Architecture
          </button>
          <button
            onClick={() => setSelectedDiagram('flowchart')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedDiagram === 'flowchart'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ArrowRight className="w-3.5 h-3.5" />
            Diagram 2: Operational Flowchart
          </button>
        </div>
      </div>

      {/* DIAGRAM 1: FULL BACKEND BLOCK ARCHITECTURE */}
      {selectedDiagram === 'block_architecture' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-950 border border-slate-800/90 rounded-xl overflow-x-auto">
            <div className="min-w-[840px] flex items-stretch gap-3">
              {/* 1. User & Client Interface */}
              <div className="flex flex-col items-center justify-center gap-2 w-36 p-3 bg-slate-900 border border-slate-700/80 rounded-xl text-center shadow-md shrink-0">
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-slate-200">
                  <span className="text-base font-bold font-mono">👤</span>
                </div>
                <span className="text-xs font-bold text-slate-200 font-mono">user</span>
                <ArrowRight className="w-4 h-4 text-indigo-400 animate-pulse my-1" />
                <div className="p-2 rounded bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 w-full">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Camera className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-bold">client interface</span>
                  </div>
                  <span className="text-[9px] text-slate-400 block">webcam (720p/FHD live stream)</span>
                </div>
              </div>

              {/* Arrow to Backend */}
              <div className="flex items-center text-slate-600 shrink-0">
                <ArrowRight className="w-5 h-5 text-indigo-500" />
              </div>

              {/* 2. BACKEND MASTER CONTAINER */}
              <div className="flex-1 bg-slate-900/90 border-2 border-indigo-500/40 rounded-xl p-4 shadow-2xl relative">
                <div className="absolute -top-3 left-4 px-2.5 py-0.5 bg-indigo-600 text-white font-mono text-[10px] font-bold rounded uppercase tracking-wider">
                  BACKEND ENGINE
                </div>

                <div className="grid grid-cols-12 gap-3 mt-1">
                  {/* Media Preprocessing Engine (3 Cols) */}
                  <div 
                    onClick={() => setActiveNode('preprocessing')}
                    className={`col-span-3 bg-slate-950 border rounded-lg p-3 transition-all cursor-pointer hover:border-indigo-400 ${
                      activeNode === 'preprocessing' ? 'border-indigo-400 ring-1 ring-indigo-400 bg-slate-900' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800 mb-2.5">
                      <Scan className="w-3.5 h-3.5 text-cyan-400" />
                      <div>
                        <h4 className="text-[11px] font-bold text-white font-mono leading-tight">Media Preprocessing Engine</h4>
                        <span className="text-[9px] text-cyan-400 font-mono">(OpenCV, MediaPipe)</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[10px] font-mono">
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        Face Detection
                      </div>
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        Face Alignment
                      </div>
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        Normalization (scaling, cropping)
                      </div>
                    </div>
                  </div>

                  {/* Feature Extraction Engines (5 Cols) */}
                  <div 
                    onClick={() => setActiveNode('feature_extraction')}
                    className={`col-span-5 bg-slate-950 border rounded-lg p-3 transition-all cursor-pointer hover:border-indigo-400 ${
                      activeNode === 'feature_extraction' ? 'border-indigo-400 ring-1 ring-indigo-400 bg-slate-900' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800 mb-2.5">
                      <Layers className="w-3.5 h-3.5 text-purple-400" />
                      <div>
                        <h4 className="text-[11px] font-bold text-white font-mono leading-tight">Feature Extraction Engines</h4>
                        <span className="text-[9px] text-purple-400 font-mono">Parallel 4-Modality Extraction</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-[10px] font-mono">
                      {/* Texture */}
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-purple-300 font-bold block">Texture Analysis (EfficientNet/ONNX)</span>
                        <span className="text-slate-400 text-[9px]">Extract Texture Feature Vector</span>
                      </div>
                      {/* Biological Cues */}
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-emerald-300 font-bold block">Biological Cues Detection (MediaPipe Face Mesh)</span>
                        <span className="text-slate-400 text-[9px]">Measure eye, lip movements &amp; micro-expressions</span>
                      </div>
                      {/* Landmark Coherence */}
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-amber-300 font-bold block">Landmark Coherence Analysis</span>
                        <span className="text-slate-400 text-[9px]">Extract 468 Landmark points • Evaluate Mesh Coherence</span>
                      </div>
                    </div>
                  </div>

                  {/* Disagreement-Aware Fusion Engine (4 Cols) */}
                  <div 
                    onClick={() => setActiveNode('fusion_core')}
                    className={`col-span-4 bg-slate-950 border rounded-lg p-3 transition-all cursor-pointer hover:border-indigo-400 ${
                      activeNode === 'fusion_core' ? 'border-indigo-400 ring-1 ring-indigo-400 bg-slate-900' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800 mb-2.5">
                      <Scale className="w-3.5 h-3.5 text-indigo-400" />
                      <div>
                        <h4 className="text-[11px] font-bold text-white font-mono leading-tight">Disagreement-Aware Fusion Engine</h4>
                        <span className="text-[9px] text-indigo-400 font-mono">Conflict Calibration</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[10px] font-mono">
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-indigo-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        Conflict Resolution Core
                      </div>
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-indigo-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        Weighted Evaluation
                      </div>
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-indigo-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        Scikit-learn Classifier
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Arrow to Final Decision */}
              <div className="flex items-center text-slate-600 shrink-0">
                <ArrowRight className="w-5 h-5 text-indigo-500" />
              </div>

              {/* 3. Final Decision Diamond / Block */}
              <div className="flex flex-col items-center justify-center gap-2.5 w-36 shrink-0">
                <div className="w-24 h-24 rotate-45 bg-slate-900 border-2 border-indigo-500 flex items-center justify-center shadow-lg my-auto">
                  <div className="-rotate-45 text-center p-1">
                    <span className="text-[10px] font-bold font-mono text-white block leading-tight">
                      Final Authentication Decision
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <div className={`p-1.5 rounded border text-center font-mono text-xs font-bold transition-all ${
                    isAccepted ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}>
                    Accept (Live)
                  </div>
                  <div className={`p-1.5 rounded border text-center font-mono text-xs font-bold transition-all ${
                    !isAccepted ? 'bg-rose-950/60 border-rose-500 text-rose-300 ring-1 ring-rose-500' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}>
                    Reject (Fake/Spoof)
                  </div>
                </div>
              </div>
            </div>

            {/* SQLite Database Logging Block (Connected to Backend) */}
            <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                <Database className="w-4 h-4 text-cyan-400" />
                <div>
                  <span className="font-bold text-white block">Database &amp; Logging (SQLite)</span>
                  <span className="text-[10px] text-slate-400">DataStore: Prediction Logs, Inter-Modality Variance, Audit Trails</span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Zero Cloud Leakage • Ephemeral Local Database Storage
              </span>
            </div>
          </div>
        </div>
      )}

      {/* DIAGRAM 2: OPERATIONAL FLOWCHART */}
      {selectedDiagram === 'flowchart' && (
        <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
          <div className="max-w-xl mx-auto flex flex-col items-center space-y-2 text-center font-mono">
            {/* Step 1: User Input */}
            <div className="w-full max-w-sm p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-md">
              <span className="text-xs font-bold text-white block">User Input</span>
              <span className="text-[10px] text-slate-400">Face captured via webcam live stream</span>
            </div>

            <ArrowRight className="w-4 h-4 text-indigo-400 rotate-90" />

            {/* Step 2: Preprocessing */}
            <div className="w-full max-w-md p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-md">
              <span className="text-xs font-bold text-cyan-400 block">Preprocessing</span>
              <span className="text-[10px] text-slate-300">Face Alignment, Normalization and Feature Extraction (OpenCV / MediaPipe)</span>
            </div>

            <ArrowRight className="w-4 h-4 text-indigo-400 rotate-90" />

            {/* Step 3: Dual Parallel Engines */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
              <div className="p-3 bg-slate-900 border border-purple-500/40 rounded-lg text-left">
                <span className="text-xs font-bold text-purple-300 block mb-1">Deepfake Detection Engine</span>
                <ul className="text-[10px] text-slate-300 space-y-0.5 list-disc pl-4">
                  <li>Texture Anomaly Analysis</li>
                  <li>Frequency Spectral Artifacts</li>
                  <li>Biological Cues Tracking</li>
                </ul>
              </div>

              <div className="p-3 bg-slate-900 border border-emerald-500/40 rounded-lg text-left">
                <span className="text-xs font-bold text-emerald-300 block mb-1">Liveness Detection Engine</span>
                <ul className="text-[10px] text-slate-300 space-y-0.5 list-disc pl-4">
                  <li>CNN Micro-Pattern Processing</li>
                  <li>Eye Blink Checking (EAR)</li>
                  <li>Facial Micro-Movements</li>
                </ul>
              </div>
            </div>

            <ArrowRight className="w-4 h-4 text-indigo-400 rotate-90" />

            {/* Step 4: Fusion Layer Diamond */}
            <div className="p-3 bg-indigo-950/40 border border-indigo-500/50 rounded-lg max-w-md w-full">
              <span className="text-xs font-bold text-indigo-300 block">Fusion Layer (Disagreement-Aware)</span>
              <span className="text-[10px] text-slate-400">Aggregates evaluation results from both detection engines with conflict mitigation</span>
            </div>

            <ArrowRight className="w-4 h-4 text-indigo-400 rotate-90" />

            {/* Step 5: Final Decision */}
            <div className={`p-3 rounded-lg border max-w-sm w-full font-bold text-xs ${
              isAccepted ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-rose-950/60 border-rose-500 text-rose-300'
            }`}>
              Final Decision: {finalClass}
            </div>
          </div>
        </div>
      )}

      {/* Node Detail Explanations */}
      {activeNode && (
        <div className="p-3 bg-slate-950 border border-indigo-500/30 rounded-lg text-xs font-mono text-slate-300 flex items-start justify-between gap-3 animate-in fade-in duration-150">
          <div>
            <span className="text-indigo-400 font-bold block uppercase mb-1">
              Active Layer: {activeNode.replace('_', ' ')}
            </span>
            <p className="text-slate-400 text-[11px] font-sans">
              {activeNode === 'preprocessing' && "Handles real-time 60fps face detection, affine landmark rotation alignment, and radiometric normalization."}
              {activeNode === 'feature_extraction' && "Orchestrates parallel extraction across EfficientNet texture vectors, 2D-FFT radial spectra, MediaPipe 468-point 3D mesh, and biological cues."}
              {activeNode === 'fusion_core' && "Computes inter-modality statistical variance σ² and pairwise distance Δ_ij to prevent averaging away meaningful detector contradictions."}
            </p>
          </div>
          <button 
            onClick={() => setActiveNode(null)}
            className="text-slate-400 hover:text-white text-[10px] underline cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
