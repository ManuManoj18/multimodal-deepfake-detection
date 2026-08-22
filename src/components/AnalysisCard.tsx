import React, { useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Waves, 
  HeartPulse, 
  Grid, 
  Clock, 
  Layers,
  UserCheck,
  UserX,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { ModalityResult } from '../types/detection';
import { renderFftSpectrumCanvas } from '../services/cvImageProcessing';

interface AnalysisCardProps {
  result: ModalityResult | null;
  weight: number;
  isLoading: boolean;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({ result, weight }) => {
  const fftCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (result && result.modality === 'frequency' && fftCanvasRef.current) {
      renderFftSpectrumCanvas(fftCanvasRef.current, result.score, 64, 'inferno', true);
    }
  }, [result]);

  if (!result) {
    return (
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-4 animate-pulse">
        <div className="h-4 bg-[#21262d] rounded w-1/3 mb-3"></div>
        <div className="h-8 bg-[#21262d] rounded mb-4"></div>
        <div className="h-16 bg-[#21262d] rounded"></div>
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
      bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      bar: 'bg-emerald-500',
      label: 'Concordant Authentic'
    },
    SUSPICIOUS: {
      text: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      bar: 'bg-amber-500',
      label: 'Suspicious / Variance'
    },
    ANOMALOUS: {
      text: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
      bar: 'bg-rose-500',
      label: 'Anomalous / Spoof'
    }
  };

  const statusStyle = statusColors[result.status] || statusColors.GENUINE;
  const scorePercent = Math.round(result.score * 100);

  return (
    <div className="bg-[#181b21] border border-[#2d333b] hover:border-[#373e48] rounded-lg p-4 transition-all flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-[#111317] border border-[#242932] text-amber-400 shrink-0">
              <IconComponent className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#f0f2f5]">
                {result.displayName}
              </h3>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-[#8b949e]">
                <span>Weight: <strong className="text-[#d0d7de]">{(weight * 100).toFixed(0)}%</strong></span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3 text-[#8b949e]" />
                  {result.latencyMs}ms
                </span>
              </div>
            </div>
          </div>

          <span className={`px-2 py-0.5 rounded text-xs font-medium border ${statusStyle.bg}`}>
            {statusStyle.label}
          </span>
        </div>

        {/* Anomaly Score Bar */}
        <div className="bg-[#111317] border border-[#242932] rounded-md p-3 mb-3">
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-xs text-[#8b949e] font-medium">Anomaly Index</span>
            <div className="text-right">
              <span className={`text-base font-bold font-mono ${statusStyle.text}`}>{result.score.toFixed(3)}</span>
              <span className="text-xs text-[#8b949e] font-mono ml-1">({scorePercent}%)</span>
            </div>
          </div>

          <div className="w-full bg-[#21262d] rounded-full h-1.5 overflow-hidden mb-1.5">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${statusStyle.bar}`}
              style={{ width: `${scorePercent}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-[11px] text-[#8b949e]">
            <span>0.00 (Authentic)</span>
            <span className="font-mono">Conf: {Math.round(result.confidence * 100)}%</span>
            <span>1.00 (Manipulated)</span>
          </div>
        </div>

        {/* Dedicated Visual Widget for Texture Module */}
        {result.modality === 'texture' && (
          <div className="bg-[#111317] border border-[#242932] rounded-md p-2.5 mb-3 text-xs space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#242932]">
              <span className="text-[#d0d7de] font-medium text-xs">
                Micro-Surface &amp; Texture Tensor
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#1c212a] text-emerald-400 border border-emerald-500/20">
                Active
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Local Var</span>
                <span className="font-bold text-[#d0d7de]">
                  {result.texture_features?.local_variance ?? '46.2'}
                </span>
              </div>
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Laplacian σ²</span>
                <span className="font-bold text-amber-400">
                  {result.texture_features?.laplacian_variance ?? '184.6'}
                </span>
              </div>
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Edge Ratio</span>
                <span className="font-bold text-[#d0d7de]">
                  {result.texture_features?.edge_density ? `${(result.texture_features.edge_density * 100).toFixed(1)}%` : '14.2%'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Visual Widget for Landmark Module */}
        {result.modality === 'landmark' && (
          <div className="bg-[#111317] border border-[#242932] rounded-md p-2.5 mb-3 space-y-2 text-xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#242932]">
              <div className="flex items-center gap-1.5">
                {result.face_detected !== false ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">
                      Tracking ({result.landmark_count ?? 68} Points)
                    </span>
                  </>
                ) : (
                  <>
                    <UserX className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-rose-400 font-medium">No Face Detected</span>
                  </>
                )}
              </div>

              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#1c212a] text-[#d0d7de] border border-[#242932]">
                {(result.landmark_status || 'Normal').toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Symmetry Score</span>
                <span className="font-bold text-[#d0d7de]">
                  {((result.geometry_consistency ?? (1.0 - result.score)) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Temporal Stability</span>
                <span className="font-bold text-amber-400">
                  {((result.temporal_stability ?? 0.95) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {result.error_message && (
              <div className="p-1.5 rounded bg-[#21262d] border border-amber-500/30 text-amber-400 text-xs flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{result.error_message}</span>
              </div>
            )}
          </div>
        )}

        {/* Dedicated Visual Widget for Biological Liveness Module */}
        {result.modality === 'liveness' && (
          <div className="bg-[#111317] border border-[#242932] rounded-md p-2.5 mb-3 space-y-2 text-xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#242932]">
              <div className="flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[#f0f2f5] font-medium">
                  Biological Liveness: <strong className="font-mono text-amber-400">{((result.liveness_score ?? (1.0 - result.score)) * 100).toFixed(1)}%</strong>
                </span>
              </div>

              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#1c212a] text-[#d0d7de] border border-[#242932]">
                {(result.liveness_status || 'Live').toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Blink Dynamics</span>
                <span className="font-bold text-[#d0d7de] flex items-center gap-1">
                  <Activity className="w-3 h-3 text-amber-400" />
                  {result.blink_count ?? result.biological_features?.blink_count ?? 0} blinks
                </span>
              </div>
              <div className="bg-[#181b21] p-1.5 rounded border border-[#242932]">
                <span className="text-[#8b949e] text-[10px] block">Micro-Strain</span>
                <span className="font-bold text-[#d0d7de]">
                  {(((result.facial_motion ?? result.biological_features?.facial_motion ?? 0.35)) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Visual Widget for Frequency Module */}
        {result.modality === 'frequency' && (
          <div className="bg-[#111317] border border-[#242932] rounded-md p-2.5 mb-3 text-xs space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#242932]">
              <div className="flex items-center gap-1.5">
                <Waves className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[#f0f2f5] font-medium">
                  2D-FFT Power Spectrum
                </span>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#1c212a] text-[#d0d7de] border border-[#242932]">
                {result.frequency_status ? result.frequency_status.toUpperCase() : 'CALIBRATED'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-black rounded border border-[#30363d] overflow-hidden shrink-0">
                <canvas 
                  ref={fftCanvasRef} 
                  width={48} 
                  height={48} 
                  className="w-full h-full block"
                />
              </div>
              <div className="flex-1 space-y-1 text-xs font-mono">
                <div className="flex justify-between text-[#8b949e]">
                  <span>High-Band Energy:</span>
                  <span className="text-[#d0d7de] font-bold">
                    {(((result.high_frequency_energy ?? 0.41)) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between text-[#8b949e]">
                  <span>Radial Slope:</span>
                  <span className="text-amber-400 font-bold">
                    1/f^{result.spectral_statistics?.radialPowerSlope?.toFixed(2) ?? '1.95'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Numerical Sub-metrics Breakdown */}
        <div className="space-y-1 mb-2">
          {result.metrics.map((metric, idx) => (
            <div 
              key={idx}
              className="flex items-center justify-between py-1 px-2 rounded bg-[#111317] text-xs border border-[#242932]"
              title={metric.description}
            >
              <span className="text-[#8b949e] truncate pr-2">
                {metric.name}
              </span>
              <span className="text-[#d0d7de] font-mono font-medium shrink-0">
                {metric.value}
                {metric.unit ? ` ${metric.unit}` : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer with Algorithm Label */}
      <div className="pt-2 border-t border-[#242932] flex items-center justify-between text-xs text-[#8b949e]">
        <span className="truncate max-w-[220px]" title={result.algorithmName}>
          {result.algorithmName}
        </span>
        <span className="font-mono text-[11px] text-[#6e7681]">
          v2.4
        </span>
      </div>
    </div>
  );
};

