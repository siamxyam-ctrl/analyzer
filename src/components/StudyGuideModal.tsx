import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Printer, 
  X, 
  BookOpen, 
  Flame, 
  Layers,
  GraduationCap
} from 'lucide-react';
import { api } from '../lib/api.js';
import type { TopicStats, QuestionCluster } from '../types.js';

interface StudyGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCourse: string;
  topic?: string;
  topTopics: TopicStats[];
  clusters: QuestionCluster[];
}

export const StudyGuideModal: React.FC<StudyGuideModalProps> = ({
  isOpen,
  onClose,
  selectedCourse,
  topic,
  topTopics,
  clusters
}) => {
  const [copied, setCopied] = useState(false);
  const [guideNotes, setGuideNotes] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadStudyGuide();
    }
  }, [isOpen, selectedCourse, topic]);

  const loadStudyGuide = async () => {
    setLoading(true);
    try {
      const res = await api.generateStudyGuide(topic, selectedCourse);
      setGuideNotes(res.notes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const repeatedClusters = clusters.filter(c => c.questionCount > 1).slice(0, 8);

  const handleCopy = () => {
    const textContent = `QUESTION INTELLIGENCE - HIGH-YIELD EXAM REVISION SHEET
Course: ${selectedCourse === 'all' ? 'All Subjects' : selectedCourse}
Target Topic: ${topic || 'All High-Yield Chapters'}

==================================================
1. TOP HIGH-PROBABILITY TOPICS RANKING
==================================================
${topTopics.slice(0, 5).map((t, i) => `${i + 1}. ${t.topic} (Importance: ${t.importanceScore}/100, Appeared: ${t.frequency} times, Last: ${t.lastAppearedYear}, Avg Marks: ${t.avgMarks})`).join('\n')}

==================================================
2. TOP REPEATED & HIGH-RECURRENCE QUESTIONS
==================================================
${repeatedClusters.map((c, i) => `${i + 1}. [${c.topic}] "${c.canonicalTitle}"\n   - Appeared in: ${c.years.join(', ')} (${c.matchType} Match, Avg ${c.avgMarks} Marks)`).join('\n\n')}

==================================================
3. REVISION GUIDELINES & FORMULAS
==================================================
${guideNotes}`;

    navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 print:p-0 print:bg-white print:static">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden print:max-w-none print:max-h-none print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70 print:hidden">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                High-Yield Exam Preparation Cheatsheet
              </h2>
              <p className="text-xs text-slate-400">
                Synthesized from past exam recurrence patterns, marks weights, and recency scores
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable / Viewable Sheet Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-100 print:text-black">
          {/* Header Banner */}
          <div className="border-b border-slate-800 print:border-black/20 pb-4">
            <div className="flex items-center space-x-2 text-indigo-400 print:text-indigo-700 text-xs font-bold uppercase tracking-wider mb-1">
              <GraduationCap className="w-4 h-4" />
              <span>Question Intelligence Revision Guide</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-100 print:text-black">
              {topic ? `${topic} — Master Cheatsheet` : `High-Yield Exam Sheet: ${selectedCourse === 'all' ? 'All Subjects' : selectedCourse}`}
            </h1>
            <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
              Generated on {new Date().toLocaleDateString()} • Based on verified 2021–2025 previous-year exam analytics
            </p>
          </div>

          {/* Section 1: Ranked Chapters */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-amber-400 print:text-amber-800 flex items-center space-x-1.5 uppercase tracking-wider">
              <Flame className="w-4 h-4" />
              <span>1. High-Yield Chapter Importance Ranking</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topTopics.slice(0, 6).map((t, idx) => (
                <div
                  key={t.topic}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 print:bg-slate-50 print:border-slate-300 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-indigo-400 print:text-indigo-700 w-5">#{idx + 1}</span>
                    <div>
                      <span className="font-bold text-slate-200 print:text-black block">{t.topic}</span>
                      <span className="text-[11px] text-slate-400 print:text-slate-600">
                        {t.frequency} times • Last: {t.lastAppearedYear} • Avg {t.avgMarks} M
                      </span>
                    </div>
                  </div>
                  <span className="font-bold px-2 py-0.5 rounded bg-amber-950/70 text-amber-300 print:bg-amber-100 print:text-amber-900 border border-amber-800/40">
                    {t.importanceScore}/100
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Top Repeated Questions */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-indigo-400 print:text-indigo-800 flex items-center space-x-1.5 uppercase tracking-wider">
              <Layers className="w-4 h-4" />
              <span>2. High-Probability Repeated Questions (Must-Solve)</span>
            </h3>

            <div className="space-y-2.5">
              {repeatedClusters.map((c, i) => (
                <div
                  key={c.clusterId}
                  className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 print:bg-slate-50 print:border-slate-300 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-cyan-400 print:text-cyan-800 bg-slate-900 print:bg-white px-2 py-0.5 rounded border border-slate-800 print:border-slate-300 text-[11px]">
                        {c.topic}
                      </span>
                      <span className="text-slate-400 print:text-slate-600 text-[11px]">
                        Appeared in: <strong>{c.years.join(', ')}</strong> ({c.matchType})
                      </span>
                    </div>
                    <span className="font-bold text-amber-400 print:text-amber-800 text-[11px]">
                      {c.avgMarks} Marks
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 print:text-black font-medium leading-relaxed">
                    <strong>Q{i + 1}:</strong> {c.canonicalTitle}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Notes & Key Takeaways */}
          <div className="space-y-2 pt-2 border-t border-slate-800 print:border-slate-300">
            <h3 className="text-sm font-bold text-cyan-400 print:text-cyan-800 uppercase tracking-wider">
              3. Key Exam Solving Tips & Core Formulas
            </h3>
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800 print:bg-white print:border-none text-xs text-slate-300 print:text-black leading-relaxed whitespace-pre-wrap font-sans">
              {loading ? 'Synthesizing revision notes...' : guideNotes}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
          >
            Close
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 border border-slate-700 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={handleCopy}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition shadow-md shadow-indigo-600/20"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Entire Sheet'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
