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
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-4 text-center text-[#8b949e] font-mono text-xs">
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
    <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-4.5 space-y-4 text-[#f0f2f5]">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#242932]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-[#111317] border border-[#242932] text-amber-400">
            <Scale className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-[#f0f2f5] tracking-wide">
            Disagreement-Aware Fusion Telemetry
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#8b949e]">Consensus State:</span>
          {metrics.isDisagreementTriggered ? (
            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-medium flex items-center gap-1">
              <AlertOctagon className="w-3.5 h-3.5 text-amber-400" />
              Disagreement Triggered (σ² &gt; θ)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Concordant Consensus
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Pairwise Disagreement Heatmap (7 cols) */}
        <div className="lg:col-span-7 bg-[#111317] border border-[#242932] rounded-lg p-3">
          <div className="flex items-center justify-between mb-2 text-xs text-[#d0d7de]">
            <span className="flex items-center gap-1.5 font-medium">
              <GitCompare className="w-3.5 h-3.5 text-amber-400" />
              Pairwise Disagreement Matrix |Δ_ij|
            </span>
            <span className="text-[11px] text-[#8b949e]">Threshold: Δ &gt; 0.45</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-mono border-collapse">
              <thead>
                <tr>
                  <th className="p-1.5 text-left text-[#8b949e] font-medium">Modality</th>
                  {modalities.map(m => (
                    <th key={m.id} className="p-1.5 text-[#d0d7de] font-semibold">{m.short}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modalities.map(rowMod => (
                  <tr key={rowMod.id} className="border-t border-[#242932]">
                    <td className="p-1.5 text-left text-[#f0f2f5] font-semibold flex items-center gap-1.5 font-sans">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                      {rowMod.name}
                    </td>
                    {modalities.map(colMod => {
                      const diff = getDiff(rowMod.id, colMod.id);
                      const conflict = isConflict(rowMod.id, colMod.id);
                      const isSelf = rowMod.id === colMod.id;

                      let cellBg = 'bg-[#181b21] text-[#8b949e]';
                      if (!isSelf) {
                        if (conflict) cellBg = 'bg-rose-500/15 text-rose-300 border border-rose-500/40 font-bold';
                        else if (diff > 0.25) cellBg = 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
                        else cellBg = 'bg-[#181b21] text-[#d0d7de] border border-[#2d333b]';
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
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-3">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-[#d0d7de] font-medium">Inter-Modality Variance (σ²)</span>
              <span className={`font-mono font-semibold ${metrics.isDisagreementTriggered ? 'text-amber-400' : 'text-[#f0f2f5]'}`}>
                {metrics.interModalityVariance.toFixed(5)}
              </span>
            </div>
            
            {/* Meter Bar with Threshold Marker */}
            <div className="relative w-full bg-[#21262d] rounded-full h-2 overflow-hidden mb-1">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  metrics.isDisagreementTriggered ? 'bg-amber-500' : 'bg-amber-400/70'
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
            
            <div className="flex justify-between items-center text-[10px] font-mono text-[#8b949e]">
              <span>0.00</span>
              <span className="text-amber-400 font-medium">Threshold θ: {conflictThreshold}</span>
              <span>{(conflictThreshold * 2).toFixed(3)}</span>
            </div>
          </div>

          {/* Mathematical Formulation Rationale */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-3 text-[11px]">
            <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-1">
              <Sliders className="w-3.5 h-3.5" />
              Dynamic Confidence Calibration
            </div>
            <p className="text-[#8b949e] font-mono text-[10px] leading-relaxed">
              C_calibrated = C_raw × (1 - λ·σ)
            </p>
            <div className="mt-1.5 pt-1.5 border-t border-[#242932] flex justify-between text-[11px] text-[#8b949e]">
              <span>Disagreement Level: <strong className="text-[#f0f2f5]">{metrics.disagreementLevel}</strong></span>
              <span>Penalty: <strong className="text-amber-400 font-mono">{Math.round((1 - metrics.penaltyFactor) * 100)}%</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
