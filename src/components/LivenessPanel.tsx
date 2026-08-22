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
      label: 'BIOLOGICAL PRESENCE CONFIRMED',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: ShieldCheck,
      color: 'text-emerald-400',
      bar: 'bg-emerald-500',
      desc: 'Multi-cue physiological micro-motion and eye dynamics exhibit active live person characteristics.'
    },
    suspicious: {
      label: 'SUSPICIOUS / STATIC ARTIFACT',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: AlertTriangle,
      color: 'text-amber-400',
      bar: 'bg-amber-500',
      desc: 'Low facial micro-motion or flat temporal dynamics detected. Possible 2D photograph print or replay.'
    },
    insufficient_data: {
      label: 'COLLECTING TEMPORAL BUFFER',
      badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      icon: Clock,
      color: 'text-purple-400',
      bar: 'bg-purple-500',
      desc: 'Ingesting consecutive video frames into the temporal observation window...'
    }
  };

  const currentStatus = statusConfig[status] || statusConfig.live;
  const StatusIcon = currentStatus.icon;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4.5 sm:p-5 shadow-xl font-mono text-slate-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400">
            <HeartPulse className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100 tracking-tight">
                Biological Liveness &amp; Temporal Movement Engine
              </h3>
              <span className="px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 text-[10px]">
                Multi-Cue Sequence
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Continuous multi-cue evaluation: Eye aspect ratio dynamics, blink registration, and 3D facial strain.
            </p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded text-[11px] font-bold border flex items-center gap-1.5 self-start sm:self-auto ${currentStatus.badge}`}>
          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
          {currentStatus.label}
        </span>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
        {/* Left: Overall Liveness Score Gauge (5 Cols) */}
        <div className="md:col-span-5 bg-slate-950/80 border border-slate-800/90 rounded-lg p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Biological Liveness</span>
              <span className="text-[10px] text-slate-500">Target: &ge; 60%</span>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-3xl font-black ${currentStatus.color}`}>
                {(livenessScore * 100).toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500">
                (Spoof Index: {( (1 - livenessScore) * 100).toFixed(1)}%)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden mb-2">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${currentStatus.bar}`}
                style={{ width: `${Math.max(5, Math.min(100, livenessScore * 100))}%` }}
              />
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/60 p-2 rounded border border-slate-800/60">
            {currentStatus.desc}
          </p>
        </div>

        {/* Right: 4 Biological Feature Pillars (7 Cols) */}
        <div className="md:col-span-7 grid grid-cols-2 gap-2.5">
          {/* 1. Blink Events & Eye Dynamics */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                Blink Events
              </span>
              <span className="text-cyan-400 font-bold text-xs">{blinkCount} blinks</span>
            </div>
            <div className="text-[10px] text-slate-500 mb-1.5">
              Hysteresis EAR duration (100-450ms)
            </div>
            {/* Sparkline */}
            <div className="h-6 flex items-end gap-0.5 bg-slate-900/60 px-1 py-0.5 rounded border border-slate-800/50">
              {earHistory.length > 0 ? (
                earHistory.map((val, idx) => (
                  <div 
                    key={idx}
                    className="flex-1 bg-cyan-500/70 hover:bg-cyan-400 rounded-t-sm transition-all"
                    style={{ height: `${Math.min(100, Math.max(15, (val / 0.45) * 100))}%` }}
                    title={`EAR: ${val}`}
                  />
                ))
              ) : (
                <span className="text-[9px] text-slate-600 m-auto">Awaiting frames...</span>
              )}
            </div>
          </div>

          {/* 2. Non-Rigid Facial Motion */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-indigo-400" />
                Facial Elasticity
              </span>
              <span className="text-indigo-400 font-bold text-xs">{(facialMotion * 100).toFixed(1)}%</span>
            </div>
            <div className="text-[10px] text-slate-500 mb-1.5">
              3D non-rigid strain vs 2D print
            </div>
            <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden mt-2">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, facialMotion * 100)}%` }}
              />
            </div>
          </div>

          {/* 3. Mouth Articulation Dynamic */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <Smile className="w-3.5 h-3.5 text-emerald-400" />
                Mouth Activity
              </span>
              <span className="text-emerald-400 font-bold text-xs">{(mouthMovement * 100).toFixed(1)}%</span>
            </div>
            <div className="text-[10px] text-slate-500 mb-1.5">
              MAR velocity &amp; speech/breathing
            </div>
            {/* Sparkline */}
            <div className="h-6 flex items-end gap-0.5 bg-slate-900/60 px-1 py-0.5 rounded border border-slate-800/50">
              {marHistory.length > 0 ? (
                marHistory.map((val, idx) => (
                  <div 
                    key={idx}
                    className="flex-1 bg-emerald-500/70 hover:bg-emerald-400 rounded-t-sm transition-all"
                    style={{ height: `${Math.min(100, Math.max(15, (val / 0.5) * 100))}%` }}
                    title={`MAR: ${val}`}
                  />
                ))
              ) : (
                <span className="text-[9px] text-slate-600 m-auto">Awaiting frames...</span>
              )}
            </div>
          </div>

          {/* 4. Temporal Consistency */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Temporal Smoothness
              </span>
              <span className="text-amber-400 font-bold text-xs">{(temporalConsistency * 100).toFixed(1)}%</span>
            </div>
            <div className="text-[10px] text-slate-500 mb-1.5">
              Physiological motion continuity
            </div>
            <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden mt-2">
              <div 
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, temporalConsistency * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Scientific Principle Banner */}
      <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-2">
        <HelpCircle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-slate-300 font-semibold">Multi-Cue Non-Binary Principle: </span>
          A natural human may not blink during a brief 1–3s interval. Therefore, liveness is evaluated through a continuous weighted fusion of non-rigid landmark elasticity (35%), eye micro-dynamics (25%), mouth articulation (15%), temporal consistency (15%), and blink occurrence (10%).
        </div>
      </div>
    </div>
  );
};
