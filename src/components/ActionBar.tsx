import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Camera, 
  Download, 
  Activity, 
  ShieldCheck, 
  Lock, 
  Check, 
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { SystemConfig } from '../types/detection';

interface ActionBarProps {
  isAnalyzing: boolean;
  isStreaming: boolean;
  fps: number;
  config: SystemConfig;
  onStartAnalysis: () => void;
  onStopAnalysis: () => void;
  onReset: () => void;
  onCaptureEvidence: () => void;
  onExportReport: () => void;
  onExportMarkdown: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  isAnalyzing,
  isStreaming,
  fps,
  config,
  onStartAnalysis,
  onStopAnalysis,
  onReset,
  onCaptureEvidence,
  onExportReport,
  onExportMarkdown
}) => {
  return (
    <div id="master-action-bar" className="bg-slate-900/95 border border-slate-800 rounded-xl p-3.5 sm:p-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
      {/* Left: Primary Analysis & Stream Control Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Start Analysis Button */}
        <button
          onClick={onStartAnalysis}
          disabled={isAnalyzing}
          className={`px-4 py-2 rounded-lg font-mono text-xs font-bold flex items-center gap-2 transition-all shadow-md ${
            isAnalyzing
              ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 cursor-default ring-2 ring-emerald-500/20'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95'
          }`}
          title="Start continuous pipeline analysis on live sensor or virtual stream"
        >
          <Play className={`w-4 h-4 ${isAnalyzing ? 'fill-emerald-400' : ''}`} />
          <span>{isAnalyzing ? 'Analysis Running' : 'Start Analysis'}</span>
          {isAnalyzing && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>

        {/* Stop Analysis Button */}
        <button
          onClick={onStopAnalysis}
          disabled={!isAnalyzing}
          className={`px-4 py-2 rounded-lg font-mono text-xs font-bold flex items-center gap-2 transition-all ${
            !isAnalyzing
              ? 'bg-slate-950 text-slate-500 border border-slate-800 cursor-not-allowed'
              : 'bg-amber-600 hover:bg-amber-500 text-white active:scale-95 shadow-md'
          }`}
          title="Pause real-time continuous analysis"
        >
          <Pause className="w-4 h-4" />
          <span>Stop Analysis</span>
        </button>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg font-mono text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors active:scale-95"
          title="Reset telemetry counters, rolling buffers, and analysis state"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        <div className="h-6 w-px bg-slate-800 hidden sm:block mx-1" />

        {/* Capture Evidence Button */}
        <button
          onClick={onCaptureEvidence}
          className="px-3.5 py-2 bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-300 hover:text-white rounded-lg font-mono text-xs font-bold flex items-center gap-2 border border-indigo-500/40 transition-all shadow-sm active:scale-95"
          title="Snapshot current frame & freeze multimodal evidence for forensic inspection"
        >
          <Camera className="w-4 h-4 text-indigo-400" />
          <span>Capture Evidence</span>
        </button>

        {/* Export Analysis Report Dropdown / Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={onExportReport}
            className="px-3.5 py-2 bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 hover:text-white rounded-lg font-mono text-xs font-bold flex items-center gap-2 border border-cyan-500/40 transition-all shadow-sm active:scale-95"
            title="Export complete analysis report as JSON bundle"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export Report (JSON)</span>
          </button>

          <button
            onClick={onExportMarkdown}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
            title="Export Academic Markdown Report (.md)"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-300" />
          </button>
        </div>
      </div>

      {/* Right: Live Telemetry Status & Privacy Compliance Indicators */}
      <div className="flex items-center gap-3 font-mono text-xs text-slate-400">
        {/* Processing FPS */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-400">FPS:</span>
          <span className="text-white font-bold">{fps}</span>
        </div>

        {/* Privacy Guard Indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[11px]">
          <Lock className="w-3 h-3 text-indigo-400" />
          <span className="text-slate-400">Privacy:</span>
          <span className="text-emerald-400 font-semibold">Ephemeral In-Memory</span>
        </div>
      </div>
    </div>
  );
};
