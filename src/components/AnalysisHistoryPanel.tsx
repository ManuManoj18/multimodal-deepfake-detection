import React, { useState } from 'react';
import { 
  History, 
  Download, 
  Trash2, 
  Eye, 
  Lock, 
  ChevronDown, 
  ChevronUp, 
  FileCode2, 
  FileText, 
  Filter 
} from 'lucide-react';
import { AnalysisHistoryEntry, ProposedFinalClass, SystemConfig } from '../types/detection';

interface AnalysisHistoryPanelProps {
  history: AnalysisHistoryEntry[];
  config: SystemConfig;
  onClearHistory: () => void;
  onInspectEntry: (entry: AnalysisHistoryEntry) => void;
  onTogglePrivacyOptIn: () => void;
  onExportReport: () => void;
}

export const AnalysisHistoryPanel: React.FC<AnalysisHistoryPanelProps> = ({
  history,
  config,
  onClearHistory,
  onInspectEntry,
  onTogglePrivacyOptIn,
  onExportReport
}) => {
  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Take the last 20 entries
  const last20Entries = history.slice(-20).reverse();

  const filteredEntries = filterClass === 'ALL'
    ? last20Entries
    : last20Entries.filter(e => e.finalClass === filterClass);

  const getBadgeStyle = (cls: ProposedFinalClass) => {
    switch (cls) {
      case 'LIVE / AUTHENTIC':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'DEEPFAKE / MANIPULATED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'PRESENTATION_ATTACK / SPOOF':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'SUSPICIOUS':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-[#21262d] text-[#8b949e] border-[#30363d]';
    }
  };

  const downloadSingleEntryJson = (entry: AnalysisHistoryEntry) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(entry, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `analysis_frame_${entry.frameIndex}_${entry.timestamp}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="analysis-history-panel" className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-4">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#242932]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-[#111317] border border-[#242932] text-amber-400">
            <History className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-[#f0f2f5]">
                Analysis Session History
              </h3>
              <span className="px-2 py-0.5 text-xs rounded bg-[#21262d] text-[#8b949e] border border-[#30363d] font-mono">
                {Math.min(20, history.length)} Records
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-0.5">
              Live audit stream tracking multimodal sensor scores, agreement metrics, and decision explanations
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Privacy Opt-in Toggle */}
          <button
            onClick={onTogglePrivacyOptIn}
            className={`px-3 py-1.5 rounded-md border flex items-center gap-1.5 transition-colors cursor-pointer font-medium ${
              config.storeSnapshotsInHistory
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-[#d0d7de]'
            }`}
            title="Toggle thumbnail image memory buffer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Thumbnails in RAM: {config.storeSnapshotsInHistory ? 'ON' : 'OFF'}</span>
          </button>

          {/* Export Report */}
          <button
            onClick={onExportReport}
            className="px-3 py-1.5 bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] rounded-md flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
          >
            <Download className="w-3.5 h-3.5 text-[#8b949e]" />
            <span>Export Report</span>
          </button>

          {/* Clear History */}
          <button
            onClick={onClearHistory}
            className="p-1.5 bg-[#21262d] hover:bg-rose-500/20 text-[#8b949e] hover:text-rose-400 rounded-md border border-[#30363d] transition-colors cursor-pointer"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-[#111317] border border-[#242932] rounded-md p-2.5 flex items-center justify-between text-xs text-[#8b949e]">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            Privacy Guard: Optical frames are processed ephemerally in RAM. Raw images are not stored permanently unless explicitly exported.
          </span>
        </div>
        <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium">
          Zero-Persistence Compliant
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[#8b949e] flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {(['ALL', 'LIVE / AUTHENTIC', 'DEEPFAKE / MANIPULATED', 'PRESENTATION_ATTACK / SPOOF', 'SUSPICIOUS'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterClass(tab)}
              className={`px-2.5 py-1 rounded-md text-xs transition-colors whitespace-nowrap cursor-pointer ${
                filterClass === tab
                  ? 'bg-amber-500 text-[#111317] font-semibold'
                  : 'bg-[#21262d] text-[#8b949e] hover:text-[#d0d7de] border border-[#30363d]'
              }`}
            >
              {tab === 'ALL' ? 'All (Last 20)' : tab.split(' / ')[0]}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#8b949e]">
          Showing {filteredEntries.length} of {last20Entries.length} items
        </span>
      </div>

      {/* History Table */}
      {filteredEntries.length === 0 ? (
        <div className="bg-[#111317] border border-[#242932] rounded-md p-8 text-center text-xs text-[#8b949e]">
          No analysis history records available. Capture frames or resume scan to populate telemetry history.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#2d333b] bg-[#111317]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#181b21] border-b border-[#2d333b] text-[#8b949e]">
                <th className="py-2.5 px-3 font-medium"># Frame</th>
                <th className="py-2.5 px-3 font-medium">Timestamp</th>
                <th className="py-2.5 px-3 font-medium">Classification</th>
                <th className="py-2.5 px-2 font-medium">Texture</th>
                <th className="py-2.5 px-2 font-medium">Frequency</th>
                <th className="py-2.5 px-2 font-medium">Liveness</th>
                <th className="py-2.5 px-2 font-medium">Landmark</th>
                <th className="py-2.5 px-2 font-medium">Agreement</th>
                <th className="py-2.5 px-2 font-medium">Disagreement</th>
                <th className="py-2.5 px-2 font-medium">Confidence</th>
                <th className="py-2.5 px-2 font-medium">FPS</th>
                <th className="py-2.5 px-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242932]">
              {filteredEntries.map((entry) => {
                const isExpanded = expandedId === entry.id;
                const formattedTime = new Date(entry.timestamp).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit', 
                  second: '2-digit',
                  fractionalSecondDigits: 3 
                });

                return (
                  <React.Fragment key={entry.id}>
                    <tr 
                      onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                      className="hover:bg-[#181b21] transition-colors cursor-pointer font-mono"
                    >
                      <td className="py-2.5 px-3 font-bold text-[#d0d7de]">
                        #{entry.frameIndex}
                      </td>
                      <td className="py-2.5 px-3 text-[#8b949e] text-xs">
                        {formattedTime}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-medium border whitespace-nowrap ${getBadgeStyle(entry.finalClass)}`}>
                          {entry.finalClass}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-[#d0d7de]">
                        {(entry.moduleScores.texture * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-[#d0d7de]">
                        {(entry.moduleScores.frequency * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-[#d0d7de]">
                        {(entry.moduleScores.liveness * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-[#d0d7de]">
                        {(entry.moduleScores.landmark * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-emerald-400 font-semibold">
                        {(entry.agreementScore * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`${entry.disagreementScore > 0.40 ? 'text-amber-400 font-bold' : 'text-[#8b949e]'}`}>
                          {(entry.disagreementScore * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-[#d0d7de] font-semibold">
                        {(entry.confidence * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-[#8b949e]">
                        {entry.fps}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => onInspectEntry(entry)}
                            className="p-1 bg-[#21262d] hover:bg-[#2c333e] text-[#8b949e] hover:text-[#d0d7de] rounded border border-[#30363d] transition-colors cursor-pointer"
                            title="Inspect Frame"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => downloadSingleEntryJson(entry)}
                            className="p-1 bg-[#21262d] hover:bg-[#2c333e] text-[#8b949e] hover:text-[#d0d7de] rounded border border-[#30363d] transition-colors cursor-pointer"
                            title="Download Frame JSON"
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                            className="p-1 bg-[#21262d] hover:bg-[#2c333e] text-[#8b949e] rounded transition-colors cursor-pointer"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Explanation Row */}
                    {isExpanded && (
                      <tr className="bg-[#181b21] border-t border-[#2d333b]">
                        <td colSpan={12} className="p-3.5">
                          <div className="space-y-2 bg-[#111317] p-3 rounded-md border border-[#242932] text-xs">
                            <div className="flex items-center justify-between text-[#8b949e] font-medium border-b border-[#242932] pb-1.5">
                              <span className="flex items-center gap-1.5 text-[#f0f2f5]">
                                <FileText className="w-4 h-4 text-amber-400" />
                                Natural Explanation Audit Trail for Frame #{entry.frameIndex}:
                              </span>
                              <span className="text-[11px] text-[#8b949e] font-mono">
                                Inter-modality Variance σ² = {entry.variance.toFixed(5)}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#d0d7de] text-xs pt-1">
                              <div className="bg-[#181b21] p-2 rounded border border-[#242932]">
                                <span className="font-mono text-amber-400 font-bold block text-[10px]">TEXTURE MODULE</span>
                                "{entry.explanations.texture}"
                              </div>
                              <div className="bg-[#181b21] p-2 rounded border border-[#242932]">
                                <span className="font-mono text-amber-400 font-bold block text-[10px]">FREQUENCY MODULE</span>
                                "{entry.explanations.frequency}"
                              </div>
                              <div className="bg-[#181b21] p-2 rounded border border-[#242932]">
                                <span className="font-mono text-amber-400 font-bold block text-[10px]">LIVENESS MODULE</span>
                                "{entry.explanations.liveness}"
                              </div>
                              <div className="bg-[#181b21] p-2 rounded border border-[#242932]">
                                <span className="font-mono text-amber-400 font-bold block text-[10px]">LANDMARK MODULE</span>
                                "{entry.explanations.landmark}"
                              </div>
                            </div>

                            <div className="p-2 rounded bg-[#181b21] border border-[#242932] text-[#d0d7de] text-xs flex items-center justify-between">
                              <span><strong>Fusion Verdict:</strong> "{entry.explanations.fusionVerdict}"</span>
                              <span className="font-mono text-xs text-amber-400 font-medium">
                                Calibrated Confidence: {(entry.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

