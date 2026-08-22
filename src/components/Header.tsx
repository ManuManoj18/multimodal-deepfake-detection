import React from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Activity,
  Layers,
  Clock,
  Network,
  Sliders,
  FileCode
} from 'lucide-react';
import { SystemConfig } from '../types/detection';

export type ActiveTabKey = 'live' | 'modalities' | 'history' | 'architecture' | 'streamlit' | 'settings';

interface HeaderProps {
  activeTab?: ActiveTabKey;
  onSelectTab?: (tab: ActiveTabKey) => void;
  onOpenSettings?: () => void;
  onOpenAcademicModal?: () => void;
  systemHealth: { online: boolean; engine: string; details: any };
  fps: number;
  config: SystemConfig;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab = 'live',
  onSelectTab,
  onOpenSettings,
  onOpenAcademicModal,
  systemHealth,
  fps,
  config
}) => {
  const tabs: { key: ActiveTabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'live', label: 'Live Analysis', icon: Activity },
    { key: 'modalities', label: 'Modalities', icon: Layers },
    { key: 'history', label: 'History', icon: Clock },
    { key: 'architecture', label: 'Architecture', icon: Network },
    { key: 'streamlit', label: 'Streamlit Studio', icon: FileCode },
    { key: 'settings', label: 'Settings', icon: Sliders },
  ];

  const handleTabClick = (tabKey: ActiveTabKey) => {
    if (tabKey === 'settings') {
      if (onOpenSettings) {
        onOpenSettings();
      }
      if (onSelectTab) {
        onSelectTab(tabKey);
      }
    } else {
      if (onSelectTab) {
        onSelectTab(tabKey);
      }
    }
  };

  return (
    <header className="w-full bg-[#14171d] border-b border-[#242932] text-[#f0f2f5] sticky top-0 z-30 px-4 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        {/* Brand & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#1c212a] border border-[#2d3542] text-amber-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-[#f0f2f5]">
                Multimodal Fusion Network
              </span>
              <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#1c212a] text-[#8b949e] border border-[#2d3542]">
                v2.4
              </span>
            </div>
            <p className="text-xs text-[#8b949e]">
              Disagreement-aware deepfake &amp; biometric spoof detection
            </p>
          </div>
        </div>

        {/* Center Tab Navigation */}
        <nav className="flex items-center gap-1 bg-[#0f1115] p-1 rounded-lg border border-[#242932] self-stretch md:self-auto overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleTabClick(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#21262d] text-amber-400 border border-[#30363d] shadow-sm'
                    : 'text-[#8b949e] hover:text-[#f0f2f5] hover:bg-[#181b21]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-[#8b949e]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Status (Max 2 indicators) */}
        <div className="hidden sm:flex items-center gap-2 text-xs">
          {/* Status Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#181b21] border border-[#242932] text-[#8b949e]">
            <span className={`w-1.5 h-1.5 rounded-full ${systemHealth.online ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <span className="text-[#8b949e]">Engine:</span>
            <span className="text-[#d0d7de] font-medium">
              {config.backendMode === 'python_fastapi' ? 'Python CV' : 'Full-Stack'}
            </span>
          </div>

          {/* FPS Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#181b21] border border-[#242932] text-[#8b949e]">
            <span>Rate:</span>
            <span className="text-amber-400 font-mono font-medium">{fps.toFixed(0)} fps</span>
          </div>
        </div>
      </div>
    </header>
  );
};

