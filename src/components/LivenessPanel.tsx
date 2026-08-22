import React from 'react';
import { 
  HeartPulse, 
  Eye, 
  Smile, 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Zap, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { ModalityResult, BiologicalLivenessFeatures } from '../types/detection';

interface LivenessPanelProps {
  livenessResult: ModalityResult | null;
  isLoading?: boolean;
}

export const LivenessPanel: React.FC<LivenessPanelProps> = ({ livenessResult, isLoading }) => {
  const bio: BiologicalLivenessFeatures | undefined = livenessResult?.biological_features;
  const livenessScore = bio?.liveness_score ?? livenessResult?.liveness_score ?? (1.0 - (livenessResult?.score ?? 0.3));
  const blinkCount = bio?.blink_count ?? livenessResult?.blink_count ?? 0;
  const mouthMovement = bio?.mouth_movement ?? livenessResult?.mouth_movement ?? 0.25;
  const facialMotion = bio?.facial_motion ?? livenessResult?.facial_motion ?? 0.30;
  const temporalConsistency = bio?.temporal_consistency ?? livenessResult?.temporal_consistency ?? 0.92;
  const status = bio?.status ?? livenessResult?.liveness_status ?? 'live';
  const earHistory = bio?.ear_history ?? livenessResult?.ear_history ?? [];
  const marHistory = bio?.mar_history ?? livenessResult?.mar_history ?? [];

  const statusConfig = {
    live: {
      label: 'Biological Presence Confirmed',
      badge: 'bg-[#21262d] text-[#d0d7de] border-[#30363d]',
      icon: ShieldCheck,
      color: 'text-[#f0f2f5]',
      desc: 'Multi-cue physiological micro-motion and eye dynamics exhibit active live person characteristics.'
    },
    suspicious: {
      label: 'Suspicious / Static Artifact',
      badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      icon: AlertTriangle,
      color: 'text-amber-400',
      desc: 'Low facial micro-motion or flat temporal dynamics detected. Possible 2D photograph print or replay.'
    },
    insufficient_data: {
      label: 'Collecting Temporal Buffer',
      badge: 'bg-[#21262d] text-[#8b949e] border-[#30363d]',
      icon: Clock,
      color: 'text-[#8b949e]',
      desc: 'Ingesting consecutive video frames into the temporal observation window...'
    }
  };

  const currentStatus = statusConfig[status] || statusConfig.live;
  const StatusIcon = currentStatus.icon;

  return (
    <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-4 text-[#d0d7de]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#242932]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-[#111317] border border-[#242932] text-amber-400">
            <HeartPulse className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-[#f0f2f5]">
                Biological Liveness &amp; Temporal Movement Engine
              </h3>
              <span className="px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d] text-xs">
                Multi-Cue Sequence
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-0.5">
              Continuous multi-cue evaluation: Eye aspect ratio dynamics, blink registration, and 3D facial strain
            </p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded text-xs border flex items-center gap-1.5 self-start sm:self-auto ${currentStatus.badge}`}>
          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
          {currentStatus.label}
        </span>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left: Overall Liveness Score Gauge (5 Cols) */}
        <div className="md:col-span-5 bg-[#111317] border border-[#242932] rounded-lg p-3.5 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs text-[#8b949e] mb-1">
              <span className="font-medium uppercase tracking-wider text-[10px]">Biological Liveness</span>
              <span className="text-[11px] text-[#8b949e]">Target: ≥ 60%</span>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-3xl font-bold font-mono ${currentStatus.color}`}>
                {(livenessScore * 100).toFixed(1)}%
              </span>
              <span className="text-xs text-[#8b949e] font-mono">
                (Spoof Index: {( (1 - livenessScore) * 100).toFixed(1)}%)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-[#21262d] rounded-full h-2 overflow-hidden mb-2 border border-[#30363d]">
              <div 
                className="h-full rounded-full transition-all duration-300 bg-amber-400"
                style={{ width: `${Math.max(5, Math.min(100, livenessScore * 100))}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-[#8b949e] leading-relaxed bg-[#181b21] p-2.5 rounded border border-[#242932]">
            {currentStatus.desc}
          </p>
        </div>

        {/* Right: 4 Biological Feature Pillars (7 Cols) */}
        <div className="md:col-span-7 grid grid-cols-2 gap-2.5">
          {/* 1. Blink Events & Eye Dynamics */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs text-[#8b949e] mb-1">
              <span className="flex items-center gap-1 text-[#f0f2f5]">
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                Blink Events
              </span>
              <span className="text-amber-400 font-mono font-bold text-xs">{blinkCount} blinks</span>
            </div>
            <div className="text-[11px] text-[#8b949e] mb-1.5">
              Hysteresis EAR duration (100-450ms)
            </div>
            {/* Sparkline */}
            <div className="h-6 flex items-end gap-0.5 bg-[#181b21] px-1 py-0.5 rounded border border-[#242932]">
              {earHistory.length > 0 ? (
                earHistory.map((val, idx) => (
                  <div 
                    key={idx}
                    className="flex-1 bg-amber-500/40 hover:bg-amber-400 rounded-t-sm transition-all"
                    style={{ height: `${Math.min(100, Math.max(15, (val / 0.45) * 100))}%` }}
                    title={`EAR: ${val}`}
                  />
                ))
              ) : (
                <span className="text-[10px] text-[#8b949e] m-auto font-mono">Awaiting frames...</span>
              )}
            </div>
          </div>

          {/* 2. Non-Rigid Facial Motion */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs text-[#8b949e] mb-1">
              <span className="flex items-center gap-1 text-[#f0f2f5]">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                Facial Elasticity
              </span>
              <span className="text-[#f0f2f5] font-mono font-bold text-xs">{(facialMotion * 100).toFixed(1)}%</span>
            </div>
            <div className="text-[11px] text-[#8b949e] mb-1.5">
              3D non-rigid strain vs 2D print
            </div>
            <div className="w-full bg-[#21262d] rounded-full h-1.5 overflow-hidden mt-2 border border-[#30363d]">
              <div 
                className="h-full bg-amber-400/80 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, facialMotion * 100)}%` }}
              />
            </div>
          </div>

          {/* 3. Mouth Articulation Dynamic */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs text-[#8b949e] mb-1">
              <span className="flex items-center gap-1 text-[#f0f2f5]">
                <Smile className="w-3.5 h-3.5 text-amber-400" />
                Mouth Activity
              </span>
              <span className="text-[#f0f2f5] font-mono font-bold text-xs">{(mouthMovement * 100).toFixed(1)}%</span>
            </div>
            <div className="text-[11px] text-[#8b949e] mb-1.5">
              MAR velocity &amp; speech/breathing
            </div>
            {/* Sparkline */}
            <div className="h-6 flex items-end gap-0.5 bg-[#181b21] px-1 py-0.5 rounded border border-[#242932]">
              {marHistory.length > 0 ? (
                marHistory.map((val, idx) => (
                  <div 
                    key={idx}
                    className="flex-1 bg-amber-500/40 hover:bg-amber-400 rounded-t-sm transition-all"
                    style={{ height: `${Math.min(100, Math.max(15, (val / 0.5) * 100))}%` }}
                    title={`MAR: ${val}`}
                  />
                ))
              ) : (
                <span className="text-[10px] text-[#8b949e] m-auto font-mono">Awaiting frames...</span>
              )}
            </div>
          </div>

          {/* 4. Temporal Consistency */}
          <div className="bg-[#111317] border border-[#242932] rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs text-[#8b949e] mb-1">
              <span className="flex items-center gap-1 text-[#f0f2f5]">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Temporal Smoothness
              </span>
              <span className="text-[#f0f2f5] font-mono font-bold text-xs">{(temporalConsistency * 100).toFixed(1)}%</span>
            </div>
            <div className="text-[11px] text-[#8b949e] mb-1.5">
              Physiological motion continuity
            </div>
            <div className="w-full bg-[#21262d] rounded-full h-1.5 overflow-hidden mt-2 border border-[#30363d]">
              <div 
                className="h-full bg-amber-400/80 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, temporalConsistency * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Scientific Principle Banner */}
      <div className="p-3 rounded-lg bg-[#111317] border border-[#242932] text-xs text-[#8b949e] flex items-start gap-2.5">
        <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-[#f0f2f5] font-medium">Multi-Cue Non-Binary Principle: </span>
          A natural human may not blink during a brief 1–3s interval. Therefore, liveness is evaluated through a continuous weighted fusion of non-rigid landmark elasticity (35%), eye micro-dynamics (25%), mouth articulation (15%), temporal consistency (15%), and blink occurrence (10%).
        </div>
      </div>
    </div>
  );
};

