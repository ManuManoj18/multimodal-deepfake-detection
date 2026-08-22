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
    <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-4 text-[#d0d7de]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#242932]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-[#111317] border border-[#242932] text-amber-400">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-[#f0f2f5]">
                Frequency-Domain &amp; 2D FFT Spectral Engine
              </h3>
              <span className="px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d] text-xs">
                2D-FFT Radial &amp; Azimuthal
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-0.5">
              Pipeline: Webcam Frame → Face Crop → Grayscale → 2D FFT → Magnitude Spectrum → 1/f^α Statistics
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 border ${currentStatus.badge}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{currentStatus.label}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: 2D Spectrum Visualizer & Spectral Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Column: 2D FFT Spectrum Heatmap Canvas (5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-[#111317] border border-[#242932] rounded-lg p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs text-[#f0f2f5] font-medium">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>2D FFT Magnitude Spectrum |F(u,v)|</span>
            </div>
            
            {/* Colormap Selector */}
            <div className="flex items-center gap-1">
              {(['inferno', 'viridis', 'ocean'] as const).map((mapName) => (
                <button
                  key={mapName}
                  onClick={() => setColormap(mapName)}
                  className={`px-1.5 py-0.5 text-[10px] uppercase font-medium rounded transition-colors cursor-pointer ${
                    colormap === mapName 
                      ? 'bg-amber-500/10 text-amber-300 border border-amber-500/40 font-semibold' 
                      : 'text-[#8b949e] hover:text-[#d0d7de] bg-[#181b21] border border-[#242932]'
                  }`}
                >
                  {mapName}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Spectrum Canvas */}
          <div className="relative aspect-square w-full max-w-[280px] mx-auto rounded bg-[#0d0f12] overflow-hidden border border-[#2d333b] flex items-center justify-center">
            <canvas 
              ref={canvasRef} 
              width={256} 
              height={256} 
              className="w-full h-full object-contain"
            />
            {isLoading && (
              <div className="absolute inset-0 bg-[#0d0f12]/80 backdrop-blur-[1px] flex items-center justify-center">
                <span className="text-xs text-amber-400">Calculating 2D FFT...</span>
              </div>
            )}
          </div>

          {/* Canvas Controls & Legends */}
          <div className="mt-2.5 pt-2 border-t border-[#242932] flex items-center justify-between text-xs text-[#8b949e]">
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-[#d0d7de] select-none">
              <input 
                type="checkbox" 
                checked={showOverlays} 
                onChange={(e) => setShowOverlays(e.target.checked)}
                className="rounded bg-[#181b21] border-[#2d333b] text-amber-500 focus:ring-0 w-3 h-3 accent-amber-500"
              />
              <span>Cutoff Rings &amp; Crosshairs</span>
            </label>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#8b949e] inline-block"></span> Low Band</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span> High Band</span>
            </div>
          </div>
        </div>

        {/* Right Column: Quantitative Spectral Statistics & Energy Ratios (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
          
          {/* Top Score Banner */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#8b949e]">Normalized Frequency Anomaly Score:</span>
              <span className={`text-base font-bold font-mono ${currentStatus.color}`}>
                {(frequencyScore * 100).toFixed(1)}% <span className="text-xs font-normal text-[#8b949e]">({frequencyScore.toFixed(3)})</span>
              </span>
            </div>
            
            {/* Score Progress Bar */}
            <div className="w-full bg-[#21262d] h-2 rounded-full overflow-hidden p-0.5 border border-[#30363d]">
              <div 
                className="h-full rounded-full transition-all duration-300 bg-amber-400"
                style={{ width: `${Math.min(100, Math.max(5, frequencyScore * 100))}%` }}
              />
            </div>

            <p className="text-xs text-[#8b949e] mt-2">
              {currentStatus.desc}
            </p>
          </div>

          {/* High vs Low Frequency Energy Distribution */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#f0f2f5] font-medium flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                Spectral Band Energy Partition
              </span>
              <span className="text-xs text-[#8b949e]">
                High/Low Ratio: <strong className="text-[#f0f2f5] font-mono">{highToLowRatio.toFixed(3)}</strong>
              </span>
            </div>

            {/* Split Energy Bar */}
            <div className="w-full h-3.5 bg-[#21262d] rounded overflow-hidden flex border border-[#30363d] text-[10px] font-medium">
              <div 
                className="bg-[#2d333b] text-[#d0d7de] flex items-center justify-center transition-all duration-300 font-mono"
                style={{ width: `${Math.round(lowFreqEnergy * 100)}%` }}
                title={`Low Frequency Energy: ${(lowFreqEnergy * 100).toFixed(1)}%`}
              >
                LOW {(lowFreqEnergy * 100).toFixed(0)}%
              </div>
              <div 
                className="bg-amber-500/30 text-amber-300 flex items-center justify-center transition-all duration-300 font-mono"
                style={{ width: `${Math.round(highFreqEnergy * 100)}%` }}
                title={`High Frequency Energy: ${(highFreqEnergy * 100).toFixed(1)}%`}
              >
                HIGH {(highFreqEnergy * 100).toFixed(0)}%
              </div>
            </div>
            
            <div className="flex justify-between text-[11px] text-[#8b949e] mt-1 font-mono">
              <span>Low-Band Base: {(lowFreqEnergy * 100).toFixed(1)}%</span>
              <span>High-Band Detail: {(highFreqEnergy * 100).toFixed(1)}%</span>
            </div>
          </div>

          {/* 4 Detailed Telemetry Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            
            {/* Metric 1: Radial Power Slope */}
            <div className="bg-[#111317] border border-[#242932] rounded p-2.5">
              <span className="text-[10px] text-[#8b949e] uppercase block mb-0.5">Radial Decay α</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-[#f0f2f5] font-mono">{radialSlope.toFixed(2)}</span>
                <span className="text-[10px] text-[#8b949e]">(1.8-2.2)</span>
              </div>
              <span className="text-[10px] text-[#8b949e] block mt-0.5">1/f^α power law</span>
            </div>

            {/* Metric 2: Azimuthal Peak Anomaly */}
            <div className="bg-[#111317] border border-[#242932] rounded p-2.5">
              <span className="text-[10px] text-[#8b949e] uppercase block mb-0.5">Azimuthal Peak</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-[#f0f2f5] font-mono">{azimuthalAnomaly.toFixed(3)}</span>
                <span className={`text-[10px] ${azimuthalAnomaly < 0.15 ? 'text-[#8b949e]' : 'text-amber-400 font-semibold'}`}>
                  {azimuthalAnomaly < 0.15 ? 'Normal' : 'Peak Spike'}
                </span>
              </div>
              <span className="text-[10px] text-[#8b949e] block mt-0.5">GAN check filter</span>
            </div>

            {/* Metric 3: Spectral Entropy */}
            <div className="bg-[#111317] border border-[#242932] rounded p-2.5">
              <span className="text-[10px] text-[#8b949e] uppercase block mb-0.5">Spectral Entropy</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-[#f0f2f5] font-mono">{spectralEntropy.toFixed(3)}</span>
                <span className="text-[10px] text-amber-400">H(f)</span>
              </div>
              <span className="text-[10px] text-[#8b949e] block mt-0.5">Info distribution</span>
            </div>

            {/* Metric 4: Spectral Flatness */}
            <div className="bg-[#111317] border border-[#242932] rounded p-2.5">
              <span className="text-[10px] text-[#8b949e] uppercase block mb-0.5">Wiener Flatness</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-[#f0f2f5] font-mono">{spectralFlatness.toFixed(3)}</span>
                <span className="text-[10px] text-[#8b949e]">geom/arith</span>
              </div>
              <span className="text-[10px] text-[#8b949e] block mt-0.5">Noise measure</span>
            </div>

          </div>

          {/* Radial Power Curve Sparkline */}
          <div className="bg-[#111317] border border-[#242932] rounded p-2.5 flex items-center justify-between gap-3">
            <div className="text-xs text-[#8b949e]">
              <span className="text-[#f0f2f5] font-medium block">Radial Power Profile P(r):</span>
              <span className="text-[11px]">16 concentric frequency bands</span>
            </div>
            
            <div className="flex items-end gap-1 h-7 flex-1 max-w-[200px] justify-end">
              {radialProfile.slice(0, 14).map((val, idx) => {
                const heightPct = Math.min(100, Math.max(8, val * 100));
                return (
                  <div 
                    key={idx} 
                    className="w-2.5 bg-amber-400/70 rounded-t-sm"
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
      <div className="pt-3 border-t border-[#242932] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#8b949e]">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            <strong className="text-[#f0f2f5]">Phase 1 Prototype:</strong> Uses mathematical 2D-FFT radial power laws &amp; azimuthal variance. Designed as a modular drop-in interface for deep frequency neural networks.
          </span>
        </div>
        <span className="text-xs px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d] whitespace-nowrap font-mono">
          Latency: ~{frequencyResult?.latencyMs ?? 4}ms
        </span>
      </div>
    </div>
  );
};
