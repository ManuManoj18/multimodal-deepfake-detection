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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono">
                FRAME INSPECTION &amp; SPECTRAL DIAGNOSTICS
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Frame ID: {analysis.frameId} • Timestamp: {new Date(analysis.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Row: Captured Visual vs 2D FFT Spectrum */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Captured Frame */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col items-center">
              <span className="text-xs font-mono text-slate-400 uppercase mb-2 self-start">
                Primary Captured Frame (ROI)
              </span>
              <div className="w-full h-56 bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center border border-slate-800">
                {imageData ? (
                  <img 
                    src={imageData} 
                    alt="Captured ROI" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-xs font-mono text-slate-500">Image buffer unavailable</span>
                )}
              </div>
            </div>

            {/* 2D FFT Spectral Magnitude */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col items-center">
              <span className="text-xs font-mono text-slate-400 uppercase mb-2 self-start flex items-center justify-between w-full">
                <span>2D-FFT Magnitude Spectrum</span>
                <span className="text-indigo-400 font-bold">
                  Score: {analysis.modalities.frequency.score.toFixed(3)}
                </span>
              </span>
              <div className="w-full h-56 bg-black rounded-lg overflow-hidden flex items-center justify-center border border-slate-800 relative">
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
            <h4 className="text-xs font-mono text-slate-300 font-bold uppercase tracking-wider">
              Multimodal Sub-Metric Diagnostics
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              {(Object.entries(analysis.modalities) as [string, import('../types/detection').ModalityResult][]).map(([key, mod]) => (
                <div key={key} className="bg-slate-950/70 border border-slate-800 rounded-lg p-3">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-slate-200">{mod.displayName}</span>
                    <span className={`text-xs font-bold ${mod.score > 0.55 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {mod.score.toFixed(3)} ({mod.status})
                    </span>
                  </div>
                  <div className="space-y-1 mt-2">
                    {mod.metrics.map((m, idx) => (
                      <div key={idx} className="flex justify-between text-[11px] text-slate-400 border-b border-slate-900 py-0.5">
                        <span className="truncate pr-2">{m.name}:</span>
                        <span className="text-slate-300 font-semibold">{m.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fused Result Summary */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs">
            <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-200">Disagreement-Aware Fused Verdict:</span>
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold">
                {analysis.fusion.decision}
              </span>
            </div>
            <p className="text-slate-300 font-sans text-xs leading-relaxed mb-3">
              {analysis.fusion.decisionRationale}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400">
              <div>Weighted Score: <strong className="text-white">{analysis.fusion.weightedSpoofScore.toFixed(3)}</strong></div>
              <div>Inter-Modality σ²: <strong className="text-purple-400">{analysis.fusion.disagreementMetrics.interModalityVariance.toFixed(5)}</strong></div>
              <div>Calibrated Conf: <strong className="text-emerald-400">{Math.round(analysis.fusion.calibratedConfidence * 100)}%</strong></div>
              <div>Processing Latency: <strong className="text-cyan-400">{analysis.system.totalLatencyMs}ms</strong></div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-800 bg-slate-950/60 font-mono text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Architecture: {analysis.system.phase}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyJson}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Layers className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
            <button
              onClick={handleExportJson}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-900/30 cursor-pointer"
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
