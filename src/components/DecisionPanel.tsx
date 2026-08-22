import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  HelpCircle, 
  TrendingDown, 
  Scale, 
  Fingerprint
} from 'lucide-react';
import { FusionResult, DecisionCategory, ProposedFinalClass } from '../types/detection';

interface DecisionPanelProps {
  fusion: FusionResult | null;
  isLoading: boolean;
}

export const DecisionPanel: React.FC<DecisionPanelProps> = ({ fusion, isLoading }) => {
  if (!fusion && !isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-center text-slate-400">
        <p className="text-sm">Awaiting video frame input to trigger disagreement-aware fusion analysis.</p>
      </div>
    );
  }

  const finalClass: ProposedFinalClass = fusion?.final_class || (
    fusion?.decision === 'GENUINE_LIVE' ? 'LIVE / AUTHENTIC' :
    fusion?.decision === 'DEEPFAKE_MANIPULATION' ? 'DEEPFAKE / MANIPULATED' :
    fusion?.decision === 'PRESENTATION_ATTACK' ? 'PRESENTATION_ATTACK / SPOOF' :
    'SUSPICIOUS'
  );

  // Visual Theme Configuration based on Category
  const decisionConfigs: Record<ProposedFinalClass, {
    label: string;
    sublabel: string;
    bgClass: string;
    badgeBg: string;
    icon: any;
    accentColor: string;
    badgeText: string;
  }> = {
    'LIVE / AUTHENTIC': {
      label: 'LIVE / AUTHENTIC',
      sublabel: 'Biometric Authenticity Verified with Modality Agreement',
      bgClass: 'bg-emerald-950/30 border-emerald-500/40 text-emerald-400',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: CheckCircle2,
      accentColor: '#10b981',
      badgeText: 'Low Anomaly • High Agreement'
    },
    'DEEPFAKE / MANIPULATED': {
      label: 'DEEPFAKE / MANIPULATED',
      sublabel: 'Neural Synthesis & Boundary Artifacts Detected',
      bgClass: 'bg-rose-950/30 border-rose-500/40 text-rose-400',
      badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      icon: AlertTriangle,
      accentColor: '#ef4444',
      badgeText: 'Frequency & Landmark Anomaly'
    },
    'PRESENTATION_ATTACK / SPOOF': {
      label: 'PRESENTATION_ATTACK / SPOOF',
      sublabel: 'Non-Living Medium (Screen Replay / Print Photo)',
      bgClass: 'bg-amber-950/30 border-amber-500/40 text-amber-400',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: ShieldAlert,
      accentColor: '#f59e0b',
      badgeText: 'Texture & Liveness Anomaly'
    },
    'SUSPICIOUS': {
      label: 'SUSPICIOUS (DISAGREEMENT DETECTED)',
      sublabel: 'Inter-modality contradiction or anomaly uncertainty flagged',
      bgClass: 'bg-purple-950/40 border-purple-500/50 text-purple-300 shadow-purple-950/30 shadow-lg',
      badgeBg: 'bg-purple-500/20 text-purple-200 border-purple-500/30',
      icon: HelpCircle,
      accentColor: '#a855f7',
      badgeText: 'Contradiction • Confidence Penalized'
    },
    'INSUFFICIENT_DATA': {
      label: 'INSUFFICIENT_DATA',
      sublabel: 'Degraded sensor tracking or low calibrated confidence',
      bgClass: 'bg-slate-900/60 border-slate-700/50 text-slate-300',
      badgeBg: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      icon: HelpCircle,
      accentColor: '#64748b',
      badgeText: 'Awaiting Clear Input'
    }
  };

  const currentConfig = decisionConfigs[finalClass] || decisionConfigs['SUSPICIOUS'];
  const IconComponent = currentConfig.icon;

  const calibratedConfPct = fusion ? Math.round(fusion.calibratedConfidence * 100) : 0;
  const rawConfPct = fusion ? Math.round(fusion.rawConfidence * 100) : 0;
  const varianceVal = fusion ? fusion.disagreementMetrics.interModalityVariance.toFixed(4) : '0.0000';
  const conflictEntropyPct = fusion ? Math.round(fusion.disagreementMetrics.conflictEntropy * 100) : 0;

  return (
    <div className={`rounded-xl border p-5 transition-all duration-300 relative overflow-hidden ${currentConfig.bgClass}`}>
      {/* Subtle background glow */}
      <div 
        className="absolute -right-20 -top-20 w-60 h-60 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: currentConfig.accentColor }}
      />

      <div className="relative z-10">
        {/* Header with Category & Academic Tag */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg border ${currentConfig.badgeBg}`}>
              <IconComponent className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono tracking-wider uppercase text-slate-400">
                  DISAGREEMENT-AWARE FUSED DECISION
                </span>
                <span className={`px-2 py-0.5 text-[11px] font-mono font-semibold rounded border ${currentConfig.badgeBg}`}>
                  {currentConfig.badgeText}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white font-mono mt-0.5">
                {currentConfig.label}
              </h2>
              <p className="text-xs text-slate-300 font-sans mt-0.5">
                {currentConfig.sublabel}
              </p>
            </div>
          </div>

          {/* Quick Anomaly Metric */}
          <div className="flex items-center gap-4 bg-slate-950/70 border border-slate-800/80 px-3.5 py-2 rounded-lg font-mono self-start sm:self-auto">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase">Fused Anomaly Score</span>
              <span className="text-sm font-bold text-white">
                {fusion ? (fusion.weightedSpoofScore * 100).toFixed(1) + '%' : '--'}
              </span>
            </div>
            <div className="w-px h-7 bg-slate-800" />
            <div>
              <span className="text-[10px] text-slate-400 block uppercase">Modality σ²</span>
              <span className={`text-sm font-bold ${fusion?.disagreementMetrics.isDisagreementTriggered ? 'text-purple-400' : 'text-slate-300'}`}>
                {varianceVal}
              </span>
            </div>
          </div>
        </div>

        {/* Confidence & Disagreement Indicators Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4">
          {/* 1. Calibrated Confidence */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                Calibrated Confidence
              </span>
              <span className="text-sm font-mono font-bold text-white">{calibratedConfPct}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-300"
                style={{ 
                  width: `${calibratedConfPct}%`, 
                  backgroundColor: currentConfig.accentColor 
                }}
              />
            </div>
            <div className="flex justify-between items-center mt-1.5 text-[10px] font-mono text-slate-400">
              <span>Raw Mean: {rawConfPct}%</span>
              <span>Penalty: {fusion ? Math.round((1 - fusion.disagreementMetrics.penaltyFactor) * 100) : 0}%</span>
            </div>
          </div>

          {/* 2. Inter-Modality Disagreement Conflict Metric */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-purple-400" />
                Disagreement Conflict (H)
              </span>
              <span className="text-sm font-mono font-bold text-purple-300">
                {conflictEntropyPct}%
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  fusion?.disagreementMetrics.isDisagreementTriggered 
                    ? 'bg-purple-500 animate-pulse' 
                    : 'bg-indigo-400'
                }`}
                style={{ width: `${Math.min(100, conflictEntropyPct)}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-1.5 text-[10px] font-mono text-slate-400">
              <span>Level: {fusion?.disagreementMetrics.disagreementLevel || 'LOW'}</span>
              <span>Max Δ: {fusion ? (fusion.disagreementMetrics.maxPairwiseDiff * 100).toFixed(0) + '%' : '0%'}</span>
            </div>
          </div>

          {/* 3. Disagreement Penalty Impact */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
                Disagreement Attenuation
              </span>
              <span className="text-sm font-mono font-bold text-amber-400">
                {fusion ? `${(fusion.disagreementMetrics.penaltyFactor * 100).toFixed(0)}% Retained` : '100%'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              {fusion?.disagreementMetrics.isDisagreementTriggered
                ? 'High variance penalizes confidence to prevent false certainty.'
                : 'Modules demonstrate concordant evidence; confidence retained.'}
            </p>
          </div>
        </div>

        {/* Scientific Rationale Statement */}
        {fusion && (
          <div className="mt-3.5 px-3.5 py-2.5 rounded-lg bg-slate-950/80 border border-slate-800/90 text-xs font-mono text-slate-300 flex items-start gap-2.5">
            <span className="text-indigo-400 font-bold uppercase shrink-0">Rationale:</span>
            <span className="text-slate-300 leading-relaxed font-sans">{fusion.decisionRationale}</span>
          </div>
        )}
      </div>
    </div>
  );
};
