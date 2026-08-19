import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  RotateCcw, 
  Copy, 
  Check, 
  Edit3, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  Layers,
  HelpCircle,
  X
} from 'lucide-react';
import { api } from '../lib/api.js';
import type { ExtractedQuestion, FilterState, TopicStats } from '../types.js';

interface QuestionExplorerProps {
  questions: ExtractedQuestion[];
  totalQuestions: number;
  loading: boolean;
  topics: TopicStats[];
  filterState: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onQuestionUpdated: () => void;
}

export const QuestionExplorer: React.FC<QuestionExplorerProps> = ({
  questions,
  totalQuestions,
  loading,
  topics,
  filterState,
  onFilterChange,
  onResetFilters,
  onQuestionUpdated
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<ExtractedQuestion | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this extracted question?')) return;
    try {
      await api.deleteQuestion(id);
      onQuestionUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;
    setSavingEdit(true);
    try {
      await api.updateQuestion(editingQuestion.id, {
        questionNumber: editingQuestion.questionNumber,
        fullText: editingQuestion.fullText,
        marks: editingQuestion.marks,
        topic: editingQuestion.topic,
        difficulty: editingQuestion.difficulty,
        questionType: editingQuestion.questionType
      });
      setEditingQuestion(null);
      onQuestionUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Search & Main Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterState.searchQuery}
              onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
              placeholder="Search by question text, theorem name, formulas (e.g. Thevenin, KCL, AVL, BCNF)..."
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            {filterState.searchQuery && (
              <button
                onClick={() => onFilterChange({ searchQuery: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filter Controls */}
          <div className="flex items-center space-x-2">
            {/* Topic Filter */}
            <select
              value={filterState.topic}
              onChange={(e) => onFilterChange({ topic: e.target.value })}
              aria-label="Filter questions by chapter or topic"
              className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="all">All Topics ({topics.length})</option>
              {topics.map(t => (
                <option key={t.topic} value={t.topic}>
                  {t.topic} ({t.frequency} Qs)
                </option>
              ))}
            </select>

            {/* Exam Type */}
            <select
              value={filterState.examType}
              onChange={(e) => onFilterChange({ examType: e.target.value })}
              aria-label="Filter questions by exam type"
              className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="all">All Exams</option>
              <option value="Mid">Mid Term</option>
              <option value="Final">Final Exam</option>
              <option value="Quiz">Quiz</option>
            </select>

            {/* Toggle Advanced Filters */}
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`p-2 rounded-lg border text-xs font-semibold flex items-center space-x-1 transition ${
                showAdvancedFilters || filterState.repeatedOnly || filterState.minMarks > 0
                  ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-950 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
              title="Advanced Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {/* Reset Filters */}
            <button
              onClick={onResetFilters}
              title="Reset all filters"
              className="p-2 rounded-lg bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-700 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Advanced Filters Expandable Drawer */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {/* Repeated Only Toggle */}
            <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded-lg border border-slate-800">
              <input
                type="checkbox"
                id="repeatedOnly"
                checked={filterState.repeatedOnly}
                onChange={(e) => onFilterChange({ repeatedOnly: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded bg-slate-900 border-slate-700 focus:ring-indigo-500"
              />
              <label htmlFor="repeatedOnly" className="text-xs font-medium text-slate-200 cursor-pointer flex items-center">
                <Layers className="w-3.5 h-3.5 text-indigo-400 mr-1" />
                Repeated Questions Only
              </label>
            </div>

            {/* Question Type */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Question Type</label>
              <select
                value={filterState.questionType}
                onChange={(e) => onFilterChange({ questionType: e.target.value })}
                aria-label="Filter by question format type"
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Types</option>
                <option value="Derivation">Derivation</option>
                <option value="Numerical">Numerical Problem</option>
                <option value="Theoretical">Theoretical</option>
                <option value="Definition">Definition</option>
                <option value="Design">Design</option>
                <option value="Short Note">Short Note</option>
                <option value="Conceptual">Conceptual</option>
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Difficulty</label>
              <select
                value={filterState.difficulty}
                onChange={(e) => onFilterChange({ difficulty: e.target.value })}
                aria-label="Filter by question difficulty level"
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy (1-4 Marks)</option>
                <option value="Medium">Medium (5-8 Marks)</option>
                <option value="Hard">Hard (9-15 Marks)</option>
              </select>
            </div>

            {/* Min Marks */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                Min Marks: {filterState.minMarks || 0}
              </label>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={filterState.minMarks}
                onChange={(e) => onFilterChange({ minMarks: parseInt(e.target.value, 10) })}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* Result Count Header */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-slate-400">
          Showing <strong className="text-slate-100">{questions.length}</strong> of {totalQuestions} questions
        </span>
        {filterState.repeatedOnly && (
          <span className="text-xs font-bold text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/40">
            Filtering Repeated Clusters
          </span>
        )}
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
          <HelpCircle className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-200">No questions matched your search criteria</h3>
          <p className="text-xs text-slate-400 mt-1">Try resetting filters or adjusting keywords.</p>
          <button
            onClick={onResetFilters}
            className="mt-4 px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div
              key={q.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm transition space-y-3"
            >
              {/* Question Metadata Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-xs font-extrabold text-cyan-400 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800">
                    {q.year} {q.examType}
                  </span>
                  <span className="text-xs font-bold text-slate-300 bg-slate-800 px-2 py-1 rounded-md">
                    {q.questionNumber}
                  </span>
                  <span className="text-xs font-bold text-indigo-400 bg-indigo-950/80 px-2.5 py-1 rounded-md border border-indigo-800/40">
                    {q.topic}
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                    q.difficulty === 'Hard' ? 'bg-rose-950 text-rose-300 border border-rose-800/40' :
                    q.difficulty === 'Medium' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                    'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                  }`}>
                    {q.difficulty}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    {q.questionType}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-extrabold text-amber-400 bg-amber-950/60 px-2.5 py-1 rounded-md border border-amber-800/40">
                    {q.marks} Marks
                  </span>

                  {/* Copy Text */}
                  <button
                    onClick={() => handleCopy(q.fullText, q.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                    title="Copy question text"
                  >
                    {copiedId === q.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  {/* Edit Question */}
                  <button
                    onClick={() => setEditingQuestion(q)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                    title="Edit question text / marks"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete Question */}
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                    title="Delete question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Body Text */}
              <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">
                {q.fullText}
              </p>

              {/* Course & University Footnote */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/60">
                <span>Course: <strong className="text-slate-400">{q.course} ({q.courseCode})</strong></span>
                <span>{q.university || 'State University'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100">Edit Extracted Question</h3>
              <button
                onClick={() => setEditingQuestion(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Question Number</label>
                  <input
                    type="text"
                    value={editingQuestion.questionNumber}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, questionNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Marks</label>
                  <input
                    type="number"
                    value={editingQuestion.marks}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, marks: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Topic / Chapter</label>
                <input
                  type="text"
                  value={editingQuestion.topic}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, topic: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Question Text</label>
                <textarea
                  value={editingQuestion.fullText}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, fullText: e.target.value })}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Difficulty</label>
                  <select
                    value={editingQuestion.difficulty}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, difficulty: e.target.value as any })}
                    aria-label="Edit question difficulty level"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Type</label>
                  <select
                    value={editingQuestion.questionType}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, questionType: e.target.value as any })}
                    aria-label="Edit question format type"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="Theoretical">Theoretical</option>
                    <option value="Numerical">Numerical</option>
                    <option value="Derivation">Derivation</option>
                    <option value="Definition">Definition</option>
                    <option value="Design">Design</option>
                    <option value="Short Note">Short Note</option>
                    <option value="Conceptual">Conceptual</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
