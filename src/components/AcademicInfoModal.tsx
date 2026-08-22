import React, { useState } from 'react';
import { 
  X, 
  BookOpen, 
  Layers, 
  Cpu, 
  GitMerge, 
  CheckCircle, 
  AlertCircle,
  FileCode,
  ShieldCheck,
  Globe2,
  FileText,
  Copy,
  Check,
  Search,
  ExternalLink,
  Award,
  ListChecks,
  HardDrive,
  Download,
  Workflow,
  Sparkles
} from 'lucide-react';
import { ACADEMIC_PROJECT_INFO, LiteraturePaper } from '../services/academicResearchData';
import { ArchitectureDiagramView } from './ArchitectureDiagramView';
import { ReportExportService } from '../services/reportExportService';

interface AcademicInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 
  | 'overview' 
  | 'architecture' 
  | 'literature' 
  | 'drawbacks' 
  | 'proposed_modules' 
  | 'objectives_advantages' 
  | 'specifications' 
  | 'references';

export const AcademicInfoModal: React.FC<AcademicInfoModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [literatureFilter, setLiteratureFilter] = useState<string>('');
  const [copiedRef, setCopiedRef] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleCopyCitation = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedRef(index);
    setTimeout(() => setCopiedRef(null), 2000);
  };

  const filteredPapers = ACADEMIC_PROJECT_INFO.literatureSurvey.filter(p => 
    p.title.toLowerCase().includes(literatureFilter.toLowerCase()) ||
    p.authors.toLowerCase().includes(literatureFilter.toLowerCase()) ||
    p.methodology.toLowerCase().includes(literatureFilter.toLowerCase()) ||
    p.year.toString().includes(literatureFilter)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#181b21] border border-[#2d333b] rounded-lg w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#242932] bg-[#111317]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-[#181b21] text-amber-400 border border-[#2d333b]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#f0f2f5] tracking-tight">
                  Academic Project Dossier &amp; Research Formulation
                </h3>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-medium">
                  SDG No. 9
                </span>
              </div>
              <p className="text-xs text-[#8b949e] mt-0.5">
                {ACADEMIC_PROJECT_INFO.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 rounded text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d] transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 pb-2 border-b border-[#242932] bg-[#111317] overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'overview' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            1. Overview &amp; Abstract
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 font-medium ${
              activeTab === 'architecture' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            2. System Architecture
          </button>
          <button
            onClick={() => setActiveTab('literature')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'literature' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            3. Literature Survey ({ACADEMIC_PROJECT_INFO.literatureSurvey.length})
          </button>
          <button
            onClick={() => setActiveTab('drawbacks')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'drawbacks' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            4. Drawbacks of Existing
          </button>
          <button
            onClick={() => setActiveTab('proposed_modules')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'proposed_modules' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            5. Proposed 4-Module System
          </button>
          <button
            onClick={() => setActiveTab('objectives_advantages')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'objectives_advantages' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            6. Objectives &amp; Advantages
          </button>
          <button
            onClick={() => setActiveTab('specifications')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'specifications' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            7. HW &amp; SW Requirements
          </button>
          <button
            onClick={() => setActiveTab('references')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === 'references' ? 'bg-amber-500 text-[#111317] font-semibold' : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#21262d]'
            }`}
          >
            8. References [1]–[8]
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-[#d0d7de] text-xs sm:text-sm leading-relaxed">
          
          {/* TAB 1: OVERVIEW & ABSTRACT */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Title & SDG Banner */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5 relative overflow-hidden">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-amber-400 font-semibold uppercase tracking-wider block">
                      PROJECT TITLE
                    </span>
                    <h2 className="text-base sm:text-lg font-semibold text-[#f0f2f5] leading-snug">
                      {ACADEMIC_PROJECT_INFO.title}
                    </h2>
                  </div>
                  <div className="px-3 py-2 rounded-md bg-[#181b21] border border-[#2d333b] text-right shrink-0">
                    <div className="flex items-center gap-1.5 justify-end font-semibold text-xs text-amber-400">
                      <Globe2 className="w-4 h-4" />
                      UN SDG Goal
                    </div>
                    <span className="text-[10px] text-[#8b949e] block font-mono">
                      No. 9: Industry, Innovation &amp; Infrastructure
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-[#242932] text-xs text-[#8b949e]">
                  <strong className="text-[#d0d7de]">SDG Alignment:</strong> {ACADEMIC_PROJECT_INFO.sdgDescription}
                </div>
              </div>

              {/* Abstract */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5">
                <h4 className="text-sm font-semibold text-amber-400 uppercase mb-2.5 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Abstract
                </h4>
                <p className="text-[#d0d7de] leading-relaxed font-sans text-xs sm:text-sm text-justify">
                  {ACADEMIC_PROJECT_INFO.abstract}
                </p>
              </div>

              {/* Introduction */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5">
                <h4 className="text-sm font-semibold text-amber-400 uppercase mb-2.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Introduction &amp; Motivation
                </h4>
                <p className="text-[#d0d7de] leading-relaxed font-sans text-xs sm:text-sm text-justify">
                  {ACADEMIC_PROJECT_INFO.introduction}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: SYSTEM ARCHITECTURE & FLOWCHARTS */}
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              <ArchitectureDiagramView />
            </div>
          )}

          {/* TAB 3: LITERATURE SURVEY */}
          {activeTab === 'literature' && (
            <div className="space-y-4">
              {/* Search & Filter Bar */}
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#242932]">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#8b949e] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter papers by author, keyword, or year (2022–2026)..."
                    value={literatureFilter}
                    onChange={(e) => setLiteratureFilter(e.target.value)}
                    className="w-full bg-[#111317] border border-[#242932] rounded-md pl-9 pr-3 py-1.5 text-xs text-[#f0f2f5] placeholder-[#8b949e] focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <span className="text-xs text-[#8b949e] font-mono">
                  Showing {filteredPapers.length} of {ACADEMIC_PROJECT_INFO.literatureSurvey.length} Surveyed Papers
                </span>
              </div>

              {/* Paper Cards Grid */}
              <div className="space-y-4">
                {filteredPapers.map((paper) => (
                  <div key={paper.id} className="bg-[#111317] border border-[#242932] hover:border-[#30363d] rounded-lg p-4 transition-all">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-[#242932]">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-[#181b21] text-amber-400 font-mono font-semibold text-xs flex items-center justify-center border border-[#2d333b]">
                          [{paper.citationNumber}]
                        </span>
                        <h4 className="text-xs sm:text-sm font-semibold text-[#f0f2f5]">
                          {paper.title} <span className="text-amber-400 font-mono">[{paper.year}]</span>
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] font-medium shrink-0">
                        {paper.accuracy}
                      </span>
                    </div>

                    <div className="text-xs text-[#8b949e] mb-2 font-mono">
                      <span className="text-[#d0d7de] font-semibold">Authors:</span> {paper.authors}
                      <br />
                      <span className="text-[#d0d7de] font-semibold">Publication:</span> {paper.venue}
                    </div>

                    <p className="text-xs text-[#d0d7de] leading-relaxed font-sans mb-3 text-justify">
                      {paper.summary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#242932] font-sans text-xs">
                      <div className="p-2.5 rounded-md bg-[#181b21] border border-[#2d333b]">
                        <span className="font-semibold block mb-1 font-mono text-[11px] uppercase text-emerald-400">
                          Key Strengths &amp; Innovations:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-[#d0d7de] text-[11px]">
                          {paper.keyStrengths.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-2.5 rounded-md bg-[#181b21] border border-[#2d333b]">
                        <span className="font-semibold block mb-1 font-mono text-[11px] uppercase text-rose-400">
                          Critical Limitations &amp; Identified Gaps:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-[#d0d7de] text-[11px]">
                          {paper.limitations.map((l, idx) => (
                            <li key={idx}>{l}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DRAWBACKS OF EXISTING SYSTEMS */}
          {activeTab === 'drawbacks' && (
            <div className="space-y-6">
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5">
                <h4 className="text-sm font-semibold text-rose-400 uppercase mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Identified Drawbacks of Existing Literature Systems
                </h4>
                <p className="text-xs text-[#8b949e] mb-4 font-sans">
                  Comprehensive gap analysis synthesizing the technical, operational, and algorithmic deficiencies across current single-modality and naive ensemble architectures:
                </p>

                <div className="space-y-2.5">
                  {ACADEMIC_PROJECT_INFO.drawbacksOfExistingSystems.map((drawback, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-md bg-[#181b21] border border-[#2d333b] hover:border-[#30363d]">
                      <span className="w-5 h-5 rounded bg-rose-500/10 text-rose-400 font-mono font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-rose-500/30">
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-[#d0d7de] font-sans leading-relaxed">
                        {drawback}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PROPOSED 4-MODULE SYSTEM & FUSION */}
          {activeTab === 'proposed_modules' && (
            <div className="space-y-6">
              {/* Proposed System Abstract */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5">
                <h4 className="text-sm font-semibold text-amber-400 uppercase mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Proposed Multimodal Framework Architecture
                </h4>
                <p className="text-[#d0d7de] leading-relaxed font-sans text-xs sm:text-sm text-justify">
                  {ACADEMIC_PROJECT_INFO.proposedSystem.description}
                </p>
              </div>

              {/* 5 Modules Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ACADEMIC_PROJECT_INFO.proposedSystem.modules.map((mod, idx) => (
                  <div key={idx} className="bg-[#111317] border border-[#242932] rounded-lg p-4 space-y-2">
                    <div className="flex items-center gap-2 pb-2 border-b border-[#242932]">
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                      <h5 className="text-xs sm:text-sm font-semibold text-[#f0f2f5]">
                        {mod.name}
                      </h5>
                    </div>
                    <span className="text-[11px] font-mono text-amber-400 block font-medium">
                      Tech: {mod.technology}
                    </span>
                    <p className="text-xs text-[#d0d7de] font-sans leading-relaxed">
                      {mod.task}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: OBJECTIVES & ADVANTAGES */}
          {activeTab === 'objectives_advantages' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Objectives */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5 space-y-3">
                <h4 className="text-sm font-semibold text-amber-400 uppercase pb-2 border-b border-[#242932] flex items-center gap-2">
                  <ListChecks className="w-4 h-4" />
                  Objectives of Proposed System
                </h4>
                <ul className="space-y-3">
                  {ACADEMIC_PROJECT_INFO.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#d0d7de] font-sans leading-relaxed">
                      <span className="w-4 h-4 rounded bg-[#181b21] border border-[#2d333b] text-amber-400 text-[10px] font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Advantages */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5 space-y-3">
                <h4 className="text-sm font-semibold text-emerald-400 uppercase pb-2 border-b border-[#242932] flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Advantages of Proposed System
                </h4>
                <ul className="space-y-3">
                  {ACADEMIC_PROJECT_INFO.advantages.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#d0d7de] font-sans leading-relaxed">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 7: HARDWARE & SOFTWARE SPECIFICATIONS */}
          {activeTab === 'specifications' && (
            <div className="space-y-6">
              {/* Hardware Requirements */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5 space-y-4">
                <h4 className="text-sm font-semibold text-amber-400 uppercase flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  Hardware Requirements (Benchmarked)
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                  {ACADEMIC_PROJECT_INFO.hardwareRequirements.map((hw, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-[#181b21] border border-[#2d333b] space-y-2">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider inline-block ${
                        hw.tier === 'Recommended Configuration' 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                          : 'bg-[#21262d] text-[#8b949e] border border-[#30363d]'
                      }`}>
                        {hw.tier}
                      </span>
                      <div className="space-y-1.5 pt-2 text-[#d0d7de] text-[11px]">
                        <div><strong className="text-[#f0f2f5]">Processor:</strong> {hw.processor}</div>
                        <div><strong className="text-[#f0f2f5]">RAM:</strong> {hw.ram}</div>
                        <div><strong className="text-[#f0f2f5]">Storage:</strong> {hw.storage}</div>
                        <div><strong className="text-[#f0f2f5]">GPU:</strong> {hw.gpu}</div>
                        <div><strong className="text-[#f0f2f5]">Camera:</strong> {hw.camera}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Software Requirements */}
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5 space-y-4">
                <h4 className="text-sm font-semibold text-amber-400 uppercase flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  Software Requirements &amp; Libraries
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#242932] text-[#8b949e] font-mono">
                        <th className="py-2 pr-3">Category</th>
                        <th className="py-2 pr-3 text-amber-400">Technology / Library</th>
                        <th className="py-2 text-[#d0d7de]">Functional Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#242932] text-[#d0d7de]">
                      {ACADEMIC_PROJECT_INFO.softwareRequirements.map((sw, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 pr-3 font-semibold text-[#f0f2f5] whitespace-nowrap font-mono">{sw.category}</td>
                          <td className="py-2.5 pr-3 text-amber-400 font-medium font-mono">{sw.technology}</td>
                          <td className="py-2.5 text-[#8b949e] font-sans text-xs">{sw.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: REFERENCES [1] - [8] */}
          {activeTab === 'references' && (
            <div className="space-y-4">
              <div className="bg-[#111317] border border-[#242932] rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#242932]">
                  <h4 className="text-sm font-semibold text-[#f0f2f5] uppercase flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-400" />
                    Formal Literature References (IEEE / Heliyon Format)
                  </h4>
                  <span className="text-xs text-[#8b949e] font-mono">
                    8 Primary Citations
                  </span>
                </div>

                <div className="space-y-3">
                  {ACADEMIC_PROJECT_INFO.references.map((ref, idx) => (
                    <div key={idx} className="p-3.5 rounded-lg bg-[#181b21] border border-[#2d333b] flex items-start justify-between gap-3 text-xs group hover:border-[#30363d]">
                      <p className="text-[#d0d7de] leading-relaxed font-mono text-[11px] sm:text-xs">
                        {ref}
                      </p>
                      <button
                        onClick={() => handleCopyCitation(ref, idx)}
                        className="p-1.5 rounded bg-[#21262d] hover:bg-[#2c333e] text-[#8b949e] hover:text-[#d0d7de] transition-colors shrink-0 cursor-pointer"
                        title="Copy IEEE Citation"
                      >
                        {copiedRef === idx ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3.5 border-t border-[#242932] bg-[#111317] text-xs">
          <span className="text-[#8b949e] text-[11px]">
            Academic Research Dossier • SDG Goal 9: Industry, Innovation &amp; Infrastructure
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#111317] font-semibold transition-colors cursor-pointer"
            >
              Close Dossier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
