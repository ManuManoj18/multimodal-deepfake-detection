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
    <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-3 sm:p-4 shadow-lg overflow-x-auto">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800 text-[11px] font-mono">
        <span className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          End-to-End Multimodal Analysis Pipeline
        </span>
        <span className="text-slate-500 text-[10px]">
          9 Stage Sequential Processing Architecture
        </span>
      </div>

      <div className="flex items-center gap-1.5 min-w-max">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isLast = idx === stages.length - 1;
          const isDecision = stage.id === 'decision';
          const isFusion = stage.id === 'fusion';

          let badgeStyle = 'bg-slate-950/80 border-slate-800 text-slate-300';
          if (isDecision) {
            badgeStyle = finalClass === 'LIVE / AUTHENTIC'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : finalClass === 'SUSPICIOUS'
              ? 'bg-purple-950/40 border-purple-500/40 text-purple-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300';
          } else if (isFusion) {
            badgeStyle = 'bg-indigo-950/40 border-indigo-500/30 text-indigo-300';
          }

          return (
            <React.Fragment key={stage.id}>
              <div className={`px-2.5 py-1.5 rounded-lg border flex flex-col items-center justify-center text-center font-mono ${badgeStyle}`}>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Icon className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[10px] font-bold text-white whitespace-nowrap">{stage.name}</span>
                </div>
                <span className="text-[9px] text-slate-400 max-w-[120px] truncate">{stage.metric}</span>
              </div>
              {!isLast && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
