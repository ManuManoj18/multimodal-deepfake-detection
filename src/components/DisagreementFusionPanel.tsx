import React, { useState } from 'react';
import { 
  Scale, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ShieldAlert, 
  Activity, 
  Zap, 
  Layers, 
  GitCompare, 
  Info, 
  RefreshCw, 
  Sliders, 
  Calculator,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Lock
} from 'lucide-react';
import { 
  FusionResult, 
  ProposedFinalClass, 
  ProposedFusionOutput, 
  ModalityResult,
  FusionWeights
} from '../types/detection';
import { DEFAULT_FUSION_CONFIG } from '../config/fusionConfig';
import { DisagreementAwareFusionEngine } from '../services/fusionEngine';

interface DisagreementFusionPanelProps {
  fusionResult: FusionResult | null;
  liveModalities?: {
    texture: ModalityResult;
    frequency: ModalityResult;
    liveness: ModalityResult;
    landmark: ModalityResult;
  } | null;
  onApplySimulatedScores?: (scores: { texture: number; frequency: number; liveness: number; landmark: number }) => void;
}

export const DisagreementFusionPanel: React.FC<DisagreementFusionPanelProps> = ({
  fusionResult,
  liveModalities,
  onApplySimulatedScores
}) => {
  const [activeTab, setActiveTab] = useState<'live_math' | 'simulation_bench' | 'config_rules'>('live_math');
  const [showFormulaDetails, setShowFormulaDetails] = useState<boolean>(false);

  // Simulation State
  const [simTexture, setSimTexture] = useState<{ score: number; conf: number }>({ score: 0.15, conf: 0.90 });
  const [simFrequency, setSimFrequency] = useState<{ score: number; conf: number }>({ score: 0.92, conf: 0.95 });
  const [simLiveness, setSimLiveness] = useState<{ score: number; conf: number }>({ score: 0.12, conf: 0.88 });
  const [simLandmark, setSimLandmark] = useState<{ score: number; conf: number }>({ score: 0.18, conf: 0.85 });

  // Weights for simulator
  const [simWeights, setSimWeights] = useState<FusionWeights>({
    texture: 0.25,
    frequency: 0.30,
    liveness: 0.25,
    landmark: 0.20
  });

  // Calculate live proposed fusion
  const activeFusion: ProposedFusionOutput = React.useMemo(() => {
    if (activeTab === 'simulation_bench') {
      return DisagreementAwareFusionEngine.evaluate(
        { score: simTexture.score, confidence: simTexture.conf, status: simTexture.score >= 0.55 ? 'ANOMALOUS' : 'GENUINE' },
        { score: simFrequency.score, confidence: simFrequency.conf, status: simFrequency.score >= 0.55 ? 'ANOMALOUS' : 'GENUINE' },
        { score: simLiveness.score, confidence: simLiveness.conf, status: simLiveness.score >= 0.55 ? 'ANOMALOUS' : 'GENUINE' },
        { score: simLandmark.score, confidence: simLandmark.conf, status: simLandmark.score >= 0.55 ? 'ANOMALOUS' : 'GENUINE' },
        { weights: simWeights }
      );
    }

    if (fusionResult?.proposed_fusion) {
      return fusionResult.proposed_fusion;
    }

    if (liveModalities) {
      return DisagreementAwareFusionEngine.evaluate(
        liveModalities.texture,
        liveModalities.frequency,
        liveModalities.liveness,
        liveModalities.landmark
      );
    }

    // Default baseline fallback
    return DisagreementAwareFusionEngine.evaluate(
      { score: 0.15, confidence: 0.85 },
      { score: 0.20, confidence: 0.92 },
      { score: 0.12, confidence: 0.88 },
      { score: 0.18, confidence: 0.82 }
    );
  }, [activeTab, fusionResult, liveModalities, simTexture, simFrequency, simLiveness, simLandmark, simWeights]);

  // Visual status card mapping
  const finalClassConfigs: Record<ProposedFinalClass, {
    label: string;
    sublabel: string;
    badgeBg: string;
    borderClass: string;
    bgClass: string;
    textClass: string;
    icon: any;
  }> = {
    'LIVE / AUTHENTIC': {
      label: 'Live / Authentic',
      sublabel: 'Consensus of all 4 modules confirms authentic biometric presence with low inter-modality conflict.',
      badgeBg: 'bg-[#21262d] text-[#d0d7de] border-[#30363d]',
      borderClass: 'border-[#2d333b]',
      bgClass: 'bg-[#111317]',
      textClass: 'text-[#f0f2f5]',
      icon: CheckCircle2
    },
    'DEEPFAKE / MANIPULATED': {
      label: 'Deepfake / Manipulated',
      sublabel: 'Neural synthesis artifacts identified in frequency/texture/landmark domains with high consensus.',
      badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/40',
      borderClass: 'border-amber-500/40',
      bgClass: 'bg-[#111317]',
      textClass: 'text-amber-400',
      icon: AlertTriangle
    },
    'PRESENTATION_ATTACK / SPOOF': {
      label: 'Presentation Attack / Spoof',
      sublabel: 'Non-living spoof presentation medium (screen replay/photo print) detected via liveness & texture.',
      badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/40',
      borderClass: 'border-amber-500/40',
      bgClass: 'bg-[#111317]',
      textClass: 'text-amber-400',
      icon: ShieldAlert
    },
    'SUSPICIOUS': {
      label: 'Suspicious (Disagreement Detected)',
      sublabel: 'Sensors strongly contradict each other or intermediate composite anomaly detected. Safe fallback triggered.',
      badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      borderClass: 'border-amber-500/30',
      bgClass: 'bg-[#111317]',
      textClass: 'text-amber-300',
      icon: HelpCircle
    },
    'INSUFFICIENT_DATA': {
      label: 'Insufficient Data',
      sublabel: 'Calibrated confidence below reliable decision threshold or degraded sensor tracking.',
      badgeBg: 'bg-[#21262d] text-[#8b949e] border-[#30363d]',
      borderClass: 'border-[#242932]',
      bgClass: 'bg-[#111317]',
      textClass: 'text-[#8b949e]',
      icon: Info
    }
  };

  const currentClassInfo = finalClassConfigs[activeFusion.final_class] || finalClassConfigs['SUSPICIOUS'];
  const StatusIcon = currentClassInfo.icon;

  // Preset Scenario Loader
  const loadScenario = (scenario: 'prompt_example' | 'concordant_live' | 'spoof_attack' | 'all_fake') => {
    if (scenario === 'prompt_example') {
      // User's exact prompt example: Texture=REAL 0.90, Frequency=FAKE 0.95, Liveness=REAL 0.88, Landmarks=REAL 0.85
      setSimTexture({ score: 0.15, conf: 0.90 });
      setSimFrequency({ score: 0.92, conf: 0.95 });
      setSimLiveness({ score: 0.12, conf: 0.88 });
      setSimLandmark({ score: 0.18, conf: 0.85 });
    } else if (scenario === 'concordant_live') {
      setSimTexture({ score: 0.10, conf: 0.92 });
      setSimFrequency({ score: 0.15, conf: 0.94 });
      setSimLiveness({ score: 0.08, conf: 0.90 });
      setSimLandmark({ score: 0.12, conf: 0.88 });
    } else if (scenario === 'spoof_attack') {
      setSimTexture({ score: 0.88, conf: 0.92 });
      setSimFrequency({ score: 0.25, conf: 0.88 });
      setSimLiveness({ score: 0.94, conf: 0.95 });
      setSimLandmark({ score: 0.20, conf: 0.80 });
    } else if (scenario === 'all_fake') {
      setSimTexture({ score: 0.86, conf: 0.90 });
      setSimFrequency({ score: 0.94, conf: 0.96 });
      setSimLiveness({ score: 0.78, conf: 0.85 });
      setSimLandmark({ score: 0.82, conf: 0.88 });
    }
  };

  return (
    <div id="disagreement-fusion-panel" className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-4 text-[#d0d7de]">
      {/* Top Banner with Research Prototype Disclaimer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#242932]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-[#111317] border border-[#242932] text-amber-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-[#f0f2f5]">
                Disagreement-Aware Multimodal Fusion
              </h2>
              <span className="px-2 py-0.5 text-xs rounded bg-[#21262d] text-[#8b949e] border border-[#30363d]">
                Proposed Experimental Method
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-0.5">
              Explicit contradiction detection &amp; confidence penalty across Texture, Frequency, Liveness &amp; Landmarks
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-[#111317] p-1 rounded border border-[#242932] text-xs">
          <button
            onClick={() => setActiveTab('live_math')}
            className={`px-3 py-1 rounded transition-colors cursor-pointer ${
              activeTab === 'live_math'
                ? 'bg-[#21262d] text-[#f0f2f5] font-medium border border-[#30363d]'
                : 'text-[#8b949e] hover:text-[#d0d7de]'
            }`}
          >
            Live Calculation
          </button>
          <button
            onClick={() => setActiveTab('simulation_bench')}
            className={`px-3 py-1 rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'simulation_bench'
                ? 'bg-[#21262d] text-[#f0f2f5] font-medium border border-[#30363d]'
                : 'text-[#8b949e] hover:text-[#d0d7de]'
            }`}
          >
            <Sliders className="w-3 h-3 text-amber-400" />
            Interactive Bench
          </button>
          <button
            onClick={() => setActiveTab('config_rules')}
            className={`px-3 py-1 rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'config_rules'
                ? 'bg-[#21262d] text-[#f0f2f5] font-medium border border-[#30363d]'
                : 'text-[#8b949e] hover:text-[#d0d7de]'
            }`}
          >
            <Lock className="w-3 h-3 text-amber-400" />
            Config &amp; Disclaimer
          </button>
        </div>
      </div>

      {/* Primary Final State Cockpit Card */}
      <div className={`rounded-lg border p-4 transition-all ${currentClassInfo.borderClass} ${currentClassInfo.bgClass}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className={`p-2.5 rounded-lg border ${currentClassInfo.badgeBg}`}>
              <StatusIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-[#8b949e]">
                  Fused Classification Outcome
                </span>
                <span className={`px-2 py-0.5 text-[11px] font-mono rounded border ${currentClassInfo.badgeBg}`}>
                  {activeFusion.final_class}
                </span>
              </div>
              <h3 className={`text-lg font-bold tracking-tight mt-0.5 ${currentClassInfo.textClass}`}>
                {currentClassInfo.label}
              </h3>
              <p className="text-xs text-[#8b949e] mt-0.5 max-w-2xl">
                {currentClassInfo.sublabel}
              </p>
            </div>
          </div>

          {/* Key Metrics Pill Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="bg-[#181b21] border border-[#242932] p-2 rounded">
              <span className="text-[10px] text-[#8b949e] uppercase block">Weighted Score</span>
              <span className="text-sm font-bold font-mono text-[#f0f2f5]">{(activeFusion.final_score * 100).toFixed(1)}%</span>
            </div>
            <div className="bg-[#181b21] border border-[#242932] p-2 rounded">
              <span className="text-[10px] text-[#8b949e] uppercase block">Calibrated Conf.</span>
              <span className="text-sm font-bold font-mono text-amber-400">{(activeFusion.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="bg-[#181b21] border border-[#242932] p-2 rounded">
              <span className="text-[10px] text-[#8b949e] uppercase block">Disagreement D</span>
              <span className={`text-sm font-bold font-mono ${activeFusion.disagreement_score > 0.40 ? 'text-amber-400' : 'text-[#d0d7de]'}`}>
                {(activeFusion.disagreement_score * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-[#181b21] border border-[#242932] p-2 rounded">
              <span className="text-[10px] text-[#8b949e] uppercase block">Inter-Module σ²</span>
              <span className="text-sm font-bold font-mono text-[#f0f2f5]">{activeFusion.variance.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: LIVE MATH & STEP-BY-STEP CALCULATION TRANSPARENCY */}
      {activeTab === 'live_math' && (
        <div className="space-y-4">
          {/* Step 1: Modality Contributions & Class Support Table */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#242932]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#21262d] text-amber-400 text-xs flex items-center justify-center font-bold">1</span>
                <h4 className="text-xs font-semibold text-[#f0f2f5] uppercase">
                  Module Evidence &amp; Reliability Contributions
                </h4>
              </div>

              {/* Class Support Badges */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#8b949e]">Class Support:</span>
                <span className="px-2 py-0.5 rounded bg-[#21262d] text-[#d0d7de] border border-[#30363d] font-mono">
                  {activeFusion.class_support_counts.REAL} REAL
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono">
                  {activeFusion.class_support_counts.FAKE} FAKE
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono">
                  {activeFusion.class_support_counts.SPOOF} SPOOF
                </span>
                {activeFusion.class_support_counts.UNCERTAIN > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d] font-mono">
                    {activeFusion.class_support_counts.UNCERTAIN} UNCERTAIN
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-[#8b949e] border-b border-[#242932]">
                    <th className="pb-2 font-medium">Sensor Modality</th>
                    <th className="pb-2 font-medium">Anomaly Score (s_i)</th>
                    <th className="pb-2 font-medium">Reliability / Conf (c_i)</th>
                    <th className="pb-2 font-medium">Base Weight (w_i)</th>
                    <th className="pb-2 font-medium">Contribution</th>
                    <th className="pb-2 font-medium">Supported Class</th>
                    <th className="pb-2 font-medium">Disagreement with Mean</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242932]">
                  {(['texture', 'frequency', 'liveness', 'landmark'] as const).map(key => {
                    const contrib = activeFusion.module_contributions[key];
                    const isContradicting = contrib.disagreement_with_mean > 0.35;
                    return (
                      <tr key={key} className={`hover:bg-[#181b21] ${isContradicting ? 'bg-amber-500/5' : ''}`}>
                        <td className="py-2.5 text-[#d0d7de] font-medium flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            contrib.supported_class === 'REAL' ? 'bg-[#8b949e]' : 'bg-amber-400'
                          }`} />
                          {contrib.displayName}
                        </td>
                        <td className="py-2.5 text-[#f0f2f5] font-mono font-bold">
                          {(contrib.score * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 text-amber-400 font-mono">
                          {(contrib.reliability * 100).toFixed(0)}%
                        </td>
                        <td className="py-2.5 text-[#8b949e] font-mono">
                          {contrib.weight.toFixed(2)}
                        </td>
                        <td className="py-2.5 text-[#d0d7de] font-mono font-semibold">
                          {(contrib.contribution * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-xs font-mono border ${
                            contrib.supported_class === 'REAL' ? 'bg-[#21262d] text-[#d0d7de] border-[#30363d]' :
                            'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}>
                            {contrib.supported_class}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono">
                          <span className={`${isContradicting ? 'text-amber-400 font-bold' : 'text-[#8b949e]'}`}>
                            Δ {(contrib.disagreement_with_mean * 100).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Step 2 & 3: Pairwise Matrix & Disagreement Penalty Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Pairwise Matrix */}
            <div className="lg:col-span-7 bg-[#111317] border border-[#242932] rounded-lg p-4">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#242932] text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#21262d] text-amber-400 text-xs flex items-center justify-center font-bold">2</span>
                  <span className="font-semibold text-[#f0f2f5] uppercase flex items-center gap-1.5">
                    <GitCompare className="w-3.5 h-3.5 text-amber-400" />
                    Pairwise Difference Matrix |Δ_ij|
                  </span>
                </div>
                <span className="text-xs text-[#8b949e]">Contradiction: Δ &gt; 0.48</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs font-mono border-collapse">
                  <thead>
                    <tr>
                      <th className="p-1.5 text-left text-[#8b949e] font-medium">Modality</th>
                      <th className="p-1.5 text-[#8b949e]">Texture</th>
                      <th className="p-1.5 text-[#8b949e]">Frequency</th>
                      <th className="p-1.5 text-[#8b949e]">Liveness</th>
                      <th className="p-1.5 text-[#8b949e]">Landmark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['texture', 'frequency', 'liveness', 'landmark'] as const).map(rowKey => (
                      <tr key={rowKey} className="border-t border-[#242932]">
                        <td className="p-1.5 text-left text-[#d0d7de] font-medium capitalize">{rowKey}</td>
                        {(['texture', 'frequency', 'liveness', 'landmark'] as const).map(colKey => {
                          if (rowKey === colKey) {
                            return <td key={colKey} className="p-1.5 text-[#8b949e]">—</td>;
                          }
                          const scA = activeFusion.module_contributions[rowKey].score;
                          const scB = activeFusion.module_contributions[colKey].score;
                          const diff = Math.abs(scA - scB);
                          const isConflict = diff > 0.48;

                          let cellStyle = 'bg-[#181b21] text-[#8b949e] border border-[#242932]';
                          if (isConflict) cellStyle = 'bg-amber-500/10 text-amber-300 border border-amber-500/40 font-bold';
                          else if (diff > 0.25) cellStyle = 'bg-[#21262d] text-[#d0d7de] border border-[#30363d]';

                          return (
                            <td key={colKey} className="p-1">
                              <div className={`py-1 px-1.5 rounded text-xs ${cellStyle}`}>
                                {diff.toFixed(3)}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Disagreement Penalty & Confidence Attenuation */}
            <div className="lg:col-span-5 bg-[#111317] border border-[#242932] rounded-lg p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 pb-2 mb-2 border-b border-[#242932] text-xs">
                  <span className="w-5 h-5 rounded-full bg-[#21262d] text-amber-400 text-xs flex items-center justify-center font-bold">3</span>
                  <span className="font-semibold text-[#f0f2f5] uppercase">
                    Disagreement Penalty &amp; Confidence Attenuation
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-[#181b21] p-2.5 rounded border border-[#242932]">
                    <span className="text-[#8b949e]">Inter-Modality Variance σ²:</span>
                    <span className={`font-mono font-bold ${activeFusion.variance > 0.06 ? 'text-amber-400' : 'text-[#f0f2f5]'}`}>
                      {activeFusion.variance.toFixed(5)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-[#181b21] p-2.5 rounded border border-[#242932]">
                    <span className="text-[#8b949e]">Score Spread Δ (max - min):</span>
                    <span className="font-mono font-bold text-[#f0f2f5]">{activeFusion.spread.toFixed(3)}</span>
                  </div>

                  <div className="flex justify-between items-center bg-amber-500/10 p-2.5 rounded border border-amber-500/30">
                    <span className="text-amber-300">Penalty Attenuation Factor:</span>
                    <span className="font-mono font-bold text-amber-400">
                      {((1 - activeFusion.confidence / Math.max(0.01, (activeFusion.module_contributions.texture.reliability + activeFusion.module_contributions.frequency.reliability) / 2)) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Mathematical Formula Accordion Toggle */}
              <button
                onClick={() => setShowFormulaDetails(!showFormulaDetails)}
                className="w-full py-2 px-3 bg-[#181b21] hover:bg-[#21262d] text-[#d0d7de] border border-[#242932] rounded text-xs flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-amber-400" />
                  {showFormulaDetails ? 'Hide Mathematical Formula' : 'View Fusion Mathematical Formula'}
                </span>
                {showFormulaDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Expandable Mathematical Formulas */}
          {showFormulaDetails && (
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 text-xs text-[#d0d7de] space-y-2">
              <h5 className="font-semibold text-[#f0f2f5] uppercase text-xs flex items-center gap-1.5">
                <FileCode2 className="w-4 h-4 text-amber-400" />
                Mathematical Formulation of the Proposed Fusion Algorithm
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="bg-[#181b21] p-2.5 rounded border border-[#242932]">
                  <span className="text-[#8b949e] block text-[10px] uppercase">1. Weighted Evidence</span>
                  <code className="text-amber-300 block mt-1 font-mono">
                    S_weighted = (Σ w_i · c_i · s_i) / (Σ w_i · c_i)
                  </code>
                </div>
                <div className="bg-[#181b21] p-2.5 rounded border border-[#242932]">
                  <span className="text-[#8b949e] block text-[10px] uppercase">2. Conflict Variance</span>
                  <code className="text-amber-300 block mt-1 font-mono">
                    σ² = (1/N) · Σ (s_i - μ_s)²
                  </code>
                </div>
                <div className="bg-[#181b21] p-2.5 rounded border border-[#242932]">
                  <span className="text-[#8b949e] block text-[10px] uppercase">3. Confidence Attenuation</span>
                  <code className="text-amber-300 block mt-1 font-mono">
                    C_calibrated = C_raw · (1 - min(0.68, σ · α))
                  </code>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Step-by-Step Decision Explanation Log */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#242932] text-xs">
              <span className="w-5 h-5 rounded-full bg-[#21262d] text-amber-400 text-xs flex items-center justify-center font-bold">4</span>
              <h4 className="font-semibold text-[#f0f2f5] uppercase">
                Transparent Decision Explanation &amp; Audit Trail
              </h4>
            </div>

            <div className="space-y-1.5 text-xs">
              {activeFusion.explanation.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[#d0d7de] bg-[#181b21] p-2 rounded border border-[#242932]">
                  <span className="text-amber-400 font-mono font-bold">[{idx + 1}]</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE SCENARIO SIMULATION BENCH */}
      {activeTab === 'simulation_bench' && (
        <div className="space-y-4">
          {/* Preset Buttons */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[#f0f2f5] uppercase flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                Benchmark Scenario Presets
              </h4>
              <span className="text-xs text-[#8b949e]">Click to test instant disagreement reaction</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <button
                onClick={() => loadScenario('prompt_example')}
                className="p-3 bg-[#181b21] hover:bg-[#21262d] border border-amber-500/30 text-[#d0d7de] rounded-lg text-left transition-colors cursor-pointer"
              >
                <div className="font-semibold flex items-center justify-between text-[#f0f2f5]">
                  <span>3-REAL vs 1-FAKE</span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-amber-500/10 text-amber-400 rounded border border-amber-500/30">Prompt Test</span>
                </div>
                <p className="text-[11px] text-[#8b949e] mt-1">
                  Tex/Liv/Lnd = REAL (0.90 conf), Frequency = FAKE (0.95 conf). Flags SUSPICIOUS!
                </p>
              </button>

              <button
                onClick={() => loadScenario('concordant_live')}
                className="p-3 bg-[#181b21] hover:bg-[#21262d] border border-[#242932] text-[#d0d7de] rounded-lg text-left transition-colors cursor-pointer"
              >
                <div className="font-semibold text-[#f0f2f5]">Concordant Live</div>
                <p className="text-[11px] text-[#8b949e] mt-1">
                  All 4 modules agree on low anomaly score &lt; 0.20 with low variance.
                </p>
              </button>

              <button
                onClick={() => loadScenario('spoof_attack')}
                className="p-3 bg-[#181b21] hover:bg-[#21262d] border border-[#242932] text-[#d0d7de] rounded-lg text-left transition-colors cursor-pointer"
              >
                <div className="font-semibold text-[#f0f2f5]">Presentation Spoof</div>
                <p className="text-[11px] text-[#8b949e] mt-1">
                  Liveness &amp; Texture identify screen replay specular artifacts.
                </p>
              </button>

              <button
                onClick={() => loadScenario('all_fake')}
                className="p-3 bg-[#181b21] hover:bg-[#21262d] border border-[#242932] text-[#d0d7de] rounded-lg text-left transition-colors cursor-pointer"
              >
                <div className="font-semibold text-[#f0f2f5]">All-Module Deepfake</div>
                <p className="text-[11px] text-[#8b949e] mt-1">
                  High synthetic frequency energy + landmark jitter across all sensors.
                </p>
              </button>
            </div>
          </div>

          {/* Interactive Sliders for the 4 modules */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Texture Slider */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-[#f0f2f5]">1. Texture Analysis</span>
                <span className="px-2 py-0.5 rounded bg-[#181b21] text-[#f0f2f5] font-mono">
                  {(simTexture.score * 100).toFixed(0)}% Anomaly
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simTexture.score * 100}
                onChange={e => setSimTexture({ ...simTexture, score: Number(e.target.value) / 100 })}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[11px] text-[#8b949e]">
                <span>Confidence: {(simTexture.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simTexture.conf * 100}
                  onChange={e => setSimTexture({ ...simTexture, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-amber-500"
                />
              </div>
            </div>

            {/* Frequency Slider */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-[#f0f2f5]">2. Frequency-Domain Analysis</span>
                <span className="px-2 py-0.5 rounded bg-[#181b21] text-[#f0f2f5] font-mono">
                  {(simFrequency.score * 100).toFixed(0)}% Anomaly
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simFrequency.score * 100}
                onChange={e => setSimFrequency({ ...simFrequency, score: Number(e.target.value) / 100 })}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[11px] text-[#8b949e]">
                <span>Confidence: {(simFrequency.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simFrequency.conf * 100}
                  onChange={e => setSimFrequency({ ...simFrequency, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-amber-500"
                />
              </div>
            </div>

            {/* Liveness Slider */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-[#f0f2f5]">3. Biological Liveness Analysis</span>
                <span className="px-2 py-0.5 rounded bg-[#181b21] text-[#f0f2f5] font-mono">
                  {(simLiveness.score * 100).toFixed(0)}% Spoof
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simLiveness.score * 100}
                onChange={e => setSimLiveness({ ...simLiveness, score: Number(e.target.value) / 100 })}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[11px] text-[#8b949e]">
                <span>Confidence: {(simLiveness.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simLiveness.conf * 100}
                  onChange={e => setSimLiveness({ ...simLiveness, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-amber-500"
                />
              </div>
            </div>

            {/* Landmark Slider */}
            <div className="bg-[#111317] border border-[#242932] rounded-lg p-3.5 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-[#f0f2f5]">4. Facial Landmark Analysis</span>
                <span className="px-2 py-0.5 rounded bg-[#181b21] text-[#f0f2f5] font-mono">
                  {(simLandmark.score * 100).toFixed(0)}% Anomaly
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simLandmark.score * 100}
                onChange={e => setSimLandmark({ ...simLandmark, score: Number(e.target.value) / 100 })}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[11px] text-[#8b949e]">
                <span>Confidence: {(simLandmark.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simLandmark.conf * 100}
                  onChange={e => setSimLandmark({ ...simLandmark, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONFIG & SCIENTIFIC DISCLAIMER */}
      {activeTab === 'config_rules' && (
        <div className="space-y-4">
          <div className="bg-[#111317] border border-amber-500/30 rounded-lg p-4 text-xs space-y-2 text-amber-200">
            <div className="flex items-center gap-2 font-semibold text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              IMPORTANT RESEARCH NOTICE: PROPOSED EXPERIMENTAL METHOD
            </div>
            <p className="text-[#8b949e] leading-relaxed">
              {DEFAULT_FUSION_CONFIG.scientificValidationDisclaimer}
            </p>
          </div>

          <div className="bg-[#111317] border border-[#242932] rounded-lg p-4 text-xs space-y-3">
            <h4 className="font-semibold text-[#f0f2f5] uppercase text-xs pb-2 border-b border-[#242932]">
              Centralized Fusion Configuration Hyperparameters (src/config/fusionConfig.ts)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[#d0d7de]">
              <div className="bg-[#181b21] p-2.5 rounded border border-[#242932] space-y-1">
                <span className="text-[#8b949e] block text-[10px] uppercase">Conflict Variance Threshold (σ²_thresh)</span>
                <span className="text-[#f0f2f5] font-bold font-mono">{DEFAULT_FUSION_CONFIG.thresholds.conflictVarianceThreshold}</span>
                <p className="text-[11px] text-[#8b949e]">Threshold above which inter-modality spread triggers Suspicious.</p>
              </div>
              <div className="bg-[#181b21] p-2.5 rounded border border-[#242932] space-y-1">
                <span className="text-[#8b949e] block text-[10px] uppercase">Max Pairwise Difference Threshold</span>
                <span className="text-[#f0f2f5] font-bold font-mono">{DEFAULT_FUSION_CONFIG.thresholds.maxPairwiseDiffThreshold}</span>
                <p className="text-[11px] text-[#8b949e]">Single pairwise gap that indicates strong contradictory evidence.</p>
              </div>
              <div className="bg-[#181b21] p-2.5 rounded border border-[#242932] space-y-1">
                <span className="text-[#8b949e] block text-[10px] uppercase">Anomaly Threshold (τ_anomaly)</span>
                <span className="text-[#f0f2f5] font-bold font-mono">{DEFAULT_FUSION_CONFIG.thresholds.anomalyThreshold}</span>
                <p className="text-[11px] text-[#8b949e]">Evidence score required for Deepfake / Presentation Attack classification.</p>
              </div>
              <div className="bg-[#181b21] p-2.5 rounded border border-[#242932] space-y-1">
                <span className="text-[#8b949e] block text-[10px] uppercase">Disagreement Penalty Scaling Factor (α)</span>
                <span className="text-[#f0f2f5] font-bold font-mono">{DEFAULT_FUSION_CONFIG.thresholds.disagreementPenaltyMultiplier}</span>
                <p className="text-[11px] text-[#8b949e]">Penalty multiplier attenuating raw confidence under disagreement.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
