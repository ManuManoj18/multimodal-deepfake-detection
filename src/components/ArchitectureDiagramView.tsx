import React, { useState } from 'react';
import { 
  Camera, 
  Scan, 
  Layers, 
  Scale, 
  Database, 
  ArrowRight,
  Workflow,
  Network
} from 'lucide-react';
import { FullAnalysisResponse } from '../types/detection';

interface ArchitectureDiagramViewProps {
  currentAnalysis?: FullAnalysisResponse | null;
  isStreaming?: boolean;
}

export const ArchitectureDiagramView: React.FC<ArchitectureDiagramViewProps> = ({
  currentAnalysis
}) => {
  const [selectedDiagram, setSelectedDiagram] = useState<'block_architecture' | 'flowchart'>('block_architecture');
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const finalClass = currentAnalysis?.fusion.final_class || 'LIVE / AUTHENTIC';
  const isAccepted = finalClass === 'LIVE / AUTHENTIC';

  return (
    <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-5">
      {/* Diagram Selector & Title Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#242932]">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-[#f0f2f5]">
              System Architecture &amp; Execution Pipeline
            </h3>
          </div>
          <p className="text-xs text-[#8b949e] mt-0.5">
            Interactive visual model of the Multimodal Fusion Network, Media Preprocessing, and Disagreement Core
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-[#111317] p-1 rounded-md border border-[#242932]">
          <button
            onClick={() => setSelectedDiagram('block_architecture')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
              selectedDiagram === 'block_architecture'
                ? 'bg-amber-500 text-[#111317] font-semibold'
                : 'text-[#8b949e] hover:text-[#d0d7de]'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            System Block Architecture
          </button>
          <button
            onClick={() => setSelectedDiagram('flowchart')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
              selectedDiagram === 'flowchart'
                ? 'bg-amber-500 text-[#111317] font-semibold'
                : 'text-[#8b949e] hover:text-[#d0d7de]'
            }`}
          >
            <ArrowRight className="w-3.5 h-3.5" />
            Operational Flowchart
          </button>
        </div>
      </div>

      {/* DIAGRAM 1: FULL BACKEND BLOCK ARCHITECTURE */}
      {selectedDiagram === 'block_architecture' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#111317] border border-[#242932] rounded-lg overflow-x-auto">
            <div className="min-w-[840px] flex items-stretch gap-3">
              {/* 1. User & Client Interface */}
              <div className="flex flex-col items-center justify-center gap-2 w-36 p-3 bg-[#181b21] border border-[#2d333b] rounded-lg text-center shrink-0">
                <div className="w-10 h-10 rounded-full bg-[#21262d] border border-[#30363d] flex items-center justify-center text-[#d0d7de]">
                  <span className="text-sm font-semibold">👤</span>
                </div>
                <span className="text-xs font-medium text-[#d0d7de]">User Client</span>
                <ArrowRight className="w-4 h-4 text-amber-400 my-1" />
                <div className="p-2 rounded bg-[#111317] border border-[#242932] text-[#d0d7de] w-full">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Camera className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[11px] font-semibold">Video Feed</span>
                  </div>
                  <span className="text-[10px] text-[#8b949e] block">Live Stream (720p/FHD)</span>
                </div>
              </div>

              {/* Arrow to Backend */}
              <div className="flex items-center text-[#8b949e] shrink-0">
                <ArrowRight className="w-5 h-5 text-amber-400" />
              </div>

              {/* 2. BACKEND MASTER CONTAINER */}
              <div className="flex-1 bg-[#181b21] border border-amber-500/40 rounded-lg p-4 relative">
                <div className="absolute -top-3 left-4 px-2 py-0.5 bg-amber-500 text-[#111317] text-[10px] font-bold rounded uppercase tracking-wider font-mono">
                  Analysis Engine
                </div>

                <div className="grid grid-cols-12 gap-3 mt-1">
                  {/* Media Preprocessing Engine (3 Cols) */}
                  <div 
                    onClick={() => setActiveNode('preprocessing')}
                    className={`col-span-3 bg-[#111317] border rounded-lg p-3 transition-colors cursor-pointer hover:border-amber-400 ${
                      activeNode === 'preprocessing' ? 'border-amber-400 ring-1 ring-amber-400 bg-[#181b21]' : 'border-[#242932]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 pb-2 border-b border-[#242932] mb-2.5">
                      <Scan className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <h4 className="text-[11px] font-semibold text-[#f0f2f5] leading-tight">Media Preprocessing</h4>
                        <span className="text-[10px] text-[#8b949e]">(OpenCV, MediaPipe)</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[11px] text-[#8b949e]">
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Face Detection
                      </div>
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Face Alignment
                      </div>
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Normalization
                      </div>
                    </div>
                  </div>

                  {/* Feature Extraction Engines (5 Cols) */}
                  <div 
                    onClick={() => setActiveNode('feature_extraction')}
                    className={`col-span-5 bg-[#111317] border rounded-lg p-3 transition-colors cursor-pointer hover:border-amber-400 ${
                      activeNode === 'feature_extraction' ? 'border-amber-400 ring-1 ring-amber-400 bg-[#181b21]' : 'border-[#242932]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 pb-2 border-b border-[#242932] mb-2.5">
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <h4 className="text-[11px] font-semibold text-[#f0f2f5] leading-tight">Feature Extraction</h4>
                        <span className="text-[10px] text-[#8b949e]">Parallel 4-Modality Processing</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-[11px]">
                      {/* Texture */}
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932]">
                        <span className="text-[#d0d7de] font-semibold block">Texture Analysis</span>
                        <span className="text-[#8b949e] text-[10px]">Extract texture vectors &amp; compression artifacts</span>
                      </div>
                      {/* Biological Cues */}
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932]">
                        <span className="text-[#d0d7de] font-semibold block">Biological Liveness (EAR &amp; Blink)</span>
                        <span className="text-[#8b949e] text-[10px]">Measure eye, lip micro-movements &amp; pulse</span>
                      </div>
                      {/* Landmark Coherence */}
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932]">
                        <span className="text-[#d0d7de] font-semibold block">Landmark Coherence Analysis</span>
                        <span className="text-[#8b949e] text-[10px]">468 Landmark 3D spatial stability</span>
                      </div>
                    </div>
                  </div>

                  {/* Disagreement-Aware Fusion Engine (4 Cols) */}
                  <div 
                    onClick={() => setActiveNode('fusion_core')}
                    className={`col-span-4 bg-[#111317] border rounded-lg p-3 transition-colors cursor-pointer hover:border-amber-400 ${
                      activeNode === 'fusion_core' ? 'border-amber-400 ring-1 ring-amber-400 bg-[#181b21]' : 'border-[#242932]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 pb-2 border-b border-[#242932] mb-2.5">
                      <Scale className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <h4 className="text-[11px] font-semibold text-[#f0f2f5] leading-tight">Disagreement Fusion</h4>
                        <span className="text-[10px] text-[#8b949e]">Conflict Calibration</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Conflict Resolution
                      </div>
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Variance Penalty Weighting
                      </div>
                      <div className="p-1.5 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Calibrated Classification
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Arrow to Final Decision */}
              <div className="flex items-center text-[#8b949e] shrink-0">
                <ArrowRight className="w-5 h-5 text-amber-400" />
              </div>

              {/* 3. Final Decision Block */}
              <div className="flex flex-col items-center justify-center gap-2.5 w-36 shrink-0">
                <div className="w-full p-3 bg-[#181b21] border border-[#2d333b] rounded-lg text-center">
                  <span className="text-xs font-semibold text-[#f0f2f5] block mb-1">
                    Authentication Verdict
                  </span>
                  <div className={`p-1.5 rounded border text-center text-xs font-medium transition-colors ${
                    isAccepted 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold' 
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400 font-semibold'
                  }`}>
                    {isAccepted ? 'Accept (Authentic)' : 'Reject (Manipulated)'}
                  </div>
                </div>
              </div>
            </div>

            {/* Storage Logging Block */}
            <div className="mt-3 pt-3 border-t border-[#242932] flex items-center justify-between text-xs text-[#8b949e]">
              <div className="flex items-center gap-2 p-2 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de]">
                <Database className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="font-medium text-[#f0f2f5] block">Telemetry Store</span>
                  <span className="text-[10px] text-[#8b949e]">Prediction Logs, Inter-Modality Variance, Audit Trails</span>
                </div>
              </div>
              <span className="text-xs text-[#8b949e] hidden sm:inline">
                Zero Cloud Leakage • Ephemeral In-Memory Storage
              </span>
            </div>
          </div>
        </div>
      )}

      {/* DIAGRAM 2: OPERATIONAL FLOWCHART */}
      {selectedDiagram === 'flowchart' && (
        <div className="p-5 bg-[#111317] border border-[#242932] rounded-lg space-y-3">
          <div className="max-w-xl mx-auto flex flex-col items-center space-y-2 text-center text-xs">
            {/* Step 1: User Input */}
            <div className="w-full max-w-sm p-3 bg-[#181b21] border border-[#2d333b] rounded-lg">
              <span className="text-xs font-semibold text-[#f0f2f5] block">1. Frame Ingestion</span>
              <span className="text-[11px] text-[#8b949e]">Video frame ingested via live webcam or sample</span>
            </div>

            <ArrowRight className="w-4 h-4 text-amber-400 rotate-90" />

            {/* Step 2: Preprocessing */}
            <div className="w-full max-w-md p-3 bg-[#181b21] border border-[#2d333b] rounded-lg">
              <span className="text-xs font-semibold text-amber-400 block">2. Preprocessing &amp; Normalization</span>
              <span className="text-[11px] text-[#8b949e]">Face detection, affine alignment, and RGB normalization</span>
            </div>

            <ArrowRight className="w-4 h-4 text-amber-400 rotate-90" />

            {/* Step 3: Dual Parallel Engines */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
              <div className="p-3 bg-[#181b21] border border-[#2d333b] rounded-lg text-left">
                <span className="text-xs font-semibold text-[#d0d7de] block mb-1">Deepfake Detection</span>
                <ul className="text-[11px] text-[#8b949e] space-y-0.5 list-disc pl-4">
                  <li>Texture Anomaly Vectors</li>
                  <li>Frequency Radial Spectra</li>
                  <li>Landmark Coherence</li>
                </ul>
              </div>

              <div className="p-3 bg-[#181b21] border border-[#2d333b] rounded-lg text-left">
                <span className="text-xs font-semibold text-[#d0d7de] block mb-1">Liveness Verification</span>
                <ul className="text-[11px] text-[#8b949e] space-y-0.5 list-disc pl-4">
                  <li>Eye Aspect Ratio (EAR)</li>
                  <li>Blink Rate Telemetry</li>
                  <li>Micro-Movement Cues</li>
                </ul>
              </div>
            </div>

            <ArrowRight className="w-4 h-4 text-amber-400 rotate-90" />

            {/* Step 4: Fusion Layer */}
            <div className="p-3 bg-[#181b21] border border-amber-500/40 rounded-lg max-w-md w-full">
              <span className="text-xs font-semibold text-amber-400 block">3. Disagreement-Aware Fusion Layer</span>
              <span className="text-[11px] text-[#8b949e]">Calculates inter-modality variance σ² and adjusts confidence calibration</span>
            </div>

            <ArrowRight className="w-4 h-4 text-amber-400 rotate-90" />

            {/* Step 5: Final Decision */}
            <div className={`p-3 rounded-lg border max-w-sm w-full font-semibold text-xs ${
              isAccepted 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              Verdict: {finalClass}
            </div>
          </div>
        </div>
      )}

      {/* Node Detail Explanations */}
      {activeNode && (
        <div className="p-3 bg-[#111317] border border-[#242932] rounded-md text-xs text-[#8b949e] flex items-start justify-between gap-3">
          <div>
            <span className="text-amber-400 font-semibold block uppercase mb-0.5 text-[11px]">
              Active Layer: {activeNode.replace('_', ' ')}
            </span>
            <p className="text-xs text-[#d0d7de]">
              {activeNode === 'preprocessing' && "Handles real-time 60fps face detection, affine landmark rotation alignment, and radiometric normalization."}
              {activeNode === 'feature_extraction' && "Orchestrates parallel extraction across texture vectors, 2D-FFT radial spectra, MediaPipe 468-point 3D mesh, and biological cues."}
              {activeNode === 'fusion_core' && "Computes inter-modality statistical variance σ² and pairwise distance Δ_ij to prevent averaging away meaningful detector contradictions."}
            </p>
          </div>
          <button 
            onClick={() => setActiveNode(null)}
            className="text-[#8b949e] hover:text-[#d0d7de] text-xs cursor-pointer underline"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
