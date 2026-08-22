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
      label: 'LIVE / AUTHENTIC',
      sublabel: 'Consensus of all 4 modules confirms authentic biometric presence with low inter-modality conflict.',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      borderClass: 'border-emerald-500/40',
      bgClass: 'bg-emerald-950/20',
      textClass: 'text-emerald-400',
      icon: CheckCircle2
    },
    'DEEPFAKE / MANIPULATED': {
      label: 'DEEPFAKE / MANIPULATED',
      sublabel: 'Neural synthesis artifacts identified in frequency/texture/landmark domains with high consensus.',
      badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      borderClass: 'border-rose-500/40',
      bgClass: 'bg-rose-950/20',
      textClass: 'text-rose-400',
      icon: AlertTriangle
    },
    'PRESENTATION_ATTACK / SPOOF': {
      label: 'PRESENTATION_ATTACK / SPOOF',
      sublabel: 'Non-living spoof presentation medium (screen replay/photo print) detected via liveness & texture.',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      borderClass: 'border-amber-500/40',
      bgClass: 'bg-amber-950/20',
      textClass: 'text-amber-400',
      icon: ShieldAlert
    },
    'SUSPICIOUS': {
      label: 'SUSPICIOUS (DISAGREEMENT DETECTED)',
      sublabel: 'Sensors strongly contradict each other or intermediate composite anomaly detected. Safe fallback triggered.',
      badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      borderClass: 'border-purple-500/50',
      bgClass: 'bg-purple-950/30',
      textClass: 'text-purple-300',
      icon: HelpCircle
    },
    'INSUFFICIENT_DATA': {
      label: 'INSUFFICIENT_DATA',
      sublabel: 'Calibrated confidence below reliable decision threshold or degraded sensor tracking.',
      badgeBg: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      borderClass: 'border-slate-500/40',
      bgClass: 'bg-slate-900/40',
      textClass: 'text-slate-400',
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
    <div id="disagreement-fusion-panel" className="bg-slate-900/95 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-5">
      {/* Top Banner with Research Prototype Disclaimer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white font-mono tracking-tight">
                Disagreement-Aware Multimodal Fusion
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Proposed Experimental Method
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Explicit contradiction detection & confidence penalty across Texture, Frequency, Liveness & Landmarks
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setActiveTab('live_math')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'live_math'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Live Calculation
          </button>
          <button
            onClick={() => setActiveTab('simulation_bench')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'simulation_bench'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Interactive Bench
          </button>
          <button
            onClick={() => setActiveTab('config_rules')}
            className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'config_rules'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Config & Disclaimer
          </button>
        </div>
      </div>

      {/* Primary Final State Cockpit Card */}
      <div className={`rounded-xl border p-4.5 transition-all ${currentClassInfo.borderClass} ${currentClassInfo.bgClass}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className={`p-3 rounded-xl border ${currentClassInfo.badgeBg}`}>
              <StatusIcon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  FUSED CLASSIFICATION OUTCOME
                </span>
                <span className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded border ${currentClassInfo.badgeBg}`}>
                  {activeFusion.final_class}
                </span>
              </div>
              <h3 className={`text-xl font-bold font-mono tracking-tight mt-0.5 ${currentClassInfo.textClass}`}>
                {currentClassInfo.label}
              </h3>
              <p className="text-xs text-slate-300 font-sans mt-0.5 max-w-2xl">
                {currentClassInfo.sublabel}
              </p>
            </div>
          </div>

          {/* Key Metrics Pill Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-center">
            <div className="bg-slate-950/80 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-[10px] text-slate-400 uppercase block">Weighted Score</span>
              <span className="text-base font-bold text-white">{(activeFusion.final_score * 100).toFixed(1)}%</span>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-[10px] text-slate-400 uppercase block">Calibrated Conf.</span>
              <span className="text-base font-bold text-cyan-400">{(activeFusion.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-[10px] text-slate-400 uppercase block">Disagreement D</span>
              <span className={`text-base font-bold ${activeFusion.disagreement_score > 0.40 ? 'text-purple-400' : 'text-slate-300'}`}>
                {(activeFusion.disagreement_score * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-[10px] text-slate-400 uppercase block">Inter-Module σ²</span>
              <span className="text-base font-bold text-white">{activeFusion.variance.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: LIVE MATH & STEP-BY-STEP CALCULATION TRANSPARENCY */}
      {activeTab === 'live_math' && (
        <div className="space-y-4">
          {/* Step 1: Modality Contributions & Class Support Table */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 font-mono text-xs flex items-center justify-center font-bold">1</span>
                <h4 className="text-xs font-mono font-bold text-slate-200 uppercase">
                  Module Evidence & Reliability Contributions
                </h4>
              </div>

              {/* Class Support Badges */}
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-slate-400">Class Support Tally:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {activeFusion.class_support_counts.REAL} REAL
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  {activeFusion.class_support_counts.FAKE} FAKE
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {activeFusion.class_support_counts.SPOOF} SPOOF
                </span>
                {activeFusion.class_support_counts.UNCERTAIN > 0 && (
                  <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    {activeFusion.class_support_counts.UNCERTAIN} UNCERTAIN
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800/80">
                    <th className="pb-2 font-medium">Sensor Modality</th>
                    <th className="pb-2 font-medium">Anomaly Score (s_i)</th>
                    <th className="pb-2 font-medium">Reliability / Conf (c_i)</th>
                    <th className="pb-2 font-medium">Base Weight (w_i)</th>
                    <th className="pb-2 font-medium">Contribution</th>
                    <th className="pb-2 font-medium">Supported Class</th>
                    <th className="pb-2 font-medium">Disagreement with Mean</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {(['texture', 'frequency', 'liveness', 'landmark'] as const).map(key => {
                    const contrib = activeFusion.module_contributions[key];
                    const isContradicting = contrib.disagreement_with_mean > 0.35;
                    return (
                      <tr key={key} className={`hover:bg-slate-900/40 ${isContradicting ? 'bg-purple-950/10' : ''}`}>
                        <td className="py-2.5 text-slate-200 font-semibold flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            contrib.supported_class === 'REAL' ? 'bg-emerald-400' :
                            contrib.supported_class === 'FAKE' ? 'bg-rose-400' :
                            contrib.supported_class === 'SPOOF' ? 'bg-amber-400' : 'bg-purple-400'
                          }`} />
                          {contrib.displayName}
                        </td>
                        <td className="py-2.5 text-white font-bold">
                          {(contrib.score * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 text-cyan-400">
                          {(contrib.reliability * 100).toFixed(0)}%
                        </td>
                        <td className="py-2.5 text-slate-300">
                          {contrib.weight.toFixed(2)}
                        </td>
                        <td className="py-2.5 text-indigo-300 font-semibold">
                          {(contrib.contribution * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                            contrib.supported_class === 'REAL' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            contrib.supported_class === 'FAKE' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                            contrib.supported_class === 'SPOOF' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}>
                            {contrib.supported_class}
                          </span>
                        </td>
                        <td className="py-2.5">
                          <span className={`${isContradicting ? 'text-purple-400 font-bold' : 'text-slate-400'}`}>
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
            <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 font-mono text-xs flex items-center justify-center font-bold">2</span>
                  <span className="font-bold text-slate-200 uppercase flex items-center gap-1.5">
                    <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
                    Pairwise Difference Matrix |Δ_ij|
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">Contradiction Threshold: Δ &gt; 0.48</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs font-mono border-collapse">
                  <thead>
                    <tr>
                      <th className="p-1.5 text-left text-slate-500 font-medium">Modality</th>
                      <th className="p-1.5 text-slate-400">Texture</th>
                      <th className="p-1.5 text-slate-400">Frequency</th>
                      <th className="p-1.5 text-slate-400">Liveness</th>
                      <th className="p-1.5 text-slate-400">Landmark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['texture', 'frequency', 'liveness', 'landmark'] as const).map(rowKey => (
                      <tr key={rowKey} className="border-t border-slate-800/60">
                        <td className="p-1.5 text-left text-slate-300 font-semibold capitalize">{rowKey}</td>
                        {(['texture', 'frequency', 'liveness', 'landmark'] as const).map(colKey => {
                          if (rowKey === colKey) {
                            return <td key={colKey} className="p-1.5 text-slate-600">—</td>;
                          }
                          const scA = activeFusion.module_contributions[rowKey].score;
                          const scB = activeFusion.module_contributions[colKey].score;
                          const diff = Math.abs(scA - scB);
                          const isConflict = diff > 0.48;

                          let cellStyle = 'bg-slate-900/40 text-slate-400';
                          if (isConflict) cellStyle = 'bg-purple-950/80 text-purple-300 border border-purple-500/40 font-bold';
                          else if (diff > 0.25) cellStyle = 'bg-amber-950/30 text-amber-300';
                          else cellStyle = 'bg-emerald-950/20 text-emerald-300';

                          return (
                            <td key={colKey} className="p-1">
                              <div className={`py-1 px-1.5 rounded text-[11px] ${cellStyle}`}>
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
            <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-800 text-xs font-mono">
                  <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 font-mono text-xs flex items-center justify-center font-bold">3</span>
                  <span className="font-bold text-slate-200 uppercase">
                    Disagreement Penalty & Confidence Attenuation
                  </span>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Inter-Modality Variance σ²:</span>
                    <span className={`font-bold ${activeFusion.variance > 0.06 ? 'text-purple-400' : 'text-white'}`}>
                      {activeFusion.variance.toFixed(5)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Score Spread Δ (max - min):</span>
                    <span className="font-bold text-white">{activeFusion.spread.toFixed(3)}</span>
                  </div>

                  <div className="flex justify-between items-center bg-purple-950/30 p-2 rounded-lg border border-purple-500/30">
                    <span className="text-purple-300">Penalty Attenuation Factor:</span>
                    <span className="font-bold text-purple-200">
                      {((1 - activeFusion.confidence / Math.max(0.01, (activeFusion.module_contributions.texture.reliability + activeFusion.module_contributions.frequency.reliability) / 2)) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Mathematical Formula Accordion Toggle */}
              <button
                onClick={() => setShowFormulaDetails(!showFormulaDetails)}
                className="w-full py-2 px-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-mono flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  {showFormulaDetails ? 'Hide Mathematical Formula' : 'View Fusion Mathematical Formula'}
                </span>
                {showFormulaDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Expandable Mathematical Formulas */}
          {showFormulaDetails && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 space-y-2">
              <h5 className="font-bold text-white uppercase text-[11px] flex items-center gap-1.5">
                <FileCode2 className="w-4 h-4 text-cyan-400" />
                Mathematical Formulation of the Proposed Fusion Algorithm
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase">1. Weighted Evidence</span>
                  <code className="text-indigo-300 block mt-1 font-bold">
                    S_weighted = (Σ w_i · c_i · s_i) / (Σ w_i · c_i)
                  </code>
                </div>
                <div className="bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase">2. Conflict Variance</span>
                  <code className="text-purple-300 block mt-1 font-bold">
                    σ² = (1/N) · Σ (s_i - μ_s)²
                  </code>
                </div>
                <div className="bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase">3. Confidence Attenuation</span>
                  <code className="text-cyan-300 block mt-1 font-bold">
                    C_calibrated = C_raw · (1 - min(0.68, σ · α))
                  </code>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Step-by-Step Decision Explanation Log */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-800 text-xs font-mono">
              <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 font-mono text-xs flex items-center justify-center font-bold">4</span>
              <h4 className="font-bold text-slate-200 uppercase">
                Transparent Decision Explanation & Audit Trail
              </h4>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              {activeFusion.explanation.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-slate-300 bg-slate-900/50 p-2 rounded border border-slate-800/80">
                  <span className="text-indigo-400 font-bold">[{idx + 1}]</span>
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
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                Benchmark Scenario Presets
              </h4>
              <span className="text-[11px] text-slate-400 font-mono">Click to test instant disagreement reaction</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono text-xs">
              <button
                onClick={() => loadScenario('prompt_example')}
                className="p-2.5 bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 rounded-lg text-left transition-all"
              >
                <div className="font-bold flex items-center justify-between">
                  <span>3-REAL vs 1-FAKE</span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-purple-500/20 rounded">Prompt Test</span>
                </div>
                <p className="text-[10px] text-purple-300/80 mt-1 font-sans">
                  Tex/Liv/Lnd = REAL (0.90 conf), Frequency = FAKE (0.95 conf). Flags SUSPICIOUS!
                </p>
              </button>

              <button
                onClick={() => loadScenario('concordant_live')}
                className="p-2.5 bg-emerald-950/30 hover:bg-emerald-900/50 border border-emerald-500/30 text-emerald-200 rounded-lg text-left transition-all"
              >
                <div className="font-bold">Concordant Live</div>
                <p className="text-[10px] text-emerald-300/80 mt-1 font-sans">
                  All 4 modules agree on low anomaly score &lt; 0.20 with low variance.
                </p>
              </button>

              <button
                onClick={() => loadScenario('spoof_attack')}
                className="p-2.5 bg-amber-950/30 hover:bg-amber-900/50 border border-amber-500/30 text-amber-200 rounded-lg text-left transition-all"
              >
                <div className="font-bold">Presentation Spoof</div>
                <p className="text-[10px] text-amber-300/80 mt-1 font-sans">
                  Liveness & Texture identify screen replay specular artifacts.
                </p>
              </button>

              <button
                onClick={() => loadScenario('all_fake')}
                className="p-2.5 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-500/30 text-rose-200 rounded-lg text-left transition-all"
              >
                <div className="font-bold">All-Module Deepfake</div>
                <p className="text-[10px] text-rose-300/80 mt-1 font-sans">
                  High synthetic frequency energy + landmark jitter across all sensors.
                </p>
              </button>
            </div>
          </div>

          {/* Interactive Sliders for the 4 modules */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Texture Slider */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200">1. Texture Analysis</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-bold">
                  {(simTexture.score * 100).toFixed(0)}% Anomaly
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simTexture.score * 100}
                onChange={e => setSimTexture({ ...simTexture, score: Number(e.target.value) / 100 })}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Confidence: {(simTexture.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simTexture.conf * 100}
                  onChange={e => setSimTexture({ ...simTexture, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-cyan-500"
                />
              </div>
            </div>

            {/* Frequency Slider */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200">2. Frequency-Domain Analysis</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-bold">
                  {(simFrequency.score * 100).toFixed(0)}% Anomaly
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simFrequency.score * 100}
                onChange={e => setSimFrequency({ ...simFrequency, score: Number(e.target.value) / 100 })}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Confidence: {(simFrequency.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simFrequency.conf * 100}
                  onChange={e => setSimFrequency({ ...simFrequency, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-cyan-500"
                />
              </div>
            </div>

            {/* Liveness Slider */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200">3. Biological Liveness Analysis</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-bold">
                  {(simLiveness.score * 100).toFixed(0)}% Spoof
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simLiveness.score * 100}
                onChange={e => setSimLiveness({ ...simLiveness, score: Number(e.target.value) / 100 })}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Confidence: {(simLiveness.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simLiveness.conf * 100}
                  onChange={e => setSimLiveness({ ...simLiveness, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-cyan-500"
                />
              </div>
            </div>

            {/* Landmark Slider */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200">4. Facial Landmark Analysis</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-bold">
                  {(simLandmark.score * 100).toFixed(0)}% Anomaly
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simLandmark.score * 100}
                onChange={e => setSimLandmark({ ...simLandmark, score: Number(e.target.value) / 100 })}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Confidence: {(simLandmark.conf * 100).toFixed(0)}%</span>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={simLandmark.conf * 100}
                  onChange={e => setSimLandmark({ ...simLandmark, conf: Number(e.target.value) / 100 })}
                  className="w-24 accent-cyan-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONFIG & SCIENTIFIC DISCLAIMER */}
      {activeTab === 'config_rules' && (
        <div className="space-y-4">
          <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 font-mono text-xs space-y-2 text-amber-200">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              IMPORTANT RESEARCH NOTICE: PROPOSED EXPERIMENTAL METHOD
            </div>
            <p className="text-slate-300 font-sans leading-relaxed">
              {DEFAULT_FUSION_CONFIG.scientificValidationDisclaimer}
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] pb-2 border-b border-slate-800">
              Centralized Fusion Configuration Hyperparameters (`src/config/fusionConfig.ts`)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300">
              <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase">Conflict Variance Threshold (σ²_thresh)</span>
                <span className="text-white font-bold">{DEFAULT_FUSION_CONFIG.thresholds.conflictVarianceThreshold}</span>
                <p className="text-[10px] text-slate-500 font-sans">Threshold above which inter-modality spread triggers Suspicious.</p>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase">Max Pairwise Difference Threshold</span>
                <span className="text-white font-bold">{DEFAULT_FUSION_CONFIG.thresholds.maxPairwiseDiffThreshold}</span>
                <p className="text-[10px] text-slate-500 font-sans">Single pairwise gap that indicates strong contradictory evidence.</p>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase">Anomaly Threshold (τ_anomaly)</span>
                <span className="text-white font-bold">{DEFAULT_FUSION_CONFIG.thresholds.anomalyThreshold}</span>
                <p className="text-[10px] text-slate-500 font-sans">Evidence score required for Deepfake / Presentation Attack classification.</p>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase">Disagreement Penalty Scaling Factor (α)</span>
                <span className="text-white font-bold">{DEFAULT_FUSION_CONFIG.thresholds.disagreementPenaltyMultiplier}</span>
                <p className="text-[10px] text-slate-500 font-sans">Penalty multiplier attenuating raw confidence under disagreement.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
