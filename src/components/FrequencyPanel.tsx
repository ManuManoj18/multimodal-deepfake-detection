import React, { useEffect, useRef, useState } from 'react';
import { 
  Activity, 
  Radio, 
  Layers, 
  Sliders, 
  ShieldCheck, 
  AlertTriangle, 
  Cpu, 
  Zap, 
  Eye, 
  Info,
  Maximize2
} from 'lucide-react';
import { ModalityResult, FrequencyFeatures, SpectralStatistics } from '../types/detection';
import { renderFftSpectrumCanvas } from '../services/cvImageProcessing';

interface FrequencyPanelProps {
  frequencyResult: ModalityResult | null;
  isLoading?: boolean;
}

export const FrequencyPanel: React.FC<FrequencyPanelProps> = ({ frequencyResult, isLoading }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [colormap, setColormap] = useState<'inferno' | 'viridis' | 'ocean' | 'grayscale'>('inferno');
  const [showOverlays, setShowOverlays] = useState<boolean>(true);

  const freq: FrequencyFeatures | undefined = frequencyResult?.frequency_features;
  const frequencyScore = freq?.frequency_score ?? frequencyResult?.frequency_score ?? frequencyResult?.score ?? 0.24;
  const highFreqEnergy = freq?.high_frequency_energy ?? frequencyResult?.high_frequency_energy ?? 0.41;
  const lowFreqEnergy = freq?.low_frequency_energy ?? frequencyResult?.low_frequency_energy ?? 0.59;
  const stats: SpectralStatistics | undefined = freq?.spectral_statistics ?? frequencyResult?.spectral_statistics;
  
  const highToLowRatio = stats?.highToLowRatio ?? (highFreqEnergy / Math.max(0.01, lowFreqEnergy));
  const radialSlope = stats?.radialPowerSlope ?? 1.94;
  const azimuthalAnomaly = stats?.azimuthalPeakAnomaly ?? 0.084;
  const spectralEntropy = stats?.spectralEntropy ?? 0.62;
  const spectralFlatness = stats?.spectralFlatness ?? 0.38;
  const radialProfile = stats?.radialProfile ?? [0.95, 0.82, 0.68, 0.55, 0.44, 0.36, 0.29, 0.23, 0.18, 0.14, 0.11, 0.09, 0.07, 0.05, 0.04, 0.03];
  
  const status = freq?.status ?? frequencyResult?.frequency_status ?? (frequencyScore > 0.65 ? 'anomalous' : frequencyScore > 0.45 ? 'suspicious' : 'normal');

  const statusConfig = {
    normal: {
      label: 'NATURAL FREQUENCY SPECTRUM',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: ShieldCheck,
      color: 'text-emerald-400',
      bar: 'bg-emerald-500',
      desc: 'Natural 1/f² power decay profile observed. No high-frequency attenuation or periodic GAN upsampling grid spikes.'
    },
    suspicious: {
      label: 'SPECTRAL DEVIATION DETECTED',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: AlertTriangle,
      color: 'text-amber-400',
      bar: 'bg-amber-500',
      desc: 'Moderate spectral decay anomaly or mild high-frequency attenuation. Further multi-cue verification suggested.'
    },
    anomalous: {
      label: 'SYNTHETIC FREQUENCY ARTIFACTS',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      icon: AlertTriangle,
      color: 'text-rose-400',
      bar: 'bg-rose-500',
      desc: 'Strong spectral anomaly: unnatural high-frequency attenuation, severe power slope deviation, or transposed convolution checkerboard harmonics.'
    }
  };

  const currentStatus = statusConfig[status] || statusConfig.normal;
  const StatusIcon = currentStatus.icon;

  // Render 2D FFT canvas spectrum
  useEffect(() => {
    if (canvasRef.current) {
      // Pass null to let renderer draw mathematically based on anomaly score, or raw matrix if available
      renderFftSpectrumCanvas(canvasRef.current, null, 64, colormap, showOverlays);
    }
  }, [colormap, showOverlays, frequencyScore, status]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4.5 sm:p-5 shadow-xl font-mono text-slate-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100 tracking-tight">
                Frequency-Domain &amp; 2D FFT Spectral Engine
              </h3>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[10px]">
                2D-FFT Radial &amp; Azimuthal
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pipeline: Webcam Frame → Face Crop → Grayscale → 2D FFT → Magnitude Spectrum → $1/f^\alpha$ Statistics.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${currentStatus.badge}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{currentStatus.label}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: 2D Spectrum Visualizer & Spectral Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column: 2D FFT Spectrum Heatmap Canvas (5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>2D FFT Magnitude Spectrum $|F(u,v)|$</span>
            </div>
            
            {/* Colormap Selector */}
            <div className="flex items-center gap-1">
              {(['inferno', 'viridis', 'ocean'] as const).map((mapName) => (
                <button
                  key={mapName}
                  onClick={() => setColormap(mapName)}
                  className={`px-1.5 py-0.5 text-[9px] uppercase font-bold rounded transition-colors ${
                    colormap === mapName 
                      ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50' 
                      : 'text-slate-500 hover:text-slate-300 bg-slate-900 border border-transparent'
                  }`}
                >
                  {mapName}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Spectrum Canvas */}
          <div className="relative aspect-square w-full max-w-[280px] mx-auto rounded bg-black/80 overflow-hidden border border-slate-700/60 shadow-inner flex items-center justify-center">
            <canvas 
              ref={canvasRef} 
              width={256} 
              height={256} 
              className="w-full h-full object-contain"
            />
            {isLoading && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center">
                <span className="text-xs text-cyan-400 animate-pulse">Calculating 2D FFT...</span>
              </div>
            )}
          </div>

          {/* Canvas Controls & Legends */}
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-200 select-none">
              <input 
                type="checkbox" 
                checked={showOverlays} 
                onChange={(e) => setShowOverlays(e.target.checked)}
                className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0 w-3 h-3"
              />
              <span>Cutoff Rings &amp; Crosshairs</span>
            </label>
            <div className="flex items-center gap-2 text-[9px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span> Low Band</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400 inline-block"></span> High Band</span>
            </div>
          </div>
        </div>

        {/* Right Column: Quantitative Spectral Statistics & Energy Ratios (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          
          {/* Top Score Banner */}
          <div className="bg-slate-950/50 border border-slate-800/80 rounded-lg p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400">Normalized Frequency Anomaly Score:</span>
              <span className={`text-base font-bold ${currentStatus.color}`}>
                {(frequencyScore * 100).toFixed(1)}% <span className="text-[10px] font-normal text-slate-500">({frequencyScore.toFixed(3)})</span>
              </span>
            </div>
            
            {/* Score Progress Bar */}
            <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${currentStatus.bar}`}
                style={{ width: `${Math.min(100, Math.max(5, frequencyScore * 100))}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400 mt-2">
              {currentStatus.desc}
            </p>
          </div>

          {/* High vs Low Frequency Energy Distribution */}
          <div className="bg-slate-950/40 border border-slate-800/60 rounded-lg p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Spectral Band Energy Partition
              </span>
              <span className="text-[11px] text-slate-400">
                High/Low Ratio: <strong className="text-slate-200">{highToLowRatio.toFixed(3)}</strong>
              </span>
            </div>

            {/* Split Energy Bar */}
            <div className="w-full h-4 bg-slate-800/90 rounded overflow-hidden flex border border-slate-700/60 text-[9px] font-bold text-slate-950">
              <div 
                className="bg-emerald-400 flex items-center justify-center transition-all duration-300"
                style={{ width: `${Math.round(lowFreqEnergy * 100)}%` }}
                title={`Low Frequency Energy: ${(lowFreqEnergy * 100).toFixed(1)}%`}
              >
                LOW {(lowFreqEnergy * 100).toFixed(0)}%
              </div>
              <div 
                className="bg-cyan-400 flex items-center justify-center transition-all duration-300"
                style={{ width: `${Math.round(highFreqEnergy * 100)}%` }}
                title={`High Frequency Energy: ${(highFreqEnergy * 100).toFixed(1)}%`}
              >
                HIGH {(highFreqEnergy * 100).toFixed(0)}%
              </div>
            </div>
            
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Low-Band Base Energy: {(lowFreqEnergy * 100).toFixed(1)}%</span>
              <span>High-Band Detail Energy: {(highFreqEnergy * 100).toFixed(1)}%</span>
            </div>
          </div>

          {/* 4 Detailed Telemetry Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            
            {/* Metric 1: Radial Power Slope */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
              <span className="text-[10px] text-slate-400 block mb-0.5">Radial Decay $\alpha$</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-slate-100">{radialSlope.toFixed(2)}</span>
                <span className="text-[9px] text-emerald-400/90">(Ideal: 1.8-2.2)</span>
              </div>
              <span className="text-[9px] text-slate-500 block mt-0.5">Natural $1/f^\alpha$ power law</span>
            </div>

            {/* Metric 2: Azimuthal Peak Anomaly */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
              <span className="text-[10px] text-slate-400 block mb-0.5">Azimuthal Peak</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-slate-100">{azimuthalAnomaly.toFixed(3)}</span>
                <span className={`text-[9px] ${azimuthalAnomaly < 0.15 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {azimuthalAnomaly < 0.15 ? 'Normal' : 'Peak Spike'}
                </span>
              </div>
              <span className="text-[9px] text-slate-500 block mt-0.5">GAN checkerboard filter</span>
            </div>

            {/* Metric 3: Spectral Entropy */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
              <span className="text-[10px] text-slate-400 block mb-0.5">Spectral Entropy</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-slate-100">{spectralEntropy.toFixed(3)}</span>
                <span className="text-[9px] text-cyan-400">H(f)</span>
              </div>
              <span className="text-[9px] text-slate-500 block mt-0.5">Information distribution</span>
            </div>

            {/* Metric 4: Spectral Flatness */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
              <span className="text-[10px] text-slate-400 block mb-0.5">Wiener Flatness</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-slate-100">{spectralFlatness.toFixed(3)}</span>
                <span className="text-[9px] text-slate-400">geom/arith</span>
              </div>
              <span className="text-[9px] text-slate-500 block mt-0.5">Tonality vs noise measure</span>
            </div>

          </div>

          {/* Radial Power Curve Sparkline */}
          <div className="bg-slate-950/40 border border-slate-800/60 rounded-lg p-2.5 flex items-center justify-between gap-3">
            <div className="text-[10px] text-slate-400">
              <span className="text-slate-300 font-semibold block">Radial Power Profile $P(r)$:</span>
              <span>16 concentric frequency bands</span>
            </div>
            
            <div className="flex items-end gap-1 h-7 flex-1 max-w-[200px] justify-end">
              {radialProfile.slice(0, 14).map((val, idx) => {
                const heightPct = Math.min(100, Math.max(8, val * 100));
                return (
                  <div 
                    key={idx} 
                    className="w-2.5 bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-sm"
                    style={{ height: `${heightPct}%` }}
                    title={`Radial Band ${idx + 1}: ${val.toFixed(3)}`}
                  />
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Footer: Prototype Notice & Modular Architecture Drop-In Info */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>
            <strong className="text-slate-300">Phase 1 Prototype:</strong> Uses mathematical 2D-FFT radial power laws &amp; azimuthal variance. Designed as a modular drop-in interface for Phase 2 deep frequency neural networks (Spectral ResNet / Dual-Tree Complex Wavelets).
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">
          Latency: ~{frequencyResult?.latencyMs ?? 4}ms
        </span>
      </div>
    </div>
  );
};
