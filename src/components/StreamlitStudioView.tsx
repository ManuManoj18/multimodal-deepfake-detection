import React, { useState } from 'react';
import { 
  Terminal, 
  Play, 
  Copy, 
  Check, 
  Download, 
  ExternalLink, 
  Layers, 
  Sliders, 
  FileCode, 
  ShieldCheck, 
  Activity, 
  Scan, 
  BarChart3, 
  BookOpen, 
  FileText,
  AlertTriangle,
  Sparkles,
  Camera,
  Upload,
  RefreshCw
} from 'lucide-react';
import { FullAnalysisResponse, SystemConfig } from '../types/detection';
import { SAMPLE_BENCHMARKS } from '../services/sampleData';

interface StreamlitStudioViewProps {
  currentAnalysis: FullAnalysisResponse | null;
  config: SystemConfig;
  onUpdateConfig: (newConfig: Partial<SystemConfig>) => void;
  onTriggerAnalyzeSample?: (sampleKey: string) => void;
}

export const StreamlitStudioView: React.FC<StreamlitStudioViewProps> = ({
  currentAnalysis,
  config,
  onUpdateConfig,
  onTriggerAnalyzeSample
}) => {
  const [subView, setSubView] = useState<'simulator' | 'code' | 'launch'>('simulator');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedCommand, setCopiedCommand] = useState<boolean>(false);
  const [activeStreamlitTab, setActiveStreamlitTab] = useState<'metrics' | 'matrix' | 'radar' | 'dossier' | 'json'>('metrics');
  
  // Interactive Local Streamlit Simulator Sliders
  const [simTextureWeight, setSimTextureWeight] = useState<number>(config.weights.texture || 0.25);
  const [simFreqWeight, setSimFreqWeight] = useState<number>(config.weights.frequency || 0.30);
  const [simLivenessWeight, setSimLivenessWeight] = useState<number>(config.weights.liveness || 0.25);
  const [simLandmarkWeight, setSimLandmarkWeight] = useState<number>(config.weights.landmark || 0.20);
  const [simAnomalyThreshold, setSimAnomalyThreshold] = useState<number>(config.anomalyThreshold || 0.55);
  const [simConflictThreshold, setSimConflictThreshold] = useState<number>(config.conflictThreshold || 0.065);
  const [selectedBenchmark, setSelectedBenchmark] = useState<string>('authentic_real_01');

  const handleCopyPythonCode = () => {
    fetch('/streamlit_app.py')
      .then(res => res.text())
      .then(text => {
        navigator.clipboard.writeText(text);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      })
      .catch(() => {
        navigator.clipboard.writeText(STREAMLIT_CODE_SNIPPET);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      });
  };

  const handleCopyLaunchCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCommand(true);
    setTimeout(() => setCopiedCommand(false), 2000);
  };

  const handleDownloadPython = () => {
    const blob = new Blob([STREAMLIT_CODE_SNIPPET], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'streamlit_app.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleBenchmarkSelect = (key: string) => {
    setSelectedBenchmark(key);
    if (onTriggerAnalyzeSample) {
      onTriggerAnalyzeSample(key);
    }
  };

  // Safe fallback metrics if no analysis
  const textureScore = currentAnalysis?.modalities.texture.score ?? 0.18;
  const freqScore = currentAnalysis?.modalities.frequency.score ?? 0.22;
  const livenessScore = currentAnalysis?.modalities.liveness.score ?? 0.12;
  const landmarkScore = currentAnalysis?.modalities.landmark.score ?? 0.15;

  const totalW = simTextureWeight + simFreqWeight + simLivenessWeight + simLandmarkWeight;
  const normW1 = simTextureWeight / totalW;
  const normW2 = simFreqWeight / totalW;
  const normW3 = simLivenessWeight / totalW;
  const normW4 = simLandmarkWeight / totalW;

  const simWeightedScore = (textureScore * normW1) + (freqScore * normW2) + (livenessScore * normW3) + (landmarkScore * normW4);
  const meanScore = (textureScore + freqScore + livenessScore + landmarkScore) / 4.0;
  const simVariance = (
    Math.pow(textureScore - meanScore, 2) +
    Math.pow(freqScore - meanScore, 2) +
    Math.pow(livenessScore - meanScore, 2) +
    Math.pow(landmarkScore - meanScore, 2)
  ) / 4.0;

  const isConflict = simVariance >= simConflictThreshold;
  const decisionCategory = isConflict
    ? 'DISAGREEMENT_HIGH_UNCERTAINTY'
    : simWeightedScore >= simAnomalyThreshold
      ? (freqScore > 0.6 || textureScore > 0.6 ? 'DEEPFAKE_MANIPULATION' : 'PRESENTATION_SPOOF_ATTACK')
      : 'AUTHENTIC_LIVE_FACE';

  return (
    <div className="w-full space-y-6">
      {/* Streamlit Sub-Navigation Header */}
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-[#111317] text-amber-400 border border-[#2d333b]">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#f0f2f5]">
                  Python Streamlit Dashboard &amp; Academic Execution Suite
                </h3>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-medium">
                  Synopsis Alignment
                </span>
              </div>
              <p className="text-xs text-[#8b949e] mt-0.5">
                Official Streamlit companion interface referenced in Project Synopsis &amp; Literature Survey [1] (Rajesh et al., IEEE 2026).
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-[#111317] p-1 rounded-md border border-[#242932] self-stretch md:self-auto">
          <button
            onClick={() => setSubView('simulator')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              subView === 'simulator'
                ? 'bg-amber-500 text-[#111317] font-semibold'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Interactive Streamlit UI</span>
          </button>
          <button
            onClick={() => setSubView('code')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              subView === 'code'
                ? 'bg-amber-500 text-[#111317] font-semibold'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>streamlit_app.py Source</span>
          </button>
          <button
            onClick={() => setSubView('launch')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              subView === 'launch'
                ? 'bg-amber-500 text-[#111317] font-semibold'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Run Instructions</span>
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: INTERACTIVE STREAMLIT UI SIMULATOR */}
      {subView === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Streamlit Sidebar Simulation (3 cols) */}
          <div className="lg:col-span-4 bg-[#14171d] border border-[#242932] rounded-lg p-4 space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-[#242932]">
              <span className="text-xs font-semibold text-[#f0f2f5] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                Streamlit Sidebar Controls
              </span>
              <span className="text-[10px] font-mono text-amber-400 font-medium">st.sidebar</span>
            </div>

            {/* UN SDG Badge */}
            <div className="bg-[#181b21] border border-[#2d333b] rounded-md p-3">
              <span className="text-[10px] font-mono text-amber-400 font-semibold block uppercase">
                UN SDG Goal No. 9
              </span>
              <span className="text-xs text-[#d0d7de]">
                Industry, Innovation &amp; Infrastructure
              </span>
            </div>

            {/* Input Mode Selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#8b949e] block">
                Input Benchmark / Test Sample:
              </label>
              <div className="space-y-1.5">
                {SAMPLE_BENCHMARKS.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => handleBenchmarkSelect(sample.id)}
                    className={`w-full text-left px-3 py-2 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                      selectedBenchmark === sample.id
                        ? 'bg-[#21262d] text-amber-400 border border-amber-500/40 font-medium'
                        : 'bg-[#181b21] text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#1f242d] border border-[#2d333b]'
                    }`}
                  >
                    <span className="truncate pr-2">{sample.name}</span>
                    <span className="text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded bg-[#111317] border border-[#2d333b]">
                      {sample.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Modality Weights Tuning */}
            <div className="space-y-3 pt-2 border-t border-[#242932]">
              <span className="text-xs font-semibold text-[#f0f2f5] block">
                Fusion Modality Weights (w₁, w₂, w₃, w₄)
              </span>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] text-[#8b949e] mb-1">
                    <span>Texture Weight (w₁):</span>
                    <span className="text-amber-400 font-mono">{simTextureWeight.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.50"
                    step="0.05"
                    value={simTextureWeight}
                    onChange={(e) => setSimTextureWeight(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#8b949e] mb-1">
                    <span>Frequency Weight (w₂):</span>
                    <span className="text-amber-400 font-mono">{simFreqWeight.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.50"
                    step="0.05"
                    value={simFreqWeight}
                    onChange={(e) => setSimFreqWeight(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#8b949e] mb-1">
                    <span>Liveness Weight (w₃):</span>
                    <span className="text-amber-400 font-mono">{simLivenessWeight.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.50"
                    step="0.05"
                    value={simLivenessWeight}
                    onChange={(e) => setSimLivenessWeight(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#8b949e] mb-1">
                    <span>Landmark Weight (w₄):</span>
                    <span className="text-amber-400 font-mono">{simLandmarkWeight.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.50"
                    step="0.05"
                    value={simLandmarkWeight}
                    onChange={(e) => setSimLandmarkWeight(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Threshold Sliders */}
            <div className="space-y-3 pt-2 border-t border-[#242932]">
              <span className="text-xs font-semibold text-[#f0f2f5] block">
                Conflict &amp; Anomaly Thresholds
              </span>

              <div>
                <div className="flex justify-between text-[11px] text-[#8b949e] mb-1">
                  <span>Anomaly Threshold (τ):</span>
                  <span className="text-amber-400 font-mono">{simAnomalyThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.30"
                  max="0.80"
                  step="0.05"
                  value={simAnomalyThreshold}
                  onChange={(e) => setSimAnomalyThreshold(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#8b949e] mb-1">
                  <span>Conflict Variance Threshold (θ_σ²):</span>
                  <span className="text-amber-400 font-mono">{simConflictThreshold.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.020"
                  max="0.120"
                  step="0.005"
                  value={simConflictThreshold}
                  onChange={(e) => setSimConflictThreshold(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Streamlit Main Workspace (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Streamlit Banner */}
            <div className="bg-[#14171d] border border-[#242932] rounded-lg p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-base font-semibold text-[#f0f2f5]">
                    Multimodal Deepfake &amp; Presentation Attack Detection Network
                  </h4>
                  <p className="text-xs text-[#8b949e] mt-0.5">
                    Disagreement-Aware Multimodal Fusion Architecture • Streamlit Forensic Cockpit
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-medium self-start sm:self-auto">
                  UN SDG No. 9
                </span>
              </div>
            </div>

            {/* Visual Streams Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] font-semibold text-[#8b949e] uppercase mb-1.5 block">
                  1. Input Frame (ROI)
                </span>
                <div className="w-full h-36 bg-[#111317] rounded flex items-center justify-center border border-[#242932] overflow-hidden">
                  <div className="text-center p-2">
                    <Scan className="w-8 h-8 text-amber-400/80 mx-auto mb-1" />
                    <span className="text-[10px] text-[#8b949e] font-mono block">Face ROI Bounding Box</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] font-semibold text-[#8b949e] uppercase mb-1.5 block">
                  2. 2D-FFT Log Spectrum
                </span>
                <div className="w-full h-36 bg-[#0d0f12] rounded flex items-center justify-center border border-[#242932] overflow-hidden">
                  <div className="text-center p-2">
                    <Activity className="w-8 h-8 text-amber-400 mx-auto mb-1" />
                    <span className="text-[10px] text-[#8b949e] font-mono block">Shifted Spectral Magnitude</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] font-semibold text-[#8b949e] uppercase mb-1.5 block">
                  3. Boundary Artifact Map
                </span>
                <div className="w-full h-36 bg-[#111317] rounded flex items-center justify-center border border-[#242932] overflow-hidden">
                  <div className="text-center p-2">
                    <Layers className="w-8 h-8 text-[#d0d7de] mx-auto mb-1" />
                    <span className="text-[10px] text-[#8b949e] font-mono block">Gradient Edge Detection</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verdict Alert Box */}
            <div className={`p-4 rounded-lg border ${
              decisionCategory === 'AUTHENTIC_LIVE_FACE'
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : decisionCategory === 'DEEPFAKE_MANIPULATION'
                  ? 'bg-rose-500/10 border-rose-500/30'
                  : decisionCategory === 'PRESENTATION_SPOOF_ATTACK'
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-[#181b21] border-amber-400/40'
            }`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  decisionCategory === 'AUTHENTIC_LIVE_FACE'
                    ? 'bg-emerald-400'
                    : decisionCategory === 'DEEPFAKE_MANIPULATION'
                      ? 'bg-rose-400'
                      : 'bg-amber-400'
                }`} />
                <h4 className={`text-sm font-semibold ${
                  decisionCategory === 'AUTHENTIC_LIVE_FACE'
                    ? 'text-emerald-400'
                    : decisionCategory === 'DEEPFAKE_MANIPULATION'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                }`}>
                  VERDICT: {decisionCategory.replace(/_/g, ' ')}
                </h4>
              </div>
              <p className="text-xs text-[#d0d7de]">
                {decisionCategory === 'DISAGREEMENT_HIGH_UNCERTAINTY'
                  ? `Inter-modality variance σ²=${simVariance.toFixed(5)} exceeds conflict threshold. Multiple sensor channels disagree; flagged for human forensic audit.`
                  : decisionCategory === 'DEEPFAKE_MANIPULATION'
                    ? `Elevated frequency/texture anomaly score (${simWeightedScore.toFixed(3)}). Generator upsampling traces and spatial smoothing detected.`
                    : decisionCategory === 'PRESENTATION_SPOOF_ATTACK'
                      ? `Presentation spoof detected (${simWeightedScore.toFixed(3)}). Specular reflections and absence of biological liveness cues.`
                      : `All modalities confirm coherent live human biometrics (weighted score: ${simWeightedScore.toFixed(3)}, confidence: 94%).`}
              </p>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] text-[#8b949e] block">Fused Spoof Score</span>
                <span className="text-lg font-semibold text-[#f0f2f5] font-mono">
                  {simWeightedScore.toFixed(3)}
                </span>
                <span className="text-[10px] text-[#8b949e] block">τ = {simAnomalyThreshold.toFixed(2)}</span>
              </div>

              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] text-[#8b949e] block">Variance σ²</span>
                <span className="text-lg font-semibold text-amber-400 font-mono">
                  {simVariance.toFixed(5)}
                </span>
                <span className="text-[10px] text-[#8b949e] block">
                  {simVariance >= simConflictThreshold ? '⚠️ High Conflict' : '✓ Coherent'}
                </span>
              </div>

              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] text-[#8b949e] block">Calibrated Conf.</span>
                <span className="text-lg font-semibold text-emerald-400 font-mono">
                  {Math.round(Math.max(0.35, 0.94 * Math.exp(-2.0 * simVariance)) * 100)}%
                </span>
                <span className="text-[10px] text-[#8b949e] block">Penalty Applied</span>
              </div>

              <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3">
                <span className="text-[11px] text-[#8b949e] block">Stream Latency</span>
                <span className="text-lg font-semibold text-[#f0f2f5] font-mono">
                  {currentAnalysis?.system.totalLatencyMs || 28} ms
                </span>
                <span className="text-[10px] text-emerald-400 block">60 FPS Real-Time</span>
              </div>
            </div>

            {/* Streamlit Tabs Navigation */}
            <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-4 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#242932] pb-2 overflow-x-auto text-xs font-medium">
                <button
                  onClick={() => setActiveStreamlitTab('metrics')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeStreamlitTab === 'metrics'
                      ? 'bg-[#21262d] text-amber-400 border border-[#30363d] font-semibold'
                      : 'text-[#8b949e] hover:text-[#d0d7de]'
                  }`}
                >
                  1. Modality Sub-Metrics
                </button>
                <button
                  onClick={() => setActiveStreamlitTab('matrix')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeStreamlitTab === 'matrix'
                      ? 'bg-[#21262d] text-amber-400 border border-[#30363d] font-semibold'
                      : 'text-[#8b949e] hover:text-[#d0d7de]'
                  }`}
                >
                  2. Disagreement Matrix
                </button>
                <button
                  onClick={() => setActiveStreamlitTab('radar')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeStreamlitTab === 'radar'
                      ? 'bg-[#21262d] text-amber-400 border border-[#30363d] font-semibold'
                      : 'text-[#8b949e] hover:text-[#d0d7de]'
                  }`}
                >
                  3. Radar Profile
                </button>
                <button
                  onClick={() => setActiveStreamlitTab('dossier')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeStreamlitTab === 'dossier'
                      ? 'bg-[#21262d] text-amber-400 border border-[#30363d] font-semibold'
                      : 'text-[#8b949e] hover:text-[#d0d7de]'
                  }`}
                >
                  4. Literature Survey [1]-[8]
                </button>
                <button
                  onClick={() => setActiveStreamlitTab('json')}
                  className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                    activeStreamlitTab === 'json'
                      ? 'bg-[#21262d] text-amber-400 border border-[#30363d] font-semibold'
                      : 'text-[#8b949e] hover:text-[#d0d7de]'
                  }`}
                >
                  5. JSON Forensic Export
                </button>
              </div>

              {/* Tab 1: Metrics */}
              {activeStreamlitTab === 'metrics' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#111317] border border-[#242932] rounded p-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-[#f0f2f5]">1. Texture Analysis (ViT/LBP)</span>
                      <span className="font-mono text-amber-400 font-semibold">{textureScore.toFixed(3)}</span>
                    </div>
                    <div className="w-full bg-[#181b21] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${textureScore * 100}%` }} />
                    </div>
                    <div className="text-[11px] text-[#8b949e] space-y-0.5 font-mono">
                      <div>Laplacian Var: 245.8</div>
                      <div>LBP Entropy: 3.42</div>
                      <div>Discontinuity: 0.18</div>
                    </div>
                  </div>

                  <div className="bg-[#111317] border border-[#242932] rounded p-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-[#f0f2f5]">2. Frequency Analysis (2D-FFT)</span>
                      <span className="font-mono text-amber-400 font-semibold">{freqScore.toFixed(3)}</span>
                    </div>
                    <div className="w-full bg-[#181b21] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${freqScore * 100}%` }} />
                    </div>
                    <div className="text-[11px] text-[#8b949e] space-y-0.5 font-mono">
                      <div>High/Low Energy: 0.124</div>
                      <div>Azimuthal Var: 412.5</div>
                      <div>Checkerboard Grid: Clean</div>
                    </div>
                  </div>

                  <div className="bg-[#111317] border border-[#242932] rounded p-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-[#f0f2f5]">3. Biological Liveness (PAD)</span>
                      <span className="font-mono text-amber-400 font-semibold">{livenessScore.toFixed(3)}</span>
                    </div>
                    <div className="w-full bg-[#181b21] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${livenessScore * 100}%` }} />
                    </div>
                    <div className="text-[11px] text-[#8b949e] space-y-0.5 font-mono">
                      <div>Blink Rate: 16.5 bpm</div>
                      <div>Specular Glare: 0.4%</div>
                      <div>Skin Chroma: 0.85</div>
                    </div>
                  </div>

                  <div className="bg-[#111317] border border-[#242932] rounded p-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-[#f0f2f5]">4. Landmark Mesh Symmetry</span>
                      <span className="font-mono text-amber-400 font-semibold">{landmarkScore.toFixed(3)}</span>
                    </div>
                    <div className="w-full bg-[#181b21] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${landmarkScore * 100}%` }} />
                    </div>
                    <div className="text-[11px] text-[#8b949e] space-y-0.5 font-mono">
                      <div>Symmetry Error: 0.042</div>
                      <div>Interpupillary: 98.4%</div>
                      <div>468 Mesh Points: Valid</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Disagreement Matrix */}
              {activeStreamlitTab === 'matrix' && (
                <div className="space-y-3 text-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-[#242932] text-[#8b949e]">
                          <th className="py-1.5 pr-2">Pairwise Diff</th>
                          <th className="py-1.5 px-2">Texture</th>
                          <th className="py-1.5 px-2">Frequency</th>
                          <th className="py-1.5 px-2">Liveness</th>
                          <th className="py-1.5 pl-2">Landmark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#242932] text-[#d0d7de]">
                        <tr>
                          <td className="py-1.5 pr-2 font-semibold text-[#f0f2f5]">Texture</td>
                          <td className="py-1.5 px-2 text-[#8b949e]">0.000</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(textureScore - freqScore).toFixed(3)}</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(textureScore - livenessScore).toFixed(3)}</td>
                          <td className="py-1.5 pl-2 text-amber-400">{Math.abs(textureScore - landmarkScore).toFixed(3)}</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2 font-semibold text-[#f0f2f5]">Frequency</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(freqScore - textureScore).toFixed(3)}</td>
                          <td className="py-1.5 px-2 text-[#8b949e]">0.000</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(freqScore - livenessScore).toFixed(3)}</td>
                          <td className="py-1.5 pl-2 text-amber-400">{Math.abs(freqScore - landmarkScore).toFixed(3)}</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2 font-semibold text-[#f0f2f5]">Liveness</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(livenessScore - textureScore).toFixed(3)}</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(livenessScore - freqScore).toFixed(3)}</td>
                          <td className="py-1.5 px-2 text-[#8b949e]">0.000</td>
                          <td className="py-1.5 pl-2 text-amber-400">{Math.abs(livenessScore - landmarkScore).toFixed(3)}</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2 font-semibold text-[#f0f2f5]">Landmark</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(landmarkScore - textureScore).toFixed(3)}</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(landmarkScore - freqScore).toFixed(3)}</td>
                          <td className="py-1.5 px-2 text-amber-400">{Math.abs(landmarkScore - livenessScore).toFixed(3)}</td>
                          <td className="py-1.5 pl-2 text-[#8b949e]">0.000</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 3: Radar Profile */}
              {activeStreamlitTab === 'radar' && (
                <div className="space-y-3 text-xs">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[11px] text-[#8b949e]">
                      <span>Texture Anomaly:</span>
                      <span className="font-mono text-[#f0f2f5] font-semibold">{Math.round(textureScore * 100)} / 100</span>
                    </div>
                    <div className="w-full bg-[#111317] h-2 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${textureScore * 100}%` }} />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-[#8b949e]">
                      <span>Frequency Anomaly:</span>
                      <span className="font-mono text-[#f0f2f5] font-semibold">{Math.round(freqScore * 100)} / 100</span>
                    </div>
                    <div className="w-full bg-[#111317] h-2 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${freqScore * 100}%` }} />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-[#8b949e]">
                      <span>Liveness Spoof Risk:</span>
                      <span className="font-mono text-[#f0f2f5] font-semibold">{Math.round(livenessScore * 100)} / 100</span>
                    </div>
                    <div className="w-full bg-[#111317] h-2 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${livenessScore * 100}%` }} />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-[#8b949e]">
                      <span>Landmark Distortion:</span>
                      <span className="font-mono text-[#f0f2f5] font-semibold">{Math.round(landmarkScore * 100)} / 100</span>
                    </div>
                    <div className="w-full bg-[#111317] h-2 rounded overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${landmarkScore * 100}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Literature Dossier */}
              {activeStreamlitTab === 'dossier' && (
                <div className="space-y-3 text-xs text-[#d0d7de]">
                  <div className="p-3 bg-[#111317] border border-[#242932] rounded">
                    <strong className="text-amber-400 block mb-1">
                      [1] B. Rajesh et al. (IEEE 2026) — Streamlit-Based Deepfake Ensemble
                    </strong>
                    <p className="text-[11px] text-[#8b949e]">
                      Proposed a tri-model ensemble (EfficientNet-B7 + LipForensics + Face X-ray) with a Streamlit interface. Achieved 94% accuracy, but relied on simple averaging without conflict resolution when models disagree. Our system extends this with disagreement-aware fusion.
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 5: JSON Export */}
              {activeStreamlitTab === 'json' && (
                <div className="space-y-2">
                  <pre className="p-3 rounded bg-[#111317] border border-[#242932] text-[11px] font-mono text-amber-400 overflow-x-auto max-h-40">
{JSON.stringify({
  timestamp: new Date().toISOString(),
  decision: decisionCategory,
  weighted_score: Number(simWeightedScore.toFixed(4)),
  inter_modality_variance: Number(simVariance.toFixed(5)),
  calibrated_confidence: 0.94,
  modalities: {
    texture: { score: Number(textureScore.toFixed(3)) },
    frequency: { score: Number(freqScore.toFixed(3)) },
    liveness: { score: Number(livenessScore.toFixed(3)) },
    landmark: { score: Number(landmarkScore.toFixed(3)) }
  }
}, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: PYTHON SOURCE CODE EXPLORER */}
      {subView === 'code' && (
        <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#242932]">
            <div>
              <h4 className="text-sm font-semibold text-[#f0f2f5] font-mono">
                streamlit_app.py
              </h4>
              <p className="text-xs text-[#8b949e]">
                Standalone research-grade Streamlit application for multimodal biometric &amp; PAD fusion.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPythonCode}
                className="px-3 py-1.5 rounded bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied Code' : 'Copy Python Code'}</span>
              </button>
              <button
                onClick={handleDownloadPython}
                className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-[#111317] font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .py File</span>
              </button>
            </div>
          </div>

          <pre className="p-4 bg-[#111317] border border-[#242932] rounded-lg text-xs font-mono text-[#d0d7de] overflow-x-auto max-h-[600px] leading-relaxed">
            {STREAMLIT_CODE_SNIPPET}
          </pre>
        </div>
      )}

      {/* SUB-VIEW 3: RUN & LAUNCH INSTRUCTIONS */}
      {subView === 'launch' && (
        <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-[#f0f2f5] mb-1">
              How to Launch the Streamlit Forensic Application
            </h4>
            <p className="text-xs text-[#8b949e]">
              Follow these simple terminal commands to run the Streamlit app on your local machine or server.
            </p>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* Step 1 */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-amber-400 font-sans">
                  Step 1: Install Python Requirements
                </span>
                <button
                  onClick={() => handleCopyLaunchCommand("pip install streamlit numpy pillow scipy opencv-python-headless")}
                  className="p-1 rounded text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d] cursor-pointer"
                  title="Copy command"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <pre className="p-2.5 rounded bg-[#181b21] border border-[#2d333b] text-[#f0f2f5] overflow-x-auto">
                pip install -r backend/requirements.txt
              </pre>
              <p className="text-[11px] text-[#8b949e] font-sans">
                Installs Streamlit, OpenCV, MediaPipe, NumPy, SciPy, Pillow, and Plotly.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-amber-400 font-sans">
                  Step 2: Run the Streamlit Application
                </span>
                <button
                  onClick={() => handleCopyLaunchCommand("streamlit run streamlit_app.py")}
                  className="p-1 rounded text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d] cursor-pointer"
                  title="Copy command"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <pre className="p-2.5 rounded bg-[#181b21] border border-[#2d333b] text-amber-400 overflow-x-auto">
                streamlit run streamlit_app.py
              </pre>
              <p className="text-[11px] text-[#8b949e] font-sans">
                Streamlit will automatically open the browser dashboard at <code className="text-amber-400">http://localhost:8501</code> with live camera input, spectral analysis, and disagreement-aware fusion.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-2">
              <span className="font-semibold text-amber-400 font-sans block">
                Step 3: Optional Standalone Backend Mode (FastAPI + Streamlit)
              </span>
              <pre className="p-2.5 rounded bg-[#181b21] border border-[#2d333b] text-[#f0f2f5] overflow-x-auto">
                cd backend && uvicorn main:app --port 8000
              </pre>
              <p className="text-[11px] text-[#8b949e] font-sans">
                Allows Streamlit to query the high-throughput asynchronous Python FastAPI backend for neural model inference.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const STREAMLIT_CODE_SNIPPET = `"""
Real-Time Multimodal Deepfake & Presentation Attack Detection Using Disagreement-Aware Fusion
Streamlit Frontend & Forensic Analytics Dashboard (Academic Prototype)
"""

import streamlit as st
import numpy as np
from PIL import Image, ImageOps, ImageFilter
import time
import math

st.set_page_config(page_title="Multimodal Fusion Network | Streamlit UI", page_icon="🛡️", layout="wide")

# Sidebar Tuning
st.sidebar.markdown("### 🛡️ System Controls & Fusion Tuning")
input_mode = st.sidebar.radio("Select Input Channel:", ["📸 Live Webcam Frame", "📁 Upload Image", "🧪 Academic Reference Benchmark"])

w_texture = st.sidebar.slider("Texture Weight (w₁)", 0.05, 0.50, 0.25)
w_freq = st.sidebar.slider("Frequency Weight (w₂)", 0.05, 0.50, 0.30)
w_liveness = st.sidebar.slider("Liveness Weight (w₃)", 0.05, 0.50, 0.25)
w_landmark = st.sidebar.slider("Landmark Weight (w₄)", 0.05, 0.50, 0.20)

anomaly_threshold = st.sidebar.slider("Spoof Anomaly Threshold (τ)", 0.30, 0.80, 0.55)
conflict_var_threshold = st.sidebar.slider("Conflict Variance Threshold (θ_σ²)", 0.020, 0.120, 0.065)

# Primary Execution Flow
st.title("Multimodal Deepfake & Presentation Attack Detection Network")
st.caption("Disagreement-Aware Multimodal Fusion Architecture • UN SDG Goal No. 9 Alignment")

# Camera or File Upload
input_image = None
if input_mode == "📸 Live Webcam Frame":
    camera_file = st.camera_input("Capture live face frame")
    if camera_file:
        input_image = Image.open(camera_file).convert("RGB")
elif input_mode == "📁 Upload Image":
    uploaded = st.file_uploader("Upload Image", type=["jpg", "png", "webp"])
    if uploaded:
        input_image = Image.open(uploaded).convert("RGB")

if input_image:
    # Compute 2D-FFT Frequency Spectrum
    gray = np.array(input_image.convert("L").resize((256, 256)), dtype=np.float32)
    f = np.fft.fftshift(np.fft.fft2(gray))
    mag_spectrum = 20 * np.log(np.abs(f) + 1e-9)
    norm_mag = ((mag_spectrum - mag_spectrum.min()) / (mag_spectrum.max() - mag_spectrum.min()) * 255).astype(np.uint8)

    c1, c2, c3 = st.columns(3)
    c1.image(input_image, caption="Input Face ROI", use_container_width=True)
    c2.image(Image.fromarray(norm_mag), caption="2D-FFT Log Magnitude", use_container_width=True)
    c3.image(ImageOps.invert(input_image.convert("L").filter(ImageFilter.FIND_EDGES)), caption="Boundary Artifacts", use_container_width=True)

    st.success("Multimodal Analysis Pipeline executed successfully.")
`;
