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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono uppercase tracking-tight">
                  Academic Project Dossier &amp; Research Formulation
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                  SDG No. 9
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {ACADEMIC_PROJECT_INFO.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 pb-2 border-b border-slate-800 bg-slate-950/60 overflow-x-auto text-xs font-mono">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            1. Overview &amp; Abstract
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'architecture' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            2. System Architecture
          </button>
          <button
            onClick={() => setActiveTab('literature')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'literature' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            3. Literature Survey ({ACADEMIC_PROJECT_INFO.literatureSurvey.length})
          </button>
          <button
            onClick={() => setActiveTab('drawbacks')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'drawbacks' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            4. Drawbacks of Existing
          </button>
          <button
            onClick={() => setActiveTab('proposed_modules')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'proposed_modules' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            5. Proposed 4-Module System
          </button>
          <button
            onClick={() => setActiveTab('objectives_advantages')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'objectives_advantages' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            6. Objectives &amp; Advantages
          </button>
          <button
            onClick={() => setActiveTab('specifications')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'specifications' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            7. HW &amp; SW Requirements
          </button>
          <button
            onClick={() => setActiveTab('references')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'references' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            8. References [1]–[8]
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-slate-300 text-xs sm:text-sm leading-relaxed">
          
          {/* TAB 1: OVERVIEW & ABSTRACT */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Title & SDG Banner */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">
                      PROJECT TITLE
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-white font-mono leading-snug">
                      {ACADEMIC_PROJECT_INFO.title}
                    </h2>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-right shrink-0">
                    <div className="flex items-center gap-1.5 justify-end font-bold font-mono text-xs">
                      <Globe2 className="w-4 h-4 text-emerald-400" />
                      UN SDG Goal
                    </div>
                    <span className="text-[10px] text-slate-300 block font-mono">
                      No. 9: Industry, Innovation &amp; Infrastructure
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                  <strong className="text-slate-200">SDG Alignment:</strong> {ACADEMIC_PROJECT_INFO.sdgDescription}
                </div>
              </div>

              {/* Abstract */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <h4 className="text-sm font-bold text-indigo-400 font-mono uppercase mb-2.5 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Abstract
                </h4>
                <p className="text-slate-300 leading-relaxed font-sans text-xs sm:text-sm text-justify">
                  {ACADEMIC_PROJECT_INFO.abstract}
                </p>
              </div>

              {/* Introduction */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <h4 className="text-sm font-bold text-cyan-400 font-mono uppercase mb-2.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Introduction &amp; Motivation
                </h4>
                <p className="text-slate-300 leading-relaxed font-sans text-xs sm:text-sm text-justify">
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
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-800">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter papers by author, keyword, or year (2022–2026)..."
                    value={literatureFilter}
                    onChange={(e) => setLiteratureFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  Showing {filteredPapers.length} of {ACADEMIC_PROJECT_INFO.literatureSurvey.length} Surveyed Papers
                </span>
              </div>

              {/* Paper Cards Grid */}
              <div className="space-y-4">
                {filteredPapers.map((paper) => (
                  <div key={paper.id} className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold text-xs flex items-center justify-center border border-indigo-500/30">
                          [{paper.citationNumber}]
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-white font-mono">
                          {paper.title} <span className="text-indigo-400">[{paper.year}]</span>
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-[11px] font-semibold shrink-0">
                        {paper.accuracy}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 font-mono mb-2">
                      <span className="text-slate-300 font-semibold">Authors:</span> {paper.authors}
                      <br />
                      <span className="text-slate-300 font-semibold">Publication:</span> {paper.venue}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans mb-3 text-justify">
                      {paper.summary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800/60 font-sans text-xs">
                      <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-300">
                        <span className="font-bold block mb-1 font-mono text-[11px] uppercase text-emerald-400">
                          Key Strengths &amp; Innovations:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-300 text-[11px]">
                          {paper.keyStrengths.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-500/20 text-rose-300">
                        <span className="font-bold block mb-1 font-mono text-[11px] uppercase text-rose-400">
                          Critical Limitations &amp; Identified Gaps:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-300 text-[11px]">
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
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <h4 className="text-sm font-bold text-rose-400 font-mono uppercase mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Identified Drawbacks of Existing Literature Systems
                </h4>
                <p className="text-xs text-slate-400 mb-4 font-sans">
                  Comprehensive gap analysis synthesizing the technical, operational, and algorithmic deficiencies across current single-modality and naive ensemble architectures:
                </p>

                <div className="space-y-2.5">
                  {ACADEMIC_PROJECT_INFO.drawbacksOfExistingSystems.map((drawback, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700">
                      <span className="w-5 h-5 rounded-full bg-rose-500/10 text-rose-400 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-rose-500/20">
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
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
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                <h4 className="text-sm font-bold text-indigo-400 font-mono uppercase mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Proposed Multimodal Framework Architecture
                </h4>
                <p className="text-slate-300 leading-relaxed font-sans text-xs sm:text-sm text-justify">
                  {ACADEMIC_PROJECT_INFO.proposedSystem.description}
                </p>
              </div>

              {/* 5 Modules Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ACADEMIC_PROJECT_INFO.proposedSystem.modules.map((mod, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" />
                      <h5 className="text-xs sm:text-sm font-bold text-white font-mono">
                        {mod.name}
                      </h5>
                    </div>
                    <span className="text-[11px] font-mono text-cyan-400 block font-semibold">
                      Tech: {mod.technology}
                    </span>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed">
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
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
                <h4 className="text-sm font-bold text-indigo-400 font-mono uppercase pb-2 border-b border-slate-800 flex items-center gap-2">
                  <ListChecks className="w-4 h-4" />
                  Objectives of Proposed System
                </h4>
                <ul className="space-y-3">
                  {ACADEMIC_PROJECT_INFO.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
                      <span className="w-4 h-4 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Advantages */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
                <h4 className="text-sm font-bold text-emerald-400 font-mono uppercase pb-2 border-b border-slate-800 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Advantages of Proposed System
                </h4>
                <ul className="space-y-3">
                  {ACADEMIC_PROJECT_INFO.advantages.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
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
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-sm font-bold text-amber-400 font-mono uppercase flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  Hardware Requirements (Benchmarked)
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                  {ACADEMIC_PROJECT_INFO.hardwareRequirements.map((hw, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider inline-block ${
                        hw.tier === 'Recommended Configuration' 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {hw.tier}
                      </span>
                      <div className="space-y-1.5 pt-2 text-slate-300 text-[11px]">
                        <div><strong className="text-white">Processor:</strong> {hw.processor}</div>
                        <div><strong className="text-white">RAM:</strong> {hw.ram}</div>
                        <div><strong className="text-white">Storage:</strong> {hw.storage}</div>
                        <div><strong className="text-white">GPU:</strong> {hw.gpu}</div>
                        <div><strong className="text-white">Camera:</strong> {hw.camera}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Software Requirements */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-sm font-bold text-cyan-400 font-mono uppercase flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  Software Requirements &amp; Libraries
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-3">Category</th>
                        <th className="py-2 pr-3 text-indigo-400">Technology / Library</th>
                        <th className="py-2 text-slate-300">Functional Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {ACADEMIC_PROJECT_INFO.softwareRequirements.map((sw, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 pr-3 font-bold text-white whitespace-nowrap">{sw.category}</td>
                          <td className="py-2.5 pr-3 text-cyan-300 font-semibold">{sw.technology}</td>
                          <td className="py-2.5 text-slate-400 font-sans text-xs">{sw.role}</td>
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
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h4 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    Formal Literature References (IEEE / Heliyon Format)
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    8 Primary Citations
                  </span>
                </div>

                <div className="space-y-3">
                  {ACADEMIC_PROJECT_INFO.references.map((ref, idx) => (
                    <div key={idx} className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between gap-3 text-xs font-mono group hover:border-slate-700">
                      <p className="text-slate-300 leading-relaxed font-mono text-[11px] sm:text-xs">
                        {ref}
                      </p>
                      <button
                        onClick={() => handleCopyCitation(ref, idx)}
                        className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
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
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-800 bg-slate-950 font-mono text-xs">
          <span className="text-slate-400 text-[11px]">
            Academic Research Dossier • SDG Goal 9: Industry, Innovation &amp; Infrastructure
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors cursor-pointer"
            >
              Close Dossier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
