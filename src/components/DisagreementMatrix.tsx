import React from 'react';
import { 
  GitCompare, 
  AlertOctagon, 
  CheckCircle2, 
  HelpCircle,
  Sliders,
  Scale
} from 'lucide-react';
import { DisagreementMetrics, FusionWeights } from '../types/detection';

interface DisagreementMatrixProps {
  metrics: DisagreementMetrics | null;
  weights: FusionWeights;
  conflictThreshold: number;
}

export const DisagreementMatrix: React.FC<DisagreementMatrixProps> = ({
  metrics,
  weights,
  conflictThreshold
}) => {
  if (!metrics) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center text-slate-500 font-mono text-xs">
        No disagreement telemetry calculated yet.
      </div>
    );
  }

  const modalities: { id: 'texture' | 'frequency' | 'liveness' | 'landmark'; name: string; short: string }[] = [
    { id: 'texture', name: 'Texture', short: 'TEX' },
    { id: 'frequency', name: 'Frequency', short: 'FRQ' },
    { id: 'liveness', name: 'Liveness', short: 'LIV' },
    { id: 'landmark', name: 'Landmark', short: 'LND' }
  ];

  // Helper to find pairwise difference
  const getDiff = (modA: string, modB: string) => {
    if (modA === modB) return 0;
    const match = metrics.pairwiseMatrix.find(
      p => (p.modalityA === modA && p.modalityB === modB) || (p.modalityA === modB && p.modalityB === modA)
    );
    return match ? match.difference : 0;
  };

  const isConflict = (modA: string, modB: string) => {
    if (modA === modB) return false;
    const match = metrics.pairwiseMatrix.find(
      p => (p.modalityA === modA && p.modalityB === modB) || (p.modalityA === modB && p.modalityB === modA)
    );
    return match ? match.isConflict : false;
  };

  const variancePercent = Math.min(100, (metrics.interModalityVariance / (conflictThreshold * 2)) * 100);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4.5 shadow-lg">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-bold text-slate-100 font-mono tracking-tight">
            DISAGREEMENT-AWARE FUSION TELEMETRY
          </h3>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400">Conflict State:</span>
          {metrics.isDisagreementTriggered ? (
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold flex items-center gap-1">
              <AlertOctagon className="w-3 h-3 text-purple-400" />
              DISAGREEMENT TRIGGERED (σ² &gt; θ)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              CONCORDANT CONSENSUS
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Pairwise Disagreement Heatmap (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800/80 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2 text-xs font-mono text-slate-300">
            <span className="flex items-center gap-1.5">
              <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
              Pairwise Disagreement Matrix |Δ_ij|
            </span>
            <span className="text-[10px] text-slate-500">Threshold: Δ &gt; 0.45</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-mono border-collapse">
              <thead>
                <tr>
                  <th className="p-1.5 text-left text-slate-500 font-medium">Modality</th>
                  {modalities.map(m => (
                    <th key={m.id} className="p-1.5 text-slate-400 font-semibold">{m.short}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modalities.map(rowMod => (
                  <tr key={rowMod.id} className="border-t border-slate-800/50">
                    <td className="p-1.5 text-left text-slate-300 font-semibold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                      {rowMod.name}
                    </td>
                    {modalities.map(colMod => {
                      const diff = getDiff(rowMod.id, colMod.id);
                      const conflict = isConflict(rowMod.id, colMod.id);
                      const isSelf = rowMod.id === colMod.id;

                      let cellBg = 'bg-slate-900/30 text-slate-500';
                      if (!isSelf) {
                        if (conflict) cellBg = 'bg-purple-950/70 text-purple-300 border border-purple-500/40 font-bold';
                        else if (diff > 0.25) cellBg = 'bg-amber-950/30 text-amber-300';
                        else cellBg = 'bg-emerald-950/20 text-emerald-300';
                      }

                      return (
                        <td key={colMod.id} className="p-1">
                          <div className={`py-1 px-1.5 rounded text-[11px] ${cellBg}`}>
                            {isSelf ? '—' : diff.toFixed(3)}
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

        {/* Right: Variance Meter & Confidence Penalty Math (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-2.5">
          {/* Statistical Variance Gauge */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3">
            <div className="flex justify-between items-center text-xs font-mono mb-1.5">
              <span className="text-slate-300">Inter-Modality Variance (σ²)</span>
              <span className={`font-bold ${metrics.isDisagreementTriggered ? 'text-purple-400' : 'text-slate-200'}`}>
                {metrics.interModalityVariance.toFixed(5)}
              </span>
            </div>
            
            {/* Meter Bar with Threshold Marker */}
            <div className="relative w-full bg-slate-800 rounded-full h-2.5 overflow-hidden mb-1">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  metrics.isDisagreementTriggered ? 'bg-purple-500' : 'bg-indigo-500'
                }`}
                style={{ width: `${variancePercent}%` }}
              />
              {/* Conflict Threshold Marker line */}
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-rose-400 z-10" 
                style={{ left: '50%' }}
                title={`Conflict Threshold θ = ${conflictThreshold}`}
              />
            </div>
            
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
              <span>0.00</span>
              <span className="text-rose-400 font-semibold">Threshold θ: {conflictThreshold}</span>
              <span>{(conflictThreshold * 2).toFixed(3)}</span>
            </div>
          </div>

          {/* Mathematical Formulation Rationale */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3 text-[11px] font-mono">
            <div className="flex items-center gap-1.5 text-indigo-300 font-semibold mb-1">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              Dynamic Confidence Calibration
            </div>
            <p className="text-slate-400 text-[10px] leading-relaxed">
              C_calibrated = C_raw × (1 - λ·σ)
            </p>
            <div className="mt-1.5 pt-1.5 border-t border-slate-800 flex justify-between text-[10px] text-slate-400">
              <span>Disagreement Level: <strong className="text-slate-200">{metrics.disagreementLevel}</strong></span>
              <span>Penalty: <strong className="text-amber-400">{Math.round((1 - metrics.penaltyFactor) * 100)}%</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
