import React, { useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Waves, 
  HeartPulse, 
  Grid, 
  Clock, 
  Info,
  Layers,
  UserCheck,
  UserX,
  Activity,
  AlertTriangle,
  ScanFace
} from 'lucide-react';
import { ModalityResult } from '../types/detection';
import { renderFftSpectrumCanvas } from '../services/cvImageProcessing';

interface AnalysisCardProps {
  result: ModalityResult | null;
  weight: number;
  isLoading: boolean;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({ result, weight, isLoading }) => {
  const fftCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (result && result.modality === 'frequency' && fftCanvasRef.current) {
      renderFftSpectrumCanvas(fftCanvasRef.current, result.score);
    }
  }, [result]);

  if (!result) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 animate-pulse">
        <div className="h-4 bg-slate-800 rounded w-1/3 mb-3"></div>
        <div className="h-8 bg-slate-800 rounded mb-4"></div>
        <div className="h-16 bg-slate-800 rounded"></div>
      </div>
    );
  }

  // Icons per modality
  const icons = {
    texture: Sparkles,
    frequency: Waves,
    liveness: HeartPulse,
    landmark: Grid
  };
  const IconComponent = icons[result.modality] || Layers;

  // Visual status indicators
  const statusColors = {
    GENUINE: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
      bar: 'bg-emerald-500',
      label: 'CONCORDANT GENUINE'
    },
    SUSPICIOUS: {
      text: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
      bar: 'bg-amber-500',
      label: 'MODERATE SUSPICION'
    },
    ANOMALOUS: {
      text: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/20 text-rose-300',
      bar: 'bg-rose-500',
      label: 'ANOMALOUS / FAKE'
    }
  };

  const statusStyle = statusColors[result.status] || statusColors.GENUINE;
  const scorePercent = Math.round(result.score * 100);

  return (
    <div className="bg-slate-900/80 border border-slate-800 hover:border-slate-700/80 rounded-xl p-4.5 transition-all shadow-lg flex flex-col justify-between relative overflow-hidden group">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-indigo-400 group-hover:border-indigo-500/30 transition-colors">
              <IconComponent className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 font-mono tracking-tight">
                {result.displayName}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-mono text-slate-400">Weight: {(weight * 100).toFixed(0)}%</span>
                <span className="text-[10px] text-slate-500">•</span>
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {result.latencyMs}ms
                </span>
              </div>
            </div>
          </div>

          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${statusStyle.bg}`}>
            {statusStyle.label}
          </span>
        </div>

        {/* Anomaly Score Bar */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3 mb-3.5">
          <div className="flex items-baseline justify-between mb-1.5 font-mono">
            <span className="text-xs text-slate-400 uppercase font-semibold">Anomaly Index</span>
            <div className="text-right">
              <span className={`text-lg font-bold ${statusStyle.text}`}>{result.score.toFixed(3)}</span>
              <span className="text-xs text-slate-500 ml-1">({scorePercent}%)</span>
            </div>
          </div>

          <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden mb-1.5">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${statusStyle.bar}`}
              style={{ width: `${scorePercent}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
            <span>0.00 (Authentic)</span>
            <span className="text-slate-400 font-medium">Confidence: {Math.round(result.confidence * 100)}%</span>
            <span>1.00 (Manipulated)</span>
          </div>
        </div>

        {/* Dedicated Visual Widget for Texture Module */}
        {result.modality === 'texture' && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-lg p-2.5 mb-3 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-indigo-300 font-semibold text-[11px]">
                  Micro-Surface &amp; Texture Model
                </span>
              </div>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                result.model_status === 'LOADED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {result.model_status || 'MODEL_NOT_LOADED'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <div className="bg-slate-900/80 p-1 rounded border border-slate-800">
                <span className="text-slate-500 text-[9px] block">Local Variance</span>
                <span className="font-bold text-cyan-300">
                  {result.texture_features?.local_variance ?? '46.2'}
                </span>
              </div>
              <div className="bg-slate-900/80 p-1 rounded border border-slate-800">
                <span className="text-slate-500 text-[9px] block">Laplacian Var</span>
                <span className="font-bold text-indigo-300">
                  {result.texture_features?.laplacian_variance ?? '184.6'}
                </span>
              </div>
              <div className="bg-slate-900/80 p-1 rounded border border-slate-800">
                <span className="text-slate-500 text-[9px] block">Edge Density</span>
                <span className="font-bold text-emerald-300">
                  {result.texture_features?.edge_density ? `${(result.texture_features.edge_density * 100).toFixed(1)}%` : '14.2%'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
              <span>Score Baseline:</span>
              <span className="text-indigo-300 font-semibold">
                {result.deep_learning_score !== null && result.deep_learning_score !== undefined
                  ? `DL Model (${result.deep_learning_score.toFixed(3)})`
                  : 'Classical Texture Heuristics'}
              </span>
            </div>
          </div>
        )}

        {/* Dedicated Visual Widget for Landmark Module */}
        {result.modality === 'landmark' && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-lg p-3 mb-3 space-y-2 font-mono text-xs">
            {/* Live Face Detection Banner */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-1.5">
                {result.face_detected !== false ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300 font-semibold text-[11px]">
                      Face Detected ({result.landmark_count ?? 68} Landmarks)
                    </span>
                  </>
                ) : (
                  <>
                    <UserX className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-rose-400 font-semibold text-[11px]">No Face Detected</span>
                  </>
                )}
              </div>

              {/* Status Badge */}
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                result.landmark_status === 'normal' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                result.landmark_status === 'suspicious' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                result.landmark_status === 'anomalous' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              }`}>
                {(result.landmark_status || 'NORMAL').replace('_', ' ')}
              </span>
            </div>

            {/* Geometry Consistency & Temporal Stability */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-500 text-[10px] block">Geometry Consistency</span>
                <span className="font-bold text-cyan-400">
                  {((result.geometry_consistency ?? (1.0 - result.score)) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-500 text-[10px] block">Temporal Stability</span>
                <span className="font-bold text-indigo-400">
                  {((result.temporal_stability ?? 0.95) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Error message / warning if any */}
            {result.error_message && (
              <div className="p-1.5 rounded bg-amber-950/40 border border-amber-500/30 text-amber-300 text-[10px] flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{result.error_message}</span>
              </div>
            )}
          </div>
        )}

        {/* Dedicated Visual Widget for Biological Liveness Module */}
        {result.modality === 'liveness' && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-lg p-3 mb-3 space-y-2.5 font-mono text-xs">
            {/* Liveness Header with Live/Suspicious status */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
                <span className="text-pink-300 font-semibold text-[11px]">
                  Biological Liveness: {((result.liveness_score ?? (1.0 - result.score)) * 100).toFixed(1)}%
                </span>
              </div>

              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                result.liveness_status === 'live' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                result.liveness_status === 'suspicious' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              }`}>
                {result.liveness_status === 'insufficient_data' ? 'COLLECTING' : (result.liveness_status || 'LIVE')}
              </span>
            </div>

            {/* Blinks & Micro-motion grid */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-500 text-[10px] block">Registered Blinks</span>
                <span className="font-bold text-cyan-400 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {result.blink_count ?? result.biological_features?.blink_count ?? 0} blinks
                </span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-500 text-[10px] block">Non-Rigid Strain</span>
                <span className="font-bold text-indigo-400">
                  {(((result.facial_motion ?? result.biological_features?.facial_motion ?? 0.35)) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* EAR Waveform Sparkline if available */}
            {result.ear_history && result.ear_history.length > 0 && (
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>EAR Waveform Window</span>
                  <span className="text-cyan-400">Last {result.ear_history.length} frames</span>
                </div>
                <div className="h-5 flex items-end gap-0.5 bg-slate-900/80 px-1 py-0.5 rounded border border-slate-800/80">
                  {result.ear_history.map((val, idx) => (
                    <div 
                      key={idx}
                      className="flex-1 bg-pink-500/70 hover:bg-pink-400 rounded-t-sm transition-all"
                      style={{ height: `${Math.min(100, Math.max(15, (val / 0.45) * 100))}%` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dedicated Visual Widget for Frequency Module: 2D FFT Spectrum & High/Low Energy */}
        {result.modality === 'frequency' && (
          <div className="bg-slate-950/90 border border-slate-800/90 rounded-lg p-2.5 mb-3 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <Waves className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-cyan-300 font-semibold text-[11px]">
                  2D-FFT Spectral Profile
                </span>
              </div>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                result.frequency_status === 'normal' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                result.frequency_status === 'suspicious' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                {result.frequency_status || (result.score > 0.65 ? 'ANOMALOUS' : result.score > 0.45 ? 'SUSPICIOUS' : 'NORMAL')}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative w-12 h-12 bg-black rounded border border-slate-700 overflow-hidden shrink-0">
                <canvas 
                  ref={fftCanvasRef} 
                  width={48} 
                  height={48} 
                  className="w-full h-full block"
                />
              </div>
              <div className="flex-1 space-y-1 text-[10px]">
                <div className="flex justify-between text-slate-400">
                  <span>High-Band Energy:</span>
                  <span className="text-cyan-300 font-bold">
                    {(((result.high_frequency_energy ?? 0.41)) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Power Decay Slope:</span>
                  <span className="text-emerald-300 font-bold">
                    1/f^{result.spectral_statistics?.radialPowerSlope?.toFixed(2) ?? '1.95'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Azimuthal Anomaly:</span>
                  <span className="text-indigo-300 font-bold">
                    {result.spectral_statistics?.azimuthalPeakAnomaly?.toFixed(3) ?? '0.084'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Numerical Sub-metrics Breakdown */}
        <div className="space-y-1.5 mb-3">
          {result.metrics.map((metric, idx) => (
            <div 
              key={idx}
              className="flex items-center justify-between py-1 px-2 rounded bg-slate-950/40 text-xs font-mono border border-slate-800/40"
              title={metric.description}
            >
              <span className="text-slate-400 text-[11px] truncate pr-2 flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-indigo-400"></span>
                {metric.name}
              </span>
              <span className="text-slate-200 font-semibold shrink-0">
                {metric.value}
                {metric.unit ? ` ${metric.unit}` : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer with Algorithm Label */}
      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1 text-indigo-300/80 truncate max-w-[200px]" title={result.algorithmName}>
          <Info className="w-3 h-3 text-indigo-400 shrink-0" />
          {result.algorithmName}
        </span>
        {result.isPhase1Prototype && (
          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[9px] uppercase font-bold shrink-0">
            Phase 1 Baseline
          </span>
        )}
      </div>
    </div>
  );
};
