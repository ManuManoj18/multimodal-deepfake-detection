import React from 'react';
import { 
  ShieldAlert, 
  Cpu, 
  Settings2, 
  BookOpen, 
  Activity, 
  Layers
} from 'lucide-react';
import { SystemConfig } from '../types/detection';

interface HeaderProps {
  systemHealth: { online: boolean; engine: string; details: any };
  fps: number;
  config: SystemConfig;
  onOpenSettings: () => void;
  onOpenAcademicModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  systemHealth,
  fps,
  config,
  onOpenSettings,
  onOpenAcademicModal
}) => {
  return (
    <header className="w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100 sticky top-0 z-30 px-4 lg:px-8 py-3.5 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        {/* Project Branding & Academic Label */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-900 border border-indigo-500/30 text-indigo-400 shadow-inner flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-white flex items-center gap-2 font-mono">
                MULTIMODAL FUSION NETWORK (HYBRID AI)
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
                SDG No. 9
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Real-Time Spoofing &amp; Deepfake Detection • Disagreement-Aware Fusion Across 4 Modalities
            </p>
          </div>
        </div>

        {/* Real-time Status Telemetry & Controls */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 self-stretch md:self-auto justify-between md:justify-end">
          {/* Academic Formulation Documentation Button */}
          <button
            id="academic-info-btn"
            onClick={onOpenAcademicModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-md active:scale-95 cursor-pointer font-mono"
            title="View Full Academic Research Dossier, Literature Survey, and Architecture Flowcharts"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Research Dossier</span>
          </button>

          {/* Engine Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Engine:</span>
            <span className="text-slate-200 font-semibold">
              {config.backendMode === 'python_fastapi' ? 'Python (Flask/CV)' : 'Express/SQLite'}
            </span>
          </div>

          {/* System Health Pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono">
            <span className="relative flex h-2 w-2">
              {systemHealth.online && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${systemHealth.online ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            </span>
            <span className="text-slate-400">Status:</span>
            <span className={systemHealth.online ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
              {systemHealth.online ? 'ONLINE' : 'DISCONNECTED'}
            </span>
          </div>

          {/* Live FPS Counter */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono">
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Proc:</span>
            <span className="text-amber-400 font-bold">{fps.toFixed(0)} FPS</span>
          </div>

          {/* System Settings Button */}
          <button
            id="system-settings-btn"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-all border border-slate-700 hover:border-slate-600 active:scale-95 cursor-pointer"
            title="Configure Fusion Weights & Conflict Thresholds"
          >
            <Settings2 className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
};
