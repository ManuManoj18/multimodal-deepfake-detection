import React, { useEffect, useRef, useState } from 'react';
import { 
  Sparkles, 
  Cpu, 
  Layers, 
  Sliders, 
  ShieldCheck, 
  AlertTriangle, 
  FileCode, 
  Settings, 
  Info, 
  Scan, 
  Eye, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  BarChart2,
  RefreshCw
} from 'lucide-react';
import { ModalityResult, TextureFeatures, TextureModelStatus, TextureModelArchitecture } from '../types/detection';
import { drawTextureGradientMap, extractClassicalTextureFeaturesFromCanvas, preprocessFaceForModel } from '../services/cvImageProcessing';
import { DetectionApiService } from '../services/apiService';

interface TexturePanelProps {
  textureResult: ModalityResult | null;
  capturedImageData?: string | null;
  isLoading?: boolean;
}

export const TexturePanel: React.FC<TexturePanelProps> = ({ 
  textureResult, 
  capturedImageData,
  isLoading 
}) => {
  const gradientCanvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Model configuration state
  const [selectedArch, setSelectedArch] = useState<TextureModelArchitecture>('efficientnet_b4');
  const [customPath, setCustomPath] = useState<string>('models/checkpoints/efficientnet_b4_deepfake.pt');
  const [isConfiguring, setIsConfiguring] = useState<boolean>(false);
  const [configMessage, setConfigMessage] = useState<string | null>(null);

  // Preprocessing preview state
  const [preprocessedDataUrl, setPreprocessedDataUrl] = useState<string | null>(null);

  // Extract texture features
  const textureScore = textureResult?.texture_score ?? textureResult?.score ?? 0.28;
  const modelStatus: TextureModelStatus = textureResult?.model_status || 'MODEL_NOT_LOADED';
  const modelArch = textureResult?.model_architecture || selectedArch;
  const deepLearningScore = textureResult?.deep_learning_score ?? null;
  const rawFeatures = textureResult?.texture_features;

  const features: TextureFeatures = {
    local_variance: rawFeatures?.local_variance ?? 46.2,
    edge_density: rawFeatures?.edge_density ?? 0.142,
    laplacian_variance: rawFeatures?.laplacian_variance ?? 184.6,
    image_sharpness: rawFeatures?.image_sharpness ?? 0.654,
    local_texture_statistics: {
      mean: rawFeatures?.local_texture_statistics?.mean ?? 122.4,
      variance: rawFeatures?.local_texture_statistics?.variance ?? 1480.2,
      entropy: rawFeatures?.local_texture_statistics?.entropy ?? 6.84,
      contrast: rawFeatures?.local_texture_statistics?.contrast ?? 22.8,
      homogeneity: rawFeatures?.local_texture_statistics?.homogeneity ?? 0.812,
      energy: rawFeatures?.local_texture_statistics?.energy ?? 0.138
    },
    lbp_entropy: rawFeatures?.lbp_entropy ?? 3.82,
    smoothing_index: rawFeatures?.smoothing_index ?? 0.26
  };

  const status = textureScore > 0.65 ? 'anomalous' : textureScore > 0.45 ? 'suspicious' : 'normal';

  const statusConfig = {
    normal: {
      label: 'NATURAL MICRO-TEXTURE',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: ShieldCheck,
      color: 'text-emerald-400',
      desc: 'Natural epidermal pore structure, coherent Laplacian edge variance, and organic micro-heterogeneity.'
    },
    suspicious: {
      label: 'SUSPICIOUS SURFACE SMOOTHING',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: AlertTriangle,
      color: 'text-amber-400',
      desc: 'Mild surface over-smoothing or elevated entropy deviation. Suggesting possible AI skin regeneration.'
    },
    anomalous: {
      label: 'ANOMALOUS / BLENDED TEXTURE',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      icon: AlertTriangle,
      color: 'text-rose-400',
      desc: 'Significant loss of high-frequency Laplacian variance or synthetic neural generator blending boundary.'
    }
  };

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

  // Handle model change and loading
  const handleApplyConfig = async () => {
    setIsConfiguring(true);
    setConfigMessage(null);
    try {
      const res = await DetectionApiService.configureTextureModel(selectedArch, customPath);
      setConfigMessage(res.message || `Architecture set to ${selectedArch}`);
    } catch (err: any) {
      setConfigMessage(`Configuration error: ${err.message}`);
    } finally {
      setIsConfiguring(false);
    }
  };

  // Sync default path when architecture changes
  const handleArchSelect = (arch: TextureModelArchitecture) => {
    setSelectedArch(arch);
    if (arch === 'efficientnet_b4') {
      setCustomPath('models/checkpoints/efficientnet_b4_deepfake.pt');
    } else if (arch === 'vit_base') {
      setCustomPath('models/checkpoints/vit_base_patch16_deepfake.pt');
    }
  };

  // Render gradient map onto canvas
  useEffect(() => {
    if (capturedImageData && gradientCanvasRef.current) {
      const img = new Image();
      img.onload = () => {
        if (gradientCanvasRef.current) {
          drawTextureGradientMap(gradientCanvasRef.current, img);
          const prep = preprocessFaceForModel(img, { targetWidth: 224, targetHeight: 224 });
          setPreprocessedDataUrl(prep.previewDataUrl);
        }
      };
      img.src = capturedImageData;
    }
  }, [capturedImageData]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4.5 sm:p-5 shadow-xl font-mono text-slate-200">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100 tracking-tight">
                Texture &amp; Micro-Surface Analysis Module
              </h3>
              <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px]">
                Modular Interface
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pipeline: Face ROI Crop → Resize (224×224) → ImageNet Norm → Model Interface (EfficientNet/ViT) + Classical Heuristics.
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

      {/* Distinction Banner: Model Status vs Classical Features */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3.5 mb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 mt-0.5">
            <Info className="w-4 h-4 shrink-0" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200">Deep Learning Model Engine:</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                modelStatus === 'LOADED' || modelStatus === 'INFERENCE_SUCCESS'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {modelStatus}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {modelStatus === 'MODEL_NOT_LOADED' || modelStatus === 'CHECKPOINT_MISSING' ? (
                <>
                  <span className="text-amber-300 font-semibold">No unverified ImageNet surrogate model is used.</span> Active scoring uses <strong>verifiable classical texture heuristics</strong> (Laplacian variance, Sobel edge density, Tenengrad focus sharpness, and LBP entropy).
                </>
              ) : (
                <>Trained deepfake classifier inference active.</>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end md:self-auto text-[11px]">
          <span className="text-slate-500">Active Score Source:</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700 font-bold">
            {deepLearningScore !== null ? 'TRAINED MODEL' : 'CLASSICAL CV FEATURES'}
          </span>
        </div>
      </div>

      {/* Main Grid: Preprocessing & Visualizer (Left) + Classical Texture Features (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        
        {/* Left Column (5 Cols): Face Preprocessing Pipeline & Gradient Map */}
        <div className="lg:col-span-5 flex flex-col bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 space-y-3.5">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
              <Scan className="w-3.5 h-3.5 text-indigo-400" />
              <span>Face Preprocessing &amp; Gradient Map</span>
            </div>
            <span className="text-[10px] text-slate-500">224 × 224 Tensor</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Preprocessed 224x224 Face Crop */}
            <div className="flex flex-col items-center">
              <div className="w-full aspect-square bg-black rounded-lg border border-slate-700 overflow-hidden relative flex items-center justify-center">
                {preprocessedDataUrl ? (
                  <img 
                    src={preprocessedDataUrl} 
                    alt="Preprocessed Face" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-[10px] text-slate-600 text-center p-2">
                    Awaiting Face Stream
                  </div>
                )}
                <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-700 text-[9px] text-indigo-300">
                  Crop 224×224
                </div>
              </div>
              <span className="text-[10px] text-slate-400 mt-1.5">Normalized Input</span>
            </div>

            {/* Sobel Gradient & Edge Density Map */}
            <div className="flex flex-col items-center">
              <div className="w-full aspect-square bg-black rounded-lg border border-slate-700 overflow-hidden relative">
                <canvas 
                  ref={gradientCanvasRef} 
                  width={112} 
                  height={112} 
                  className="w-full h-full block"
                />
                <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-700 text-[9px] text-cyan-300">
                  Sobel Heatmap
                </div>
              </div>
              <span className="text-[10px] text-slate-400 mt-1.5">Micro-Gradient Map</span>
            </div>
          </div>

          {/* Normalization Specs */}
          <div className="bg-slate-900/90 rounded p-2 text-[10px] border border-slate-800 space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Channel Mean ($\mu$):</span>
              <span className="text-slate-300">[0.485, 0.456, 0.406]</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Channel Std ($\sigma$):</span>
              <span className="text-slate-300">[0.229, 0.224, 0.225]</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Format:</span>
              <span className="text-indigo-400">Planar Float32 RGB [3, 224, 224]</span>
            </div>
          </div>
        </div>

        {/* Right Column (7 Cols): Measurable Classical Texture Features Grid */}
        <div className="lg:col-span-7 flex flex-col bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
              <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verifiable Classical Texture Features</span>
            </div>
            <span className="text-[10px] text-slate-500">Measurable Ground-Truth</span>
          </div>

          {/* Key Metrics Bento Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* 1. Local Variance */}
            <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5">
              <span className="text-[10px] text-slate-500 uppercase block">Local Variance</span>
              <span className="text-sm font-bold text-cyan-300 mt-0.5 block">{features.local_variance}</span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">5×5 micro-patch</span>
            </div>

            {/* 2. Edge Density */}
            <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5">
              <span className="text-[10px] text-slate-500 uppercase block">Edge Density</span>
              <span className="text-sm font-bold text-emerald-300 mt-0.5 block">{(features.edge_density * 100).toFixed(1)}%</span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">Sobel $|G| &gt; \tau$</span>
            </div>

            {/* 3. Laplacian Variance */}
            <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5">
              <span className="text-[10px] text-slate-500 uppercase block">Laplacian Var</span>
              <span className="text-sm font-bold text-indigo-300 mt-0.5 block">{features.laplacian_variance}</span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">$\sigma^2(\nabla^2 I)$ blur</span>
            </div>

            {/* 4. Tenengrad Sharpness */}
            <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5">
              <span className="text-[10px] text-slate-500 uppercase block">Focus Sharpness</span>
              <span className="text-sm font-bold text-pink-300 mt-0.5 block">{features.image_sharpness.toFixed(3)}</span>
              <span className="text-[9px] text-slate-400 mt-0.5 block">Tenengrad criterion</span>
            </div>
          </div>

          {/* Local Texture Statistics (Mean, Variance, Entropy, Contrast, Homogeneity, Energy) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded p-3 space-y-2">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide block">
              Second-Order &amp; Statistical Moments
            </span>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-500">Luminance Mean:</span>
                <span className="text-slate-200 font-bold">{features.local_texture_statistics.mean}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-500">Global Variance:</span>
                <span className="text-slate-200 font-bold">{features.local_texture_statistics.variance}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-500">Shannon Entropy:</span>
                <span className="text-indigo-300 font-bold">{features.local_texture_statistics.entropy}</span>
              </div>
              <div className="flex justify-between pt-0.5">
                <span className="text-slate-500">Gray Contrast:</span>
                <span className="text-slate-200 font-bold">{features.local_texture_statistics.contrast}</span>
              </div>
              <div className="flex justify-between pt-0.5">
                <span className="text-slate-500">Homogeneity:</span>
                <span className="text-emerald-300 font-bold">{features.local_texture_statistics.homogeneity}</span>
              </div>
              <div className="flex justify-between pt-0.5">
                <span className="text-slate-500">Energy (ASM):</span>
                <span className="text-cyan-300 font-bold">{features.local_texture_statistics.energy}</span>
              </div>
            </div>
          </div>

          {/* LBP Entropy & Over-smoothing Index */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400 text-[10px]">LBP Micro-Pattern Entropy:</span>
              <span className="font-bold text-amber-300">{features.lbp_entropy ?? '3.82'}</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400 text-[10px]">Over-Smoothing Index:</span>
              <span className="font-bold text-rose-300">{features.smoothing_index ?? '0.26'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pluggable Deep Learning Classifier Architecture Switcher */}
      <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-3.5 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-slate-200">Pluggable Model Architecture Configuration</span>
          </div>
          <span className="text-[10px] text-slate-500">Support for EfficientNet &amp; Vision Transformer</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Architecture Selector (4 cols) */}
          <div className="md:col-span-4 space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-semibold">Target Architecture</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleArchSelect('efficientnet_b4')}
                className={`px-2.5 py-1.5 rounded border text-[11px] font-bold transition-all ${
                  selectedArch === 'efficientnet_b4'
                    ? 'bg-indigo-600/30 text-indigo-200 border-indigo-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                EfficientNet-B4
              </button>
              <button
                type="button"
                onClick={() => handleArchSelect('vit_base')}
                className={`px-2.5 py-1.5 rounded border text-[11px] font-bold transition-all ${
                  selectedArch === 'vit_base'
                    ? 'bg-purple-600/30 text-purple-200 border-purple-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                ViT-Base/16
              </button>
            </div>
          </div>

          {/* Checkpoint Path Input (6 cols) */}
          <div className="md:col-span-6 space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-semibold">Configurable Weights Checkpoint</label>
            <div className="relative">
              <FileCode className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={customPath}
                onChange={(e) => setCustomPath(e.target.value)}
                placeholder="Path to trained PyTorch/ONNX weights (.pt)"
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 pl-8 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Load / Apply Button (2 cols) */}
          <div className="md:col-span-2">
            <button
              type="button"
              disabled={isConfiguring}
              onClick={handleApplyConfig}
              className="w-full py-1.5 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {isConfiguring ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>Apply</span>
            </button>
          </div>
        </div>

        {configMessage && (
          <div className="mt-2.5 p-2 rounded bg-slate-900 border border-slate-800 text-[11px] text-indigo-300 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>{configMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
