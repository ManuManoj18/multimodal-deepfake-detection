import React, { useState } from 'react';
import { 
  FileText, 
  Layers, 
  Activity, 
  HeartPulse, 
  GitCommit, 
  Scale, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle,
  Copy,
  Check,
  Eye,
  Scan,
  Sparkles,
  Maximize2
} from 'lucide-react';
import { FullAnalysisResponse, ProposedFusionOutput } from '../types/detection';
import { generateModularExplanations } from '../services/explanationGenerator';

interface VisualExplanationCardProps {
  currentAnalysis: FullAnalysisResponse | null;
}

type AnomalyRegionKey = 'texture' | 'frequency' | 'liveness' | 'landmark' | null;

export const VisualExplanationCard: React.FC<VisualExplanationCardProps> = ({
  currentAnalysis
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedRegion, setSelectedRegion] = useState<AnomalyRegionKey>(null);

  if (!currentAnalysis) {
    return (
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 text-xs text-[#8b949e] text-center">
        Awaiting live frame analysis to generate spatial anomaly maps and decision explanations...
      </div>
    );
  }

  const fusion: ProposedFusionOutput = currentAnalysis.fusion.proposed_fusion || {
    final_class: currentAnalysis.fusion.final_class || 'LIVE / AUTHENTIC',
    final_score: currentAnalysis.fusion.weightedSpoofScore,
    confidence: currentAnalysis.fusion.calibratedConfidence,
    agreement_score: currentAnalysis.fusion.agreement_score ?? 0.85,
    disagreement_score: currentAnalysis.fusion.disagreement_score ?? currentAnalysis.fusion.disagreementMetrics.conflictEntropy,
    spread: currentAnalysis.fusion.spread ?? currentAnalysis.fusion.disagreementMetrics.maxPairwiseDiff,
    variance: currentAnalysis.fusion.variance ?? currentAnalysis.fusion.disagreementMetrics.interModalityVariance,
    class_support_counts: currentAnalysis.fusion.class_support_counts || { REAL: 4, FAKE: 0, SPOOF: 0, UNCERTAIN: 0 },
    module_contributions: currentAnalysis.fusion.module_contributions as any,
    explanation: currentAnalysis.fusion.explanation || [],
    is_experimental_prototype: true,
    algorithm_label: 'Disagreement-Aware Fusion'
  };

  const explanations = generateModularExplanations(
    currentAnalysis.modalities,
    fusion
  );

  const copyExplanation = () => {
    const text = explanations.allLines.join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const texScore = currentAnalysis.modalities.texture.score;
  const freqScore = currentAnalysis.modalities.frequency.score;
  const liveScore = currentAnalysis.modalities.liveness.score;
  const landScore = currentAnalysis.modalities.landmark.score;

  const getRegionColor = (score: number) => {
    if (score >= 0.55) return { fill: 'rgba(218, 54, 51, 0.35)', stroke: '#da3633', glow: 'rgba(218, 54, 51, 0.5)' };
    if (score >= 0.38) return { fill: 'rgba(210, 153, 34, 0.30)', stroke: '#d29922', glow: 'rgba(210, 153, 34, 0.4)' };
    return { fill: 'rgba(46, 160, 67, 0.22)', stroke: '#2ea043', glow: 'rgba(46, 160, 67, 0.3)' };
  };

  const texColor = getRegionColor(texScore);
  const freqColor = getRegionColor(freqScore);
  const liveColor = getRegionColor(liveScore);
  const landColor = getRegionColor(landScore);

  const items = [
    {
      id: 'texture' as const,
      label: 'Texture Analysis',
      regionName: 'Epidermal & Cheek Surface',
      icon: Layers,
      text: explanations.texture,
      score: texScore,
      color: texColor,
      isAnomalous: texScore >= 0.50,
      isSuspicious: texScore >= 0.35 && texScore < 0.50
    },
    {
      id: 'frequency' as const,
      label: 'Frequency Analysis',
      regionName: 'Forehead & Global Spectral Grid',
      icon: Activity,
      text: explanations.frequency,
      score: freqScore,
      color: freqColor,
      isAnomalous: freqScore >= 0.50,
      isSuspicious: freqScore >= 0.35 && freqScore < 0.50
    },
    {
      id: 'liveness' as const,
      label: 'Biological Liveness',
      regionName: 'Periorbital (Eyes & Eyelids)',
      icon: HeartPulse,
      text: explanations.liveness,
      score: liveScore,
      color: liveColor,
      isAnomalous: liveScore >= 0.50,
      isSuspicious: liveScore >= 0.35 && liveScore < 0.50
    },
    {
      id: 'landmark' as const,
      label: 'Facial Landmarks',
      regionName: 'Perioral & Jawline Contour',
      icon: GitCommit,
      text: explanations.landmark,
      score: landScore,
      color: landColor,
      isAnomalous: landScore >= 0.50,
      isSuspicious: landScore >= 0.35 && landScore < 0.50
    }
  ];

  const isDisagreement = fusion.final_class === 'SUSPICIOUS' || fusion.disagreement_score > 0.35;

  return (
    <div id="visual-explanation-card" className="bg-[#181b21] border border-[#2d333b] rounded-lg p-5 space-y-4 text-[#f0f2f5]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#242932]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded bg-[#111317] border border-[#242932] text-amber-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#f0f2f5] tracking-wide flex items-center gap-2">
              Spatial Anomaly Overlay &amp; Decision Audit Trail
            </h3>
            <p className="text-xs text-[#8b949e]">
              Spatial facial region heatmap and multi-cue evidence synthesis
            </p>
          </div>
        </div>

        <button
          onClick={copyExplanation}
          className="px-2.5 py-1.5 bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Copy explanation to clipboard"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#8b949e]" />}
          <span>{copied ? 'Copied' : 'Copy Audit Log'}</span>
        </button>
      </div>

      {/* Main Grid: Spatial Anatomy Vector Map (Left) + Detailed Modular Audit Cards (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* Left Column (5 Cols): Interactive Spatial Anomaly Heatmap SVG */}
        <div className="lg:col-span-5 bg-[#111317] border border-[#242932] rounded-lg p-3.5 flex flex-col items-center justify-between space-y-3">
          <div className="w-full flex items-center justify-between pb-2 border-b border-[#242932]">
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold">
              <Scan className="w-3.5 h-3.5" />
              <span>Spatial Anomaly Heatmap</span>
            </div>
            <span className="text-[11px] text-[#8b949e]">Interactive Regions</span>
          </div>

          {/* SVG Anatomical Face Map with Highlightable Modality Zones */}
          <div className="relative w-full aspect-square max-w-[260px] bg-[#181b21] rounded-md border border-[#242932] p-2 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 200 240" className="w-full h-full drop-shadow-sm select-none">
              <defs>
                <linearGradient id="faceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#21262d" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#111317" stopOpacity="0.9" />
                </linearGradient>
              </defs>

              {/* Base Head Outline */}
              <path
                d="M 50 80 C 45 30, 155 30, 150 80 C 148 135, 135 210, 100 225 C 65 210, 52 135, 50 80 Z"
                fill="url(#faceGrad)"
                stroke="#30363d"
                strokeWidth="1.5"
              />

              {/* 1. Forehead & Cranial Region -> Frequency 2D-FFT */}
              <g 
                onClick={() => setSelectedRegion(selectedRegion === 'frequency' ? null : 'frequency')}
                className="cursor-pointer transition-all duration-200"
                opacity={selectedRegion && selectedRegion !== 'frequency' ? 0.35 : 1}
              >
                <path
                  d="M 60 55 C 70 38, 130 38, 140 55 C 135 85, 65 85, 60 55 Z"
                  fill={freqColor.fill}
                  stroke={freqColor.stroke}
                  strokeWidth={selectedRegion === 'frequency' ? 2.5 : 1.5}
                  strokeDasharray={freqScore > 0.45 ? '3,2' : 'none'}
                />
                {/* Fourier Grid Lines */}
                <line x1="75" y1="52" x2="125" y2="52" stroke={freqColor.stroke} strokeWidth="0.75" strokeOpacity="0.6" />
                <line x1="80" y1="64" x2="120" y2="64" stroke={freqColor.stroke} strokeWidth="0.75" strokeOpacity="0.6" />
                <text x="100" y="62" textAnchor="middle" fill="#d0d7de" fontSize="7" fontWeight="bold" fontFamily="monospace">
                  FREQ ({(freqScore * 100).toFixed(0)}%)
                </text>
              </g>

              {/* 2. Ocular & Periorbital Region -> Biological Liveness (Eyes) */}
              <g 
                onClick={() => setSelectedRegion(selectedRegion === 'liveness' ? null : 'liveness')}
                className="cursor-pointer transition-all duration-200"
                opacity={selectedRegion && selectedRegion !== 'liveness' ? 0.35 : 1}
              >
                {/* Left Eye Zone */}
                <path
                  d="M 64 100 C 68 90, 88 90, 92 100 C 88 110, 68 110, 64 100 Z"
                  fill={liveColor.fill}
                  stroke={liveColor.stroke}
                  strokeWidth={selectedRegion === 'liveness' ? 2.5 : 1.5}
                />
                <circle cx="78" cy="100" r="3" fill="#f59e0b" />
                
                {/* Right Eye Zone */}
                <path
                  d="M 108 100 C 112 90, 132 90, 136 100 C 132 110, 112 110, 108 100 Z"
                  fill={liveColor.fill}
                  stroke={liveColor.stroke}
                  strokeWidth={selectedRegion === 'liveness' ? 2.5 : 1.5}
                />
                <circle cx="122" cy="100" r="3" fill="#f59e0b" />

                <text x="100" y="98" textAnchor="middle" fill="#d0d7de" fontSize="7" fontWeight="bold" fontFamily="monospace">
                  LIVENESS ({(liveScore * 100).toFixed(0)}%)
                </text>
              </g>

              {/* 3. Cheeks & Malar Surface Region -> Texture & Micro-Surface */}
              <g 
                onClick={() => setSelectedRegion(selectedRegion === 'texture' ? null : 'texture')}
                className="cursor-pointer transition-all duration-200"
                opacity={selectedRegion && selectedRegion !== 'texture' ? 0.35 : 1}
              >
                {/* Left Cheek */}
                <ellipse
                  cx="70"
                  cy="140"
                  rx="15"
                  ry="18"
                  fill={texColor.fill}
                  stroke={texColor.stroke}
                  strokeWidth={selectedRegion === 'texture' ? 2.5 : 1.2}
                />
                {/* Right Cheek */}
                <ellipse
                  cx="130"
                  cy="140"
                  rx="15"
                  ry="18"
                  fill={texColor.fill}
                  stroke={texColor.stroke}
                  strokeWidth={selectedRegion === 'texture' ? 2.5 : 1.2}
                />
                {/* Nose Bridge */}
                <path d="M 98 108 L 102 108 L 104 135 L 96 135 Z" fill="rgba(45, 51, 59, 0.4)" stroke="#30363d" strokeWidth="0.8" />

                <text x="70" y="142" textAnchor="middle" fill="#d0d7de" fontSize="6.5" fontWeight="bold" fontFamily="monospace">
                  TEXTURE
                </text>
                <text x="130" y="142" textAnchor="middle" fill="#d0d7de" fontSize="6.5" fontWeight="bold" fontFamily="monospace">
                  {(texScore * 100).toFixed(0)}%
                </text>
              </g>

              {/* 4. Perioral, Lips & Jawline Contour -> Facial Landmarks & Symmetry */}
              <g 
                onClick={() => setSelectedRegion(selectedRegion === 'landmark' ? null : 'landmark')}
                className="cursor-pointer transition-all duration-200"
                opacity={selectedRegion && selectedRegion !== 'landmark' ? 0.35 : 1}
              >
                {/* Mouth Zone */}
                <path
                  d="M 82 170 C 90 162, 110 162, 118 170 C 110 182, 90 182, 82 170 Z"
                  fill={landColor.fill}
                  stroke={landColor.stroke}
                  strokeWidth={selectedRegion === 'landmark' ? 2.5 : 1.5}
                />
                {/* Jaw Contour Arc */}
                <path
                  d="M 56 160 C 65 205, 135 205, 144 160"
                  fill="none"
                  stroke={landColor.stroke}
                  strokeWidth={selectedRegion === 'landmark' ? 3 : 1.8}
                  strokeDasharray="2,2"
                />
                <text x="100" y="174" textAnchor="middle" fill="#d0d7de" fontSize="6.5" fontWeight="bold" fontFamily="monospace">
                  LANDMARKS ({(landScore * 100).toFixed(0)}%)
                </text>
              </g>
            </svg>

            {/* Hint overlay */}
            <div className="absolute bottom-1.5 inset-x-2 text-center text-[10px] text-[#8b949e] bg-[#111317]/90 py-0.5 rounded border border-[#242932]">
              Click region to inspect spatial telemetry
            </div>
          </div>

          {/* Active Region Legend */}
          <div className="w-full grid grid-cols-2 gap-1.5 text-[11px]">
            <div className="flex items-center gap-1.5 bg-[#181b21] p-1.5 rounded border border-[#242932]">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span className="text-[#d0d7de] truncate">Forehead (FFT)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#181b21] p-1.5 rounded border border-[#242932]">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span className="text-[#d0d7de] truncate">Eyes (Liveness)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#181b21] p-1.5 rounded border border-[#242932]">
              <span className="w-2 h-2 rounded-full bg-[#f0f2f5]"></span>
              <span className="text-[#d0d7de] truncate">Cheeks (Texture)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#181b21] p-1.5 rounded border border-[#242932]">
              <span className="w-2 h-2 rounded-full bg-[#8b949e]"></span>
              <span className="text-[#d0d7de] truncate">Jaw/Lips (Mesh)</span>
            </div>
          </div>
        </div>

        {/* Right Column (7 Cols): 4 Modular Explanation Cards */}
        <div className="lg:col-span-7 space-y-2.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedRegion === item.id;
            let statusBadge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
            let borderStyle = 'border-[#242932] bg-[#111317] hover:border-[#30363d]';
            let StatusIcon = CheckCircle2;

            if (item.isAnomalous) {
              statusBadge = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
              borderStyle = 'border-rose-500/30 bg-rose-500/5 hover:border-rose-500/50';
              StatusIcon = AlertTriangle;
            } else if (item.isSuspicious) {
              statusBadge = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
              borderStyle = 'border-amber-500/30 bg-amber-500/5 hover:border-amber-500/50';
              StatusIcon = HelpCircle;
            }

            if (isSelected) {
              borderStyle += ' ring-1 ring-amber-400 border-amber-400 shadow-sm';
            }

            return (
              <div 
                key={item.id} 
                onClick={() => setSelectedRegion(isSelected ? null : item.id)}
                className={`p-3 rounded-lg border flex flex-col justify-between space-y-1.5 transition-all cursor-pointer ${borderStyle}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded bg-[#181b21] border border-[#242932] text-amber-400">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-semibold text-[#f0f2f5] text-xs">{item.label}</span>
                      <span className="text-[11px] text-[#8b949e] block font-sans">
                        Target Region: {item.regionName}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${statusBadge}`}>
                    {(item.score * 100).toFixed(1)}% Anomaly
                  </span>
                </div>

                <div className="flex items-start gap-2 text-[#d0d7de] font-sans text-xs pt-1.5 border-t border-[#242932]">
                  <StatusIcon className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    item.isAnomalous ? 'text-rose-400' : item.isSuspicious ? 'text-amber-400' : 'text-emerald-400'
                  }`} />
                  <span className="leading-relaxed">"{item.text}"</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Fused Verdict Synthesis Card */}
      <div className={`p-3.5 rounded-lg border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isDisagreement 
          ? 'bg-amber-500/10 border-amber-500/30 text-[#f0f2f5]' 
          : 'bg-[#111317] border-[#242932] text-[#f0f2f5]'
      }`}>
        <div className="flex items-start sm:items-center gap-2.5">
          <div className="p-2 rounded-md border bg-[#181b21] text-amber-400 border-[#2d333b]">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] uppercase font-semibold text-[#8b949e] block">
              Fusion Disagreement &amp; Evidence Synthesis
            </span>
            <span className="text-sm font-semibold text-[#f0f2f5] font-sans">
              "{explanations.fusionVerdict}"
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 self-end sm:self-auto text-right font-mono">
          <div>
            <span className="text-[10px] text-[#8b949e] block">Agreement</span>
            <span className="text-sm font-semibold text-emerald-400">
              {(fusion.agreement_score * 100).toFixed(1)}%
            </span>
          </div>
          <div>
            <span className="text-[10px] text-[#8b949e] block">Disagreement</span>
            <span className={`text-sm font-semibold ${fusion.disagreement_score > 0.40 ? 'text-amber-400' : 'text-[#8b949e]'}`}>
              {(fusion.disagreement_score * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
