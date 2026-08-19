import React from 'react';
import { 
  Sparkles, 
  Upload, 
  BookOpen, 
  FileText, 
  Layers, 
  BarChart3, 
  GitCompare, 
  RotateCcw, 
  Cpu,
  GraduationCap
} from 'lucide-react';
import type { CourseInfo, ConfigInfo } from '../lib/api.js';

interface HeaderProps {
  activeTab: 'dashboard' | 'questions' | 'repeated' | 'topics' | 'papers';
  setActiveTab: (tab: 'dashboard' | 'questions' | 'repeated' | 'topics' | 'papers') => void;
  selectedCourse: string;
  setSelectedCourse: (course: string) => void;
  courses: CourseInfo[];
  config: ConfigInfo | null;
  onOpenUpload: () => void;
  onOpenStudyGuide: () => void;
  onOpenComparator: () => void;
  onResetDb: () => void;
  onToggleProvider: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedCourse,
  setSelectedCourse,
  courses,
  config,
  onOpenUpload,
  onOpenStudyGuide,
  onOpenComparator,
  onResetDb,
  onToggleProvider
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-slate-100 shadow-md">
      {/* Top Banner / System Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  Question Intelligence
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                  Exam Analytics
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Previous-Year Exam Paper Question Extractor & Pattern Intelligence
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* AI / NLP Engine Selector */}
            <button
              onClick={onToggleProvider}
              title="Click to cycle AI / NLP Engine (Free Public AI, Offline Deterministic, or Gemini)"
              className={`hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                config?.isAiEnabled
                  ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/60'
                  : 'bg-slate-800/80 border-slate-700 text-cyan-300 hover:bg-slate-700/80'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{config?.activeProvider ? (config.activeProvider.includes('Free') ? 'Free Public AI (No Key)' : config.activeProvider.includes('Gemini') ? 'Gemini AI' : 'Offline NLP (Free)') : 'Free Public AI'}</span>
            </button>

            {/* Quick Compare Tool */}
            <button
              onClick={onOpenComparator}
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition"
              title="Compare Question Similarity"
            >
              <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
              <span>Similarity Test</span>
            </button>

            {/* High-Yield Study Guide */}
            <button
              onClick={onOpenStudyGuide}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 transition shadow-sm"
              title="Generate High-Yield Revision Sheet"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Study Cheat Sheet</span>
              <span className="sm:hidden">Cheat Sheet</span>
            </button>

            {/* Upload Paper CTA */}
            <button
              onClick={onOpenUpload}
              className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-500 hover:to-blue-500 shadow-md shadow-indigo-600/25 transition active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Paper</span>
            </button>

            {/* Reset Database Button */}
            <button
              onClick={onResetDb}
              title="Reset to default 2021-2025 previous year exam questions"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Course Filter & Sub-Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 border-t border-slate-800 gap-2">
          {/* Course Selector Bar */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-slate-400">Course:</span>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              aria-label="Filter questions by course"
              className="bg-slate-800/90 border border-slate-700 text-slate-200 text-xs sm:text-sm rounded-lg px-2.5 py-1 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="all">All Courses & Subjects</option>
              {courses.map((c) => (
                <option key={c.courseCode} value={c.course}>
                  {c.courseCode}: {c.course} ({c.count} Qs)
                </option>
              ))}
            </select>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Intelligence Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('repeated')}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'repeated'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Repeated Questions</span>
            </button>

            <button
              onClick={() => setActiveTab('questions')}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'questions'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Question Explorer</span>
            </button>

            <button
              onClick={() => setActiveTab('topics')}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'topics'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Topic Analysis</span>
            </button>

            <button
              onClick={() => setActiveTab('papers')}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                activeTab === 'papers'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Papers Repository</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
