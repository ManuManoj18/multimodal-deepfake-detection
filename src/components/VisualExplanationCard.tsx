import React from 'react';
import { 
  FileText, 
  Layers, 
  Activity, 
  HeartPulse, 
  GitCommit, 
  Scale, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';
import { FullAnalysisResponse, ProposedFusionOutput } from '../types/detection';
import { generateModularExplanations } from '../services/explanationGenerator';

interface VisualExplanationCardProps {
  currentAnalysis: FullAnalysisResponse | null;
}

export const VisualExplanationCard: React.FC<VisualExplanationCardProps> = ({
  currentAnalysis
}) => {
  const [copied, setCopied] = React.useState<boolean>(false);

  if (!currentAnalysis) {
    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-500 text-center">
        Awaiting live frame analysis to generate decision explanation...
      </div>
    );
  }

  const fusion: ProposedFusionOutput = currentAnalysis.fusion.proposed_fusion || {
    final_class: currentAnalysis.fusion.final_class || 'LIVE / AUTHENTIC',
    final_score: currentAnalysis.fusion.weightedSpoofScore,
    confidence: currentAnalysis.fusion.calibratedConfidence,
    agreement_score: currentAnalysis.fusion.agreement_score ?? 0.85,
    disagreement_score: currentAnalysis.fusion.disagreement_score ?? currentAnalysis.fusion.disagreementMetrics.conflictEntropy,
    spread: currentAnalysis.fusion.spread ?? currentAnalysis.fusion.disagreementMetrics.maxPairwiseDiff,
    variance: currentAnalysis.fusion.variance ?? currentAnalysis.fusion.disagreementMetrics.interModalityVariance,
    class_support_counts: currentAnalysis.fusion.class_support_counts || { REAL: 4, FAKE: 0, SPOOF: 0, UNCERTAIN: 0 },
    module_contributions: currentAnalysis.fusion.module_contributions as any,
    explanation: currentAnalysis.fusion.explanation || [],
    is_experimental_prototype: true,
    algorithm_label: 'Disagreement-Aware Fusion'
  };

  const explanations = generateModularExplanations(
    currentAnalysis.modalities,
    fusion
  );

  const copyExplanation = () => {
    const text = explanations.allLines.join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const items = [
    {
      label: 'Texture Analysis',
      icon: Layers,
      text: explanations.texture,
      score: currentAnalysis.modalities.texture.score,
      isAnomalous: currentAnalysis.modalities.texture.score >= 0.50,
      isSuspicious: currentAnalysis.modalities.texture.score >= 0.35 && currentAnalysis.modalities.texture.score < 0.50
    },
    {
      label: 'Frequency Analysis',
      icon: Activity,
      text: explanations.frequency,
      score: currentAnalysis.modalities.frequency.score,
      isAnomalous: currentAnalysis.modalities.frequency.score >= 0.50,
      isSuspicious: currentAnalysis.modalities.frequency.score >= 0.35 && currentAnalysis.modalities.frequency.score < 0.50
    },
    {
      label: 'Biological Liveness',
      icon: HeartPulse,
      text: explanations.liveness,
      score: currentAnalysis.modalities.liveness.score,
      isAnomalous: currentAnalysis.modalities.liveness.score >= 0.50,
      isSuspicious: currentAnalysis.modalities.liveness.score >= 0.35 && currentAnalysis.modalities.liveness.score < 0.50
    },
    {
      label: 'Facial Landmarks',
      icon: GitCommit,
      text: explanations.landmark,
      score: currentAnalysis.modalities.landmark.score,
      isAnomalous: currentAnalysis.modalities.landmark.score >= 0.50,
      isSuspicious: currentAnalysis.modalities.landmark.score >= 0.35 && currentAnalysis.modalities.landmark.score < 0.50
    }
  ];

  const isDisagreement = fusion.final_class === 'SUSPICIOUS' || fusion.disagreement_score > 0.35;

  return (
    <div id="visual-explanation-card" className="bg-slate-900/95 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide flex items-center gap-2">
              Decision Explanation &amp; Audit Trail
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Module-by-module reasoning explaining why the final classification was made
            </p>
          </div>
        </div>

        <button
          onClick={copyExplanation}
          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors"
          title="Copy explanation to clipboard"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          <span>{copied ? 'Copied' : 'Copy Explanation'}</span>
        </button>
      </div>

      {/* 4 Module Explanation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
        {items.map((item, idx) => {
          const Icon = item.icon;
          let statusBadge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
          let borderStyle = 'border-slate-800/80 bg-slate-950/70';
          let StatusIcon = CheckCircle2;

          if (item.isAnomalous) {
            statusBadge = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
            borderStyle = 'border-rose-500/30 bg-rose-950/20';
            StatusIcon = AlertTriangle;
          } else if (item.isSuspicious) {
            statusBadge = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            borderStyle = 'border-amber-500/30 bg-amber-950/20';
            StatusIcon = HelpCircle;
          }

          return (
            <div key={idx} className={`p-3 rounded-lg border flex flex-col justify-between space-y-2 ${borderStyle}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Icon className="w-4 h-4 text-indigo-400" />
                  <span className="font-bold text-slate-200">{item.label}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${statusBadge}`}>
                  {(item.score * 100).toFixed(1)}% Anomaly
                </span>
              </div>
              <div className="flex items-start gap-2 text-slate-300 font-sans text-xs pt-1 border-t border-slate-800/60">
                <StatusIcon className={`w-4 h-4 shrink-0 mt-0.5 ${
                  item.isAnomalous ? 'text-rose-400' : item.isSuspicious ? 'text-amber-400' : 'text-emerald-400'
                }`} />
                <span className="leading-snug">"{item.text}"</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Final Fused Verdict Synthesis Card */}
      <div className={`p-3.5 rounded-xl border font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isDisagreement 
          ? 'bg-purple-950/30 border-purple-500/40 text-purple-200' 
          : 'bg-indigo-950/30 border-indigo-500/40 text-indigo-200'
      }`}>
        <div className="flex items-start sm:items-center gap-2.5">
          <div className={`p-2 rounded-lg border ${
            isDisagreement ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
          }`}>
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              FUSION DISAGREEMENT &amp; AGREEMENT SYNTHESIS
            </span>
            <span className="text-sm font-bold text-white font-sans">
              "{explanations.fusionVerdict}"
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto text-right">
          <div>
            <span className="text-[10px] text-slate-400 block">Agreement</span>
            <span className="text-sm font-bold text-emerald-400">
              {(fusion.agreement_score * 100).toFixed(1)}%
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Disagreement</span>
            <span className={`text-sm font-bold ${fusion.disagreement_score > 0.40 ? 'text-purple-400' : 'text-slate-300'}`}>
              {(fusion.disagreement_score * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
