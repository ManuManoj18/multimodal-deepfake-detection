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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono">
                DISAGREEMENT FUSION CONFIGURATION
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Calibration Parameters &amp; Backend Engine Selector
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs font-mono">
          {/* 1. Backend Engine Target */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              1. Compute Backend Engine
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBackendMode('node_internal')}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  backendMode === 'node_internal'
                    ? 'bg-indigo-950/50 border-indigo-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-bold mb-1 flex items-center justify-between">
                  <span>Node.js / Express</span>
                  {backendMode === 'node_internal' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Integrated full-stack engine running on Port 3000 (No extra setup needed).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBackendMode('python_fastapi')}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  backendMode === 'python_fastapi'
                    ? 'bg-cyan-950/50 border-cyan-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-bold mb-1 flex items-center justify-between">
                  <span>Python FastAPI (CV/ML)</span>
                  {backendMode === 'python_fastapi' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Connects to FastAPI service running OpenCV &amp; MediaPipe at Port 8000.
                </p>
              </button>
            </div>

            {backendMode === 'python_fastapi' && (
              <div className="pt-2">
                <label className="block text-slate-400 mb-1">FastAPI Backend Endpoint URL:</label>
                <input
                  type="text"
                  value={pythonApiUrl}
                  onChange={(e) => setPythonApiUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500"
                  placeholder="http://localhost:8000"
                />
              </div>
            )}
          </div>

          {/* 2. Modality Fusion Weights */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Gauge className="w-4 h-4 text-purple-400" />
                2. Modality Fusion Weights (w_i)
              </h4>
              <span className="text-slate-400 text-[11px]">
                Total: <strong className={Math.abs(totalWeight - 1.0) < 0.05 ? 'text-emerald-400' : 'text-amber-400'}>{totalWeight.toFixed(2)}</strong>
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { key: 'texture' as const, label: 'Texture & Surface Analysis (w_tex)', color: 'text-cyan-400' },
                { key: 'frequency' as const, label: 'Frequency-Domain 2D-FFT (w_freq)', color: 'text-indigo-400' },
                { key: 'liveness' as const, label: 'Biological Liveness / PAD (w_live)', color: 'text-emerald-400' },
                { key: 'landmark' as const, label: 'Facial Landmark Mesh (w_land)', color: 'text-amber-400' },
              ].map(({ key, label, color }) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className={color}>{label}</span>
                    <span className="text-slate-300 font-bold">{weights[key].toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.60"
                    step="0.05"
                    value={weights[key]}
                    onChange={(e) => handleWeightChange(key, parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 3. Decision & Disagreement Thresholds */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              3. Conflict &amp; Anomaly Thresholds
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">Conflict Threshold (θ_conflict):</span>
                  <span className="text-purple-400 font-bold">{conflictThreshold.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.02"
                  max="0.18"
                  step="0.005"
                  value={conflictThreshold}
                  onChange={(e) => setConflictThreshold(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Triggers DISAGREEMENT_UNCERTAIN when σ² &gt; θ.
                </span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">Anomaly Decision Threshold (τ):</span>
                  <span className="text-rose-400 font-bold">{anomalyThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.30"
                  max="0.80"
                  step="0.05"
                  value={anomalyThreshold}
                  onChange={(e) => setAnomalyThreshold(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Separates Genuine (&lt; τ) from Spoof/Deepfake.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-800 bg-slate-950/70 font-mono text-xs">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-md shadow-indigo-900/30 cursor-pointer"
          >
            {savedToast ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedToast ? 'Saved!' : 'Save & Apply'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
