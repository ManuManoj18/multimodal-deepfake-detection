import React, { useState } from 'react';
import { 
  History, 
  Download, 
  Trash2, 
  Eye, 
  ShieldCheck, 
  AlertTriangle, 
  HelpCircle, 
  ShieldAlert, 
  Lock, 
  CheckCircle2,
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
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'DEEPFAKE / MANIPULATED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'PRESENTATION_ATTACK / SPOOF':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'SUSPICIOUS':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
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
    <div id="analysis-history-panel" className="bg-slate-900/95 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-4">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white font-mono tracking-tight">
                Analysis Session History
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-slate-800 text-slate-300 border border-slate-700">
                Last {Math.min(20, history.length)} Records
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Live audit stream tracking multimodal sensor scores, agreement metrics, and decision explanations
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Privacy Opt-in Toggle */}
          <button
            onClick={onTogglePrivacyOptIn}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors ${
              config.storeSnapshotsInHistory
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle thumbnail image memory buffer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Thumbnails in RAM: {config.storeSnapshotsInHistory ? 'ON' : 'OFF'}</span>
          </button>

          {/* Export Report */}
          <button
            onClick={onExportReport}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>

          {/* Clear History */}
          <button
            onClick={onClearHistory}
            className="p-1.5 bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 rounded-lg border border-slate-700 transition-colors"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-2.5 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>
            Privacy Guard: Optical frames are processed ephemerally in RAM. Raw images are not stored permanently unless explicitly exported or captured as evidence.
          </span>
        </div>
        <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">
          Ephemeral Privacy Compliant
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1 text-xs font-mono">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {(['ALL', 'LIVE / AUTHENTIC', 'DEEPFAKE / MANIPULATED', 'PRESENTATION_ATTACK / SPOOF', 'SUSPICIOUS'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterClass(tab)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-all whitespace-nowrap ${
                filterClass === tab
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {tab === 'ALL' ? 'All (Last 20)' : tab.split(' / ')[0]}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-slate-500">
          Showing {filteredEntries.length} of {last20Entries.length} items
        </span>
      </div>

      {/* History Table */}
      {filteredEntries.length === 0 ? (
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-8 text-center font-mono text-xs text-slate-500">
          No analysis history records available. Click "Start Analysis" or test a benchmark sample to populate telemetry history.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/50">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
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
            <tbody className="divide-y divide-slate-800/60">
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
                      className={`hover:bg-slate-900/60 transition-colors cursor-pointer ${
                        entry.finalClass === 'SUSPICIOUS' ? 'bg-purple-950/10' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 font-bold text-slate-300">
                        #{entry.frameIndex}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 text-[11px]">
                        {formattedTime}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${getBadgeStyle(entry.finalClass)}`}>
                          {entry.finalClass}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-white">
                        {(entry.moduleScores.texture * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-white">
                        {(entry.moduleScores.frequency * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-white">
                        {(entry.moduleScores.liveness * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-white">
                        {(entry.moduleScores.landmark * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-emerald-400 font-semibold">
                        {(entry.agreementScore * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`${entry.disagreementScore > 0.40 ? 'text-purple-400 font-bold' : 'text-slate-400'}`}>
                          {(entry.disagreementScore * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-cyan-400 font-semibold">
                        {(entry.confidence * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2 text-slate-400">
                        {entry.fps}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => onInspectEntry(entry)}
                            className="p-1 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded border border-slate-700 transition-colors"
                            title="Inspect Frame"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => downloadSingleEntryJson(entry)}
                            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition-colors"
                            title="Download Frame JSON"
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded transition-colors"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Explanation Row */}
                    {isExpanded && (
                      <tr className="bg-slate-950/90 border-t border-slate-800">
                        <td colSpan={12} className="p-3.5">
                          <div className="space-y-2 bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs">
                            <div className="flex items-center justify-between text-slate-400 font-bold border-b border-slate-800 pb-1.5">
                              <span className="flex items-center gap-1.5">
                                <FileText className="w-4 h-4 text-cyan-400" />
                                Natural Explanation Audit Trail for Frame #{entry.frameIndex}:
                              </span>
                              <span className="text-[10px] text-slate-500">
                                Inter-modality Variance σ² = {entry.variance.toFixed(5)}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 font-sans text-xs pt-1">
                              <div className="bg-slate-950/70 p-2 rounded border border-slate-800/80">
                                <span className="font-mono text-indigo-400 font-bold block text-[10px]">TEXTURE MODULE</span>
                                "{entry.explanations.texture}"
                              </div>
                              <div className="bg-slate-950/70 p-2 rounded border border-slate-800/80">
                                <span className="font-mono text-indigo-400 font-bold block text-[10px]">FREQUENCY MODULE</span>
                                "{entry.explanations.frequency}"
                              </div>
                              <div className="bg-slate-950/70 p-2 rounded border border-slate-800/80">
                                <span className="font-mono text-indigo-400 font-bold block text-[10px]">LIVENESS MODULE</span>
                                "{entry.explanations.liveness}"
                              </div>
                              <div className="bg-slate-950/70 p-2 rounded border border-slate-800/80">
                                <span className="font-mono text-indigo-400 font-bold block text-[10px]">LANDMARK MODULE</span>
                                "{entry.explanations.landmark}"
                              </div>
                            </div>

                            <div className="p-2 rounded bg-purple-950/30 border border-purple-500/30 text-purple-200 font-sans text-xs flex items-center justify-between">
                              <span><strong>Fusion Verdict:</strong> "{entry.explanations.fusionVerdict}"</span>
                              <span className="font-mono text-[10px] text-purple-300">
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
