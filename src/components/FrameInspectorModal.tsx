import React, { useRef, useEffect } from 'react';
import { 
  X, 
  Download, 
  Scan, 
  Layers, 
  Activity, 
  Sparkles, 
  Waves, 
  HeartPulse, 
  Grid,
  Check
} from 'lucide-react';
import { FullAnalysisResponse } from '../types/detection';
import { renderFftSpectrumCanvas } from '../services/cvImageProcessing';

interface FrameInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageData: string | null;
  analysis: FullAnalysisResponse | null;
}

export const FrameInspectorModal: React.FC<FrameInspectorModalProps> = ({
  isOpen,
  onClose,
  imageData,
  analysis
}) => {
  const fftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    if (isOpen && analysis && fftCanvasRef.current) {
      renderFftSpectrumCanvas(fftCanvasRef.current, analysis.modalities.frequency.score);
    }
  }, [isOpen, analysis]);

  if (!isOpen || !analysis) return null;

  const handleExportJson = () => {
    const jsonStr = JSON.stringify(analysis, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `academic_detection_frame_${analysis.frameId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(analysis, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#242932] bg-[#111317]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-[#181b21] text-amber-400 border border-[#2d333b]">
              <Scan className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#f0f2f5]">
                Frame Inspection &amp; Spectral Diagnostics
              </h3>
              <p className="text-xs text-[#8b949e]">
                Frame ID: {analysis.frameId} • Timestamp: {new Date(analysis.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Row: Captured Visual vs 2D FFT Spectrum */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Captured Frame */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-3 flex flex-col items-center">
              <span className="text-xs font-semibold text-[#8b949e] uppercase mb-2 self-start tracking-wider">
                Primary Captured Frame (ROI)
              </span>
              <div className="w-full h-56 bg-[#181b21] rounded-md overflow-hidden flex items-center justify-center border border-[#242932]">
                {imageData ? (
                  <img 
                    src={imageData} 
                    alt="Captured ROI" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-[#8b949e]">Image buffer unavailable</span>
                )}
              </div>
            </div>

            {/* 2D FFT Spectral Magnitude */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-3 flex flex-col items-center">
              <span className="text-xs font-semibold text-[#8b949e] uppercase mb-2 self-start flex items-center justify-between w-full tracking-wider">
                <span>2D-FFT Magnitude Spectrum</span>
                <span className="text-amber-400 font-mono font-semibold">
                  Score: {analysis.modalities.frequency.score.toFixed(3)}
                </span>
              </span>
              <div className="w-full h-56 bg-[#0d0f12] rounded-md overflow-hidden flex items-center justify-center border border-[#242932] relative">
                <canvas 
                  ref={fftCanvasRef} 
                  width={224} 
                  height={224} 
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Modality Breakdown in Modal */}
          <div className="space-y-3">
            <h4 className="text-xs text-[#8b949e] font-semibold uppercase tracking-wider">
              Multimodal Sub-Metric Diagnostics
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.entries(analysis.modalities) as [string, import('../types/detection').ModalityResult][]).map(([key, mod]) => (
                <div key={key} className="bg-[#111317] border border-[#242932] rounded-lg p-3">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-semibold text-[#f0f2f5]">{mod.displayName}</span>
                    <span className={`text-xs font-mono font-semibold ${mod.score > 0.55 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {mod.score.toFixed(3)} ({mod.status})
                    </span>
                  </div>
                  <div className="space-y-1 mt-2">
                    {mod.metrics.map((m, idx) => (
                      <div key={idx} className="flex justify-between text-[11px] text-[#8b949e] border-b border-[#242932] py-0.5 font-mono">
                        <span className="truncate pr-2">{m.name}:</span>
                        <span className="text-[#d0d7de] font-medium">{m.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fused Result Summary */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 text-xs">
            <div className="flex justify-between items-center mb-2 pb-2 border-b border-[#242932]">
              <span className="font-semibold text-[#f0f2f5]">Disagreement-Aware Fused Verdict:</span>
              <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-medium font-mono">
                {analysis.fusion.decision}
              </span>
            </div>
            <p className="text-[#d0d7de] font-sans text-xs leading-relaxed mb-3">
              {analysis.fusion.decisionRationale}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#8b949e] font-mono">
              <div>Weighted Score: <strong className="text-[#f0f2f5]">{analysis.fusion.weightedSpoofScore.toFixed(3)}</strong></div>
              <div>Inter-Modality σ²: <strong className="text-amber-400">{analysis.fusion.disagreementMetrics.interModalityVariance.toFixed(5)}</strong></div>
              <div>Calibrated Conf: <strong className="text-emerald-400">{Math.round(analysis.fusion.calibratedConfidence * 100)}%</strong></div>
              <div>Latency: <strong className="text-[#f0f2f5]">{analysis.system.totalLatencyMs}ms</strong></div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-[#242932] bg-[#111317] text-xs">
          <div className="flex items-center gap-2 text-[#8b949e]">
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>Architecture: {analysis.system.phase}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyJson}
              className="px-3 py-1.5 rounded-md bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Layers className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
            <button
              onClick={handleExportJson}
              className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#111317] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
