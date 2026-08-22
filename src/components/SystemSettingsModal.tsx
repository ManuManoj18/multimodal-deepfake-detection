import React, { useState } from 'react';
import { 
  X, 
  Sliders, 
  Save, 
  RotateCcw, 
  Server, 
  Cpu, 
  Gauge, 
  Check
} from 'lucide-react';
import { SystemConfig, FusionWeights } from '../types/detection';

interface SystemSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SystemConfig;
  onSaveConfig: (newConfig: SystemConfig) => void;
}

export const SystemSettingsModal: React.FC<SystemSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig
}) => {
  const [weights, setWeights] = useState<FusionWeights>(config.weights);
  const [conflictThreshold, setConflictThreshold] = useState<number>(config.conflictThreshold);
  const [anomalyThreshold, setAnomalyThreshold] = useState<number>(config.anomalyThreshold);
  const [backendMode, setBackendMode] = useState<'node_internal' | 'python_fastapi'>(config.backendMode);
  const [pythonApiUrl, setPythonApiUrl] = useState<string>(config.pythonApiUrl);
  const [analyzeIntervalMs, setAnalyzeIntervalMs] = useState<number>(config.analyzeIntervalMs);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleWeightChange = (key: keyof FusionWeights, val: number) => {
    setWeights(prev => ({ ...prev, [key]: Number(val.toFixed(2)) }));
  };

  const handleResetDefaults = () => {
    setWeights({ texture: 0.25, frequency: 0.30, liveness: 0.25, landmark: 0.20 });
    setConflictThreshold(0.075);
    setAnomalyThreshold(0.55);
    setBackendMode('node_internal');
    setPythonApiUrl('http://localhost:8000');
    setAnalyzeIntervalMs(400);
  };

  const handleSave = () => {
    onSaveConfig({
      ...config,
      weights,
      conflictThreshold,
      anomalyThreshold,
      backendMode,
      pythonApiUrl,
      analyzeIntervalMs
    });
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 800);
  };

  const totalWeight = (Object.values(weights) as number[]).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#242932] bg-[#111317]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-[#181b21] text-amber-400 border border-[#2d333b]">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#f0f2f5]">
                System &amp; Fusion Settings
              </h3>
              <p className="text-xs text-[#8b949e]">
                Calibration weights, threshold bounds, and compute engine selector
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

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* 1. Backend Engine Target */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-3">
            <h4 className="text-xs font-semibold text-[#f0f2f5] flex items-center gap-2">
              <Server className="w-4 h-4 text-amber-400" />
              1. Compute Backend Engine
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBackendMode('node_internal')}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  backendMode === 'node_internal'
                    ? 'bg-amber-500/10 border-amber-500/40 text-[#f0f2f5]'
                    : 'bg-[#181b21] border-[#242932] text-[#8b949e] hover:text-[#d0d7de]'
                }`}
              >
                <div className="font-semibold mb-1 flex items-center justify-between">
                  <span>Node.js Full-Stack</span>
                  {backendMode === 'node_internal' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <p className="text-[11px] text-[#8b949e] leading-tight">
                  Integrated full-stack engine running on Port 3000.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBackendMode('python_fastapi')}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  backendMode === 'python_fastapi'
                    ? 'bg-amber-500/10 border-amber-500/40 text-[#f0f2f5]'
                    : 'bg-[#181b21] border-[#242932] text-[#8b949e] hover:text-[#d0d7de]'
                }`}
              >
                <div className="font-semibold mb-1 flex items-center justify-between">
                  <span>Python FastAPI Service</span>
                  {backendMode === 'python_fastapi' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <p className="text-[11px] text-[#8b949e] leading-tight">
                  External microservice for specialized OpenCV pipelines at Port 8000.
                </p>
              </button>
            </div>

            {backendMode === 'python_fastapi' && (
              <div className="pt-2">
                <label className="block text-[#8b949e] mb-1">FastAPI Backend Endpoint URL:</label>
                <input
                  type="text"
                  value={pythonApiUrl}
                  onChange={(e) => setPythonApiUrl(e.target.value)}
                  className="w-full bg-[#181b21] border border-[#2d333b] rounded px-3 py-1.5 text-[#d0d7de] font-mono text-xs focus:outline-none focus:border-amber-500"
                  placeholder="http://localhost:8000"
                />
              </div>
            )}
          </div>

          {/* 2. Modality Fusion Weights */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-semibold text-[#f0f2f5] flex items-center gap-2">
                <Gauge className="w-4 h-4 text-amber-400" />
                2. Modality Fusion Weights (w_i)
              </h4>
              <span className="text-[#8b949e] text-xs font-mono">
                Total: <strong className={Math.abs(totalWeight - 1.0) < 0.05 ? 'text-emerald-400' : 'text-amber-400'}>{totalWeight.toFixed(2)}</strong>
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { key: 'texture' as const, label: 'Texture & Surface Analysis' },
                { key: 'frequency' as const, label: 'Frequency-Domain 2D-FFT' },
                { key: 'liveness' as const, label: 'Biological Liveness / PAD' },
                { key: 'landmark' as const, label: 'Facial Landmark Mesh' },
              ].map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#d0d7de]">{label}</span>
                    <span className="text-amber-400 font-mono font-medium">{weights[key].toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.60"
                    step="0.05"
                    value={weights[key]}
                    onChange={(e) => handleWeightChange(key, parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-[#21262d] rounded appearance-none cursor-pointer accent-amber-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 3. Decision & Disagreement Thresholds */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-3">
            <h4 className="text-xs font-semibold text-[#f0f2f5] flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              3. Conflict &amp; Anomaly Thresholds
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#8b949e]">Conflict Threshold (θ_conflict):</span>
                  <span className="text-amber-400 font-mono font-medium">{conflictThreshold.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.02"
                  max="0.18"
                  step="0.005"
                  value={conflictThreshold}
                  onChange={(e) => setConflictThreshold(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#21262d] rounded appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-[11px] text-[#8b949e] block mt-1">
                  Triggers DISAGREEMENT_UNCERTAIN when σ² &gt; θ.
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#8b949e]">Anomaly Decision Threshold (τ):</span>
                  <span className="text-amber-400 font-mono font-medium">{anomalyThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.30"
                  max="0.80"
                  step="0.05"
                  value={anomalyThreshold}
                  onChange={(e) => setAnomalyThreshold(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#21262d] rounded appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-[11px] text-[#8b949e] block mt-1">
                  Separates Authentic (&lt; τ) from Spoof / Deepfake.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-[#242932] bg-[#111317] text-xs">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded bg-[#21262d] hover:bg-[#2c333e] text-[#8b949e] hover:text-[#d0d7de] border border-[#30363d] transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-[#111317] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            {savedToast ? <Check className="w-3.5 h-3.5 text-[#111317]" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedToast ? 'Saved!' : 'Save & Apply'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

