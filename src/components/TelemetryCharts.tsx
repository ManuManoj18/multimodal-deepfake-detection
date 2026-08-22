import React from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import { ModalityResult } from '../types/detection';

interface HistoryPoint {
  frame: number;
  texture: number;
  frequency: number;
  liveness: number;
  landmark: number;
  fused: number;
  variance: number;
}

interface TelemetryChartsProps {
  modalities: {
    texture: ModalityResult;
    frequency: ModalityResult;
    liveness: ModalityResult;
    landmark: ModalityResult;
  } | null;
  history: HistoryPoint[];
}

export const TelemetryCharts: React.FC<TelemetryChartsProps> = ({
  modalities,
  history
}) => {
  // Radar data preparation
  const radarData = modalities
    ? [
        { subject: 'Texture', score: Math.round(modalities.texture.score * 100), fullMark: 100 },
        { subject: 'Frequency', score: Math.round(modalities.frequency.score * 100), fullMark: 100 },
        { subject: 'Liveness (PAD)', score: Math.round(modalities.liveness.score * 100), fullMark: 100 },
        { subject: 'Landmarks', score: Math.round(modalities.landmark.score * 100), fullMark: 100 },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 1. Radar Modality Distribution (5 cols) */}
      <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between">
        <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-800">
          <h4 className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider">
            Modality Profile (Radar)
          </h4>
          <span className="text-[10px] font-mono text-indigo-400">0–100 Anomaly Index</span>
        </div>

        <div className="w-full h-52">
          {modalities ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  stroke="#94a3b8" 
                  tick={{ fill: '#cbd5e1', fontSize: 11, fontFamily: 'monospace' }} 
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 100]} 
                  stroke="#475569" 
                  tick={{ fill: '#64748b', fontSize: 9 }} 
                />
                <Radar
                  name="Anomaly Index"
                  dataKey="score"
                  stroke="#818cf8"
                  fill="#6366f1"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
              Awaiting frame telemetry...
            </div>
          )}
        </div>
      </div>

      {/* 2. Temporal Stability & Variance Stream (7 cols) */}
      <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between">
        <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-800">
          <h4 className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider">
            Temporal Stability Timeline (Last {history.length} Frames)
          </h4>
          <span className="text-[10px] font-mono text-slate-400">Score Dynamics</span>
        </div>

        <div className="w-full h-52">
          {history.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <XAxis 
                  dataKey="frame" 
                  stroke="#475569" 
                  tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} 
                />
                <YAxis 
                  domain={[0, 1]} 
                  stroke="#475569" 
                  tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#334155', 
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }} 
                />
                <Legend 
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', paddingTop: '4px' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="fused" 
                  name="Fused Score" 
                  stroke="#f43f5e" 
                  strokeWidth={2.5} 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="texture" 
                  name="Texture" 
                  stroke="#38bdf8" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="frequency" 
                  name="Frequency" 
                  stroke="#a78bfa" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="liveness" 
                  name="Liveness" 
                  stroke="#34d399" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="landmark" 
                  name="Landmark" 
                  stroke="#fbbf24" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
              Start camera to record continuous telemetry stream.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
