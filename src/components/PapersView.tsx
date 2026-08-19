import React, { useState } from 'react';
import { 
  FileText, 
  Trash2, 
  Calendar, 
  Award, 
  Layers, 
  GraduationCap, 
  Eye, 
  CheckCircle2,
  AlertTriangle,
  Upload
} from 'lucide-react';
import { api } from '../lib/api.js';
import type { ExamPaper, ExtractedQuestion } from '../types.js';

interface PapersViewProps {
  papers: ExamPaper[];
  loading: boolean;
  onPaperDeleted: () => void;
  onOpenUpload: () => void;
}

export const PapersView: React.FC<PapersViewProps> = ({
  papers,
  loading,
  onPaperDeleted,
  onOpenUpload
}) => {
  const [selectedPaperDetails, setSelectedPaperDetails] = useState<{ paper: ExamPaper; questions: ExtractedQuestion[] } | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const handleViewPaper = async (paper: ExamPaper) => {
    setLoadingDetails(true);
    try {
      const details = await api.getPaperById(paper.id);
      setSelectedPaperDetails(details);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDeletePaper = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this question paper and all its extracted questions?')) return;
    try {
      await api.deletePaper(id);
      if (selectedPaperDetails?.paper.id === id) {
        setSelectedPaperDetails(null);
      }
      onPaperDeleted();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span>Uploaded Question Papers Repository ({papers.length})</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Previous-year university examination papers processed and stored in the intelligence database
          </p>
        </div>

        <button
          onClick={onOpenUpload}
          className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New Paper</span>
        </button>
      </div>

      {/* Grid of Papers */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : papers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
          <FileText className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-200">No question papers uploaded yet</h3>
          <p className="text-xs text-slate-400 mt-1">Upload PDF or text papers to build your intelligence database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {papers.map((paper) => (
            <div
              key={paper.id}
              onClick={() => handleViewPaper(paper)}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/60 rounded-xl p-5 shadow-sm transition cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-xs font-extrabold text-cyan-400 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800">
                    {paper.year} {paper.examType}
                  </span>
                  <button
                    onClick={(e) => handleDeletePaper(paper.id, e)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                    title="Delete paper"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-3">
                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition">
                    {paper.course}
                  </h3>
                  <span className="text-xs font-semibold text-indigo-400">{paper.courseCode}</span>
                </div>

                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  {paper.university} • {paper.department}
                </p>
              </div>

              {/* Stats Footer */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  <strong className="text-slate-200">{paper.questionsCount}</strong> Questions
                </span>
                <span className="text-amber-400 font-semibold">
                  {paper.totalMarks} Total Marks
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Paper Detailed Modal */}
      {selectedPaperDetails && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-extrabold text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    {selectedPaperDetails.paper.year} {selectedPaperDetails.paper.examType}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">{selectedPaperDetails.paper.courseCode}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-100 mt-1">
                  {selectedPaperDetails.paper.course}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPaperDetails(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold px-2 py-1"
              >
                ✕
              </button>
            </div>

            {/* Questions list */}
            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Extracted Questions ({selectedPaperDetails.questions.length})
              </span>

              {selectedPaperDetails.questions.map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded">
                        {q.questionNumber}
                      </span>
                      <span className="text-indigo-400 font-bold bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/40 text-[11px]">
                        {q.topic}
                      </span>
                    </div>
                    <span className="font-bold text-amber-400 text-[11px]">
                      {q.marks} Marks
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    {q.fullText}
                  </p>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
              <button
                onClick={() => setSelectedPaperDetails(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
