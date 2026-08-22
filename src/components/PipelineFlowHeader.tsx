import React from 'react';
import { 
  Camera, 
  Scan, 
  Layers, 
  Activity, 
  HeartPulse, 
  GitCommit, 
  Scale, 
  ShieldCheck, 
  FileText,
  ChevronRight
} from 'lucide-react';
import { FullAnalysisResponse } from '../types/detection';

interface PipelineFlowHeaderProps {
  currentAnalysis: FullAnalysisResponse | null;
  isStreaming: boolean;
  activeStage?: string;
}

export const PipelineFlowHeader: React.FC<PipelineFlowHeaderProps> = ({
  currentAnalysis,
  isStreaming
}) => {
  const finalClass = currentAnalysis?.fusion.final_class || 'LIVE / AUTHENTIC';

  const stages = [
    {
      id: 'webcam',
      name: '1. WEBCAM',
      icon: Camera,
      status: isStreaming ? 'ACTIVE' : 'IDLE',
      metric: isStreaming ? 'Optical Live' : 'Standby'
    },
    {
      id: 'face_detection',
      name: '2. FACE DETECTION',
      icon: Scan,
      status: currentAnalysis?.faceDetected ? 'ACTIVE' : 'IDLE',
      metric: currentAnalysis?.faceDetected ? '68-Pt Aligned' : 'Searching'
    },
    {
      id: 'texture',
      name: '3. TEXTURE ANALYSIS',
      icon: Layers,
      status: currentAnalysis?.modalities.texture ? 'ACTIVE' : 'IDLE',
      metric: currentAnalysis ? `${(currentAnalysis.modalities.texture.score * 100).toFixed(0)}% Anomaly` : '—'
    },
    {
      id: 'frequency',
      name: '4. FREQUENCY ANALYSIS',
      icon: Activity,
      status: currentAnalysis?.modalities.frequency ? 'ACTIVE' : 'IDLE',
      metric: currentAnalysis ? `${(currentAnalysis.modalities.frequency.score * 100).toFixed(0)}% FFT` : '—'
    },
    {
      id: 'liveness',
      name: '5. BIOLOGICAL LIVENESS',
      icon: HeartPulse,
      status: currentAnalysis?.modalities.liveness ? 'ACTIVE' : 'IDLE',
      metric: currentAnalysis ? `${(currentAnalysis.modalities.liveness.score * 100).toFixed(0)}% Spoof` : '—'
    },
    {
      id: 'landmarks',
      name: '6. FACIAL LANDMARKS',
      icon: GitCommit,
      status: currentAnalysis?.modalities.landmark ? 'ACTIVE' : 'IDLE',
      metric: currentAnalysis ? `${(currentAnalysis.modalities.landmark.score * 100).toFixed(0)}% Jitter` : '—'
    },
    {
      id: 'fusion',
      name: '7. DISAGREEMENT FUSION',
      icon: Scale,
      status: currentAnalysis?.fusion ? 'ACTIVE' : 'IDLE',
      metric: currentAnalysis ? `D=${( (currentAnalysis.fusion.disagreement_score ?? currentAnalysis.fusion.disagreementMetrics.conflictEntropy) * 100 ).toFixed(0)}%` : '—'
    },
    {
      id: 'decision',
      name: '8. FINAL DECISION',
      icon: ShieldCheck,
      status: currentAnalysis ? 'ACTIVE' : 'IDLE',
      metric: finalClass
    },
    {
      id: 'explanation',
      name: '9. VISUAL EXPLANATION',
      icon: FileText,
      status: currentAnalysis ? 'ACTIVE' : 'IDLE',
      metric: '5-Point Audit'
    }
  ];

  return (
    <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3 sm:p-4 overflow-x-auto text-[#d0d7de]">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#242932] text-xs">
        <span className="text-[#8b949e] font-semibold uppercase tracking-wider flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          End-to-End Multimodal Analysis Pipeline
        </span>
        <span className="text-[#8b949e] text-[11px]">
          9 Stage Sequential Processing Architecture
        </span>
      </div>

      <div className="flex items-center gap-1.5 min-w-max">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isLast = idx === stages.length - 1;
          const isDecision = stage.id === 'decision';
          const isFusion = stage.id === 'fusion';

          let badgeStyle = 'bg-[#111317] border-[#242932] text-[#d0d7de]';
          if (isDecision) {
            badgeStyle = finalClass === 'LIVE / AUTHENTIC'
              ? 'bg-[#21262d] border-[#30363d] text-[#f0f2f5]'
              : finalClass === 'SUSPICIOUS'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-amber-500/10 border-amber-500/40 text-amber-400';
          } else if (isFusion) {
            badgeStyle = 'bg-[#21262d] border-[#30363d] text-[#f0f2f5]';
          }

          return (
            <React.Fragment key={stage.id}>
              <div className={`px-2.5 py-1.5 rounded border flex flex-col items-center justify-center text-center ${badgeStyle}`}>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Icon className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[10px] font-semibold text-[#f0f2f5] whitespace-nowrap">{stage.name}</span>
                </div>
                <span className="text-[10px] text-[#8b949e] font-mono max-w-[120px] truncate">{stage.metric}</span>
              </div>
              {!isLast && (
                <ChevronRight className="w-3.5 h-3.5 text-[#8b949e] shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
