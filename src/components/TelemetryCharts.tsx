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
      <div className="lg:col-span-5 bg-[#181b21] border border-[#2d333b] rounded-lg p-4 flex flex-col justify-between space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-[#242932]">
          <h4 className="text-xs font-semibold text-[#f0f2f5] tracking-wide">
            Modality Profile (Radar)
          </h4>
          <span className="text-[11px] font-mono text-amber-400">0–100 Anomaly Index</span>
        </div>

        <div className="w-full h-52">
          {modalities ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#242932" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  stroke="#8b949e" 
                  tick={{ fill: '#d0d7de', fontSize: 11, fontFamily: 'monospace' }} 
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 100]} 
                  stroke="#30363d" 
                  tick={{ fill: '#8b949e', fontSize: 9 }} 
                />
                <Radar
                  name="Anomaly Index"
                  dataKey="score"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.25}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#8b949e] font-mono text-xs">
              Awaiting frame telemetry...
            </div>
          )}
        </div>
      </div>

      {/* 2. Temporal Stability & Variance Stream (7 cols) */}
      <div className="lg:col-span-7 bg-[#181b21] border border-[#2d333b] rounded-lg p-4 flex flex-col justify-between space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-[#242932]">
          <h4 className="text-xs font-semibold text-[#f0f2f5] tracking-wide">
            Temporal Stability Timeline (Last {history.length} Frames)
          </h4>
          <span className="text-[11px] text-[#8b949e]">Score Dynamics</span>
        </div>

        <div className="w-full h-52">
          {history.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <XAxis 
                  dataKey="frame" 
                  stroke="#242932" 
                  tick={{ fill: '#8b949e', fontSize: 10, fontFamily: 'monospace' }} 
                />
                <YAxis 
                  domain={[0, 1]} 
                  stroke="#242932" 
                  tick={{ fill: '#8b949e', fontSize: 10, fontFamily: 'monospace' }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#111317', 
                    borderColor: '#30363d', 
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    color: '#f0f2f5'
                  }} 
                />
                <Legend 
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', paddingTop: '4px' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="fused" 
                  name="Fused Score" 
                  stroke="#f59e0b" 
                  strokeWidth={2.5} 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="texture" 
                  name="Texture" 
                  stroke="#f0f2f5" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="frequency" 
                  name="Frequency" 
                  stroke="#d29922" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="liveness" 
                  name="Liveness" 
                  stroke="#2ea043" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="landmark" 
                  name="Landmark" 
                  stroke="#8b949e" 
                  strokeWidth={1} 
                  strokeDasharray="3 3" 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#8b949e] font-mono text-xs">
              Start camera to record continuous telemetry stream.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
