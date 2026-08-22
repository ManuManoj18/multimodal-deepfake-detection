import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  HelpCircle, 
  Scale, 
  Fingerprint,
  Info
} from 'lucide-react';
import { FusionResult, ProposedFinalClass } from '../types/detection';

interface DecisionPanelProps {
  fusion: FusionResult | null;
  isLoading: boolean;
}

export const DecisionPanel: React.FC<DecisionPanelProps> = ({ fusion, isLoading }) => {
  if (!fusion && !isLoading) {
    return (
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 text-center text-[#8b949e]">
        <p className="text-sm">Awaiting live video input to run disagreement-aware multimodal analysis.</p>
      </div>
    );
  }

  const finalClass: ProposedFinalClass = fusion?.final_class || (
    fusion?.decision === 'GENUINE_LIVE' ? 'LIVE / AUTHENTIC' :
    fusion?.decision === 'DEEPFAKE_MANIPULATION' ? 'DEEPFAKE / MANIPULATED' :
    fusion?.decision === 'PRESENTATION_ATTACK' ? 'PRESENTATION_ATTACK / SPOOF' :
    'SUSPICIOUS'
  );

  // Clean, high-contrast verdict configuration
  const verdictConfigs: Record<ProposedFinalClass, {
    label: string;
    sublabel: string;
    badge: string;
    borderColor: string;
    accentColor: string;
    statusBg: string;
    statusText: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = {
    'LIVE / AUTHENTIC': {
      label: 'Live / Authentic',
      sublabel: 'Biometric authenticity verified with concordance across all 4 detection channels',
      badge: 'Concordant Authentic',
      borderColor: 'border-emerald-500/40',
      accentColor: '#2ea043',
      statusBg: 'bg-emerald-500/10 border-emerald-500/30',
      statusText: 'text-emerald-400',
      icon: CheckCircle2,
    },
    'DEEPFAKE / MANIPULATED': {
      label: 'Deepfake Manipulation Detected',
      sublabel: 'High-frequency spectral anomalies and facial landmark incoherence identified',
      badge: 'Synthetic Artifacts Flagged',
      borderColor: 'border-rose-500/40',
      accentColor: '#da3633',
      statusBg: 'bg-rose-500/10 border-rose-500/30',
      statusText: 'text-rose-400',
      icon: AlertTriangle,
    },
    'PRESENTATION_ATTACK / SPOOF': {
      label: 'Presentation Attack / Spoof',
      sublabel: 'Liveness signals missing (screen replay, print photo, or synthetic mask profile)',
      badge: 'Non-Living Medium',
      borderColor: 'border-amber-500/40',
      accentColor: '#d29922',
      statusBg: 'bg-amber-500/10 border-amber-500/30',
      statusText: 'text-amber-400',
      icon: ShieldAlert,
    },
    'SUSPICIOUS': {
      label: 'Suspicious (Disagreement Detected)',
      sublabel: 'Contradiction across detection channels — confidence penalized by entropy weighting',
      badge: 'Modality Conflict',
      borderColor: 'border-amber-500/40',
      accentColor: '#d29922',
      statusBg: 'bg-amber-500/10 border-amber-500/30',
      statusText: 'text-amber-400',
      icon: HelpCircle,
    },
    'INSUFFICIENT_DATA': {
      label: 'Awaiting Frame Calibration',
      sublabel: 'Insufficient sensor data or face tracking calibration in progress',
      badge: 'Calibrating',
      borderColor: 'border-[#30363d]',
      accentColor: '#8b949e',
      statusBg: 'bg-[#21262d] border-[#30363d]',
      statusText: 'text-[#8b949e]',
      icon: HelpCircle,
    }
  };

  const config = verdictConfigs[finalClass] || verdictConfigs['SUSPICIOUS'];
  const Icon = config.icon;

  const anomalyScore = fusion ? fusion.weightedSpoofScore : 0;
  const calibratedConf = fusion ? Math.round(fusion.calibratedConfidence * 100) : 0;
  const rawConf = fusion ? Math.round(fusion.rawConfidence * 100) : 0;
  const variance = fusion ? fusion.disagreementMetrics.interModalityVariance.toFixed(4) : '0.0000';
  const conflictEntropy = fusion ? Math.round(fusion.disagreementMetrics.conflictEntropy * 100) : 0;
  const isConflict = fusion?.disagreementMetrics.isDisagreementTriggered;

  return (
    <div className={`bg-[#181b21] border ${config.borderColor} rounded-lg p-5 sm:p-6 shadow-md transition-all`}>
      {/* Top Banner: Verdict & Primary Metric */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#2d333b]">
        {/* Left: Prominent Decision & Description */}
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
              Fusion Decision Output
            </span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${config.statusBg} ${config.statusText}`}>
              {config.badge}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md ${config.statusBg} ${config.statusText} shrink-0`}>
              <Icon className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#f0f2f5] tracking-tight">
              {config.label}
            </h2>
          </div>

          <p className="text-sm text-[#8b949e] leading-relaxed max-w-2xl">
            {config.sublabel}
          </p>
        </div>

        {/* Right: Large Score Readout Box */}
        <div className="flex items-stretch gap-3 bg-[#111317] border border-[#2d333b] p-3 rounded-lg self-start sm:self-auto shrink-0">
          <div className="text-left pr-3 border-r border-[#242932]">
            <span className="text-[11px] text-[#8b949e] block font-medium">Anomaly Index</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-2xl font-bold font-mono ${config.statusText}`}>
                {fusion ? (anomalyScore * 100).toFixed(1) : '--'}
              </span>
              <span className="text-xs text-[#8b949e] font-mono">%</span>
            </div>
          </div>

          <div className="text-left pl-1">
            <span className="text-[11px] text-[#8b949e] block font-medium">Modality σ²</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className={`text-base font-bold font-mono ${isConflict ? 'text-amber-400' : 'text-[#d0d7de]'}`}>
                {variance}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-5">
        {/* 1. Calibrated Confidence */}
        <div className="bg-[#111317] border border-[#242932] rounded-md p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#d0d7de] font-medium flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-amber-400" />
              Calibrated Confidence
            </span>
            <span className="font-mono font-bold text-[#f0f2f5]">{calibratedConf}%</span>
          </div>

          <div className="w-full bg-[#21262d] rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full rounded-full transition-all bg-amber-500"
              style={{ width: `${calibratedConf}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-[#8b949e] font-mono">
            <span>Raw mean: {rawConf}%</span>
            <span>Penalty: {fusion ? Math.round((1 - fusion.disagreementMetrics.penaltyFactor) * 100) : 0}%</span>
          </div>
        </div>

        {/* 2. Disagreement Conflict */}
        <div className="bg-[#111317] border border-[#242932] rounded-md p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#d0d7de] font-medium flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              Modality Conflict (H)
            </span>
            <span className={`font-mono font-bold ${isConflict ? 'text-amber-400' : 'text-[#d0d7de]'}`}>
              {conflictEntropy}%
            </span>
          </div>

          <div className="w-full bg-[#21262d] rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${isConflict ? 'bg-amber-500' : 'bg-[#388bfd]'}`}
              style={{ width: `${Math.min(100, conflictEntropy)}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-[#8b949e] font-mono">
            <span>Level: {fusion?.disagreementMetrics.disagreementLevel || 'LOW'}</span>
            <span>Max spread: {fusion ? (fusion.disagreementMetrics.maxPairwiseDiff * 100).toFixed(0) + '%' : '0%'}</span>
          </div>
        </div>

        {/* 3. Weighting Attenuation */}
        <div className="bg-[#111317] border border-[#242932] rounded-md p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#d0d7de] font-medium flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              Confidence Retention
            </span>
            <span className="font-mono font-bold text-amber-400">
              {fusion ? `${(fusion.disagreementMetrics.penaltyFactor * 100).toFixed(0)}%` : '100%'}
            </span>
          </div>
          <p className="text-xs text-[#8b949e] leading-snug">
            {isConflict
              ? 'Inter-modality variance triggers uncertainty penalty to prevent false certainty.'
              : 'All 4 modalities show concordant signals; confidence is fully retained.'}
          </p>
        </div>
      </div>

      {/* Rationale Note */}
      {fusion?.decisionRationale && (
        <div className="mt-4 p-3 rounded-md bg-[#111317] border border-[#242932] text-xs text-[#d0d7de] flex items-start gap-2">
          <span className="text-amber-400 font-semibold uppercase tracking-wider shrink-0">Rationale:</span>
          <p className="text-[#8b949e] leading-relaxed">
            {fusion.decisionRationale}
          </p>
        </div>
      )}
    </div>
  );
};

