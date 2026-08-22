import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Camera, 
  Download, 
  Activity, 
  FileText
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
  fps,
  onStartAnalysis,
  onStopAnalysis,
  onReset,
  onCaptureEvidence,
  onExportReport,
  onExportMarkdown
}) => {
  return (
    <div id="master-action-bar" className="bg-[#181b21] border border-[#2d333b] rounded-lg p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Stream & Scan Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Toggle Analysis (Start/Stop) */}
        {isAnalyzing ? (
          <button
            onClick={onStopAnalysis}
            className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-[#21262d] hover:bg-[#2c333e] text-amber-400 border border-[#373e48] transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Pause real-time continuous scan"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause Scan</span>
          </button>
        ) : (
          <button
            onClick={onStartAnalysis}
            className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-amber-500 hover:bg-amber-400 text-[#111317] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Start continuous scanning on video stream"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Resume Scan</span>
          </button>
        )}

        {/* Reset State */}
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] transition-colors flex items-center gap-1.5 cursor-pointer"
          title="Reset rolling buffers and history"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#8b949e]" />
          <span>Reset</span>
        </button>

        <div className="h-4 w-px bg-[#2d333b] hidden sm:block mx-1" />

        {/* Capture Snapshot */}
        <button
          onClick={onCaptureEvidence}
          className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] transition-colors flex items-center gap-1.5 cursor-pointer"
          title="Capture snapshot frame and inspect modal evidence"
        >
          <Camera className="w-3.5 h-3.5 text-amber-400" />
          <span>Capture Frame</span>
        </button>

        {/* Export Reports */}
        <div className="flex items-center gap-1">
          <button
            onClick={onExportReport}
            className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Export forensic JSON report"
          >
            <Download className="w-3.5 h-3.5 text-[#8b949e]" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={onExportMarkdown}
            className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] transition-colors flex items-center gap-1 cursor-pointer"
            title="Export Markdown summary"
          >
            <FileText className="w-3.5 h-3.5 text-[#8b949e]" />
          </button>
        </div>
      </div>

      {/* Right: Live Diagnostics */}
      <div className="flex items-center gap-3 text-xs text-[#8b949e]">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#111317] border border-[#242932]">
          <Activity className="w-3.5 h-3.5 text-amber-400" />
          <span>Sensor:</span>
          <span className="text-[#f0f2f5] font-mono font-medium">{fps.toFixed(0)} FPS</span>
        </div>

        <span className="hidden md:inline text-[11px] text-[#8b949e]">
          Buffer: In-memory (Zero external telemetry transmission)
        </span>
      </div>
    </div>
  );
};

