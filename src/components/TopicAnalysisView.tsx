import React, { useState } from 'react';
import { 
  BookOpen, 
  Flame, 
  Sparkles, 
  Clock, 
  Award, 
  BarChart2, 
  CheckCircle2, 
  TrendingUp, 
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import type { TopicStats, ExtractedQuestion } from '../types.js';

interface TopicAnalysisViewProps {
  topics: TopicStats[];
  questions: ExtractedQuestion[];
  selectedTopicName: string | null;
  onSelectTopic: (topic: string) => void;
  onGenerateStudyGuide: (topic: string) => void;
}

export const TopicAnalysisView: React.FC<TopicAnalysisViewProps> = ({
  topics,
  questions,
  selectedTopicName,
  onSelectTopic,
  onGenerateStudyGuide
}) => {
  const currentTopic = topics.find(t => t.topic === selectedTopicName) || topics[0];
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!currentTopic) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
        <BookOpen className="w-10 h-10 text-slate-500 mx-auto mb-3" />
        <p className="text-sm text-slate-300 font-medium">No topics available. Upload question papers to start analysis.</p>
      </div>
    );
  }

  const topicQuestions = questions.filter(q => q.topic.toLowerCase() === currentTopic.topic.toLowerCase());

  // Generate Year distribution data
  const yearCounts: { [yr: number]: number } = {};
  for (const yr of currentTopic.years) {
    yearCounts[yr] = 0;
  }
  for (const q of topicQuestions) {
    yearCounts[q.year] = (yearCounts[q.year] || 0) + 1;
  }
  const chartData = Object.entries(yearCounts).map(([yr, count]) => ({
    year: yr,
    occurrences: count
  }));

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Topic Selector Horizontal Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          {topics.map((t) => {
            const isSelected = t.topic === currentTopic.topic;
            return (
              <button
                key={t.topic}
                onClick={() => onSelectTopic(t.topic)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center space-x-2 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <span>{t.topic}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {t.importanceScore}/100
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Topic Detailed Dashboard */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
        {/* Header with Title & CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/40">
                Chapter Intelligence
              </span>
              <span className="text-xs text-slate-400 font-medium">({currentTopic.course})</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-100">{currentTopic.topic}</h2>
          </div>

          <button
            onClick={() => onGenerateStudyGuide(currentTopic.topic)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate High-Yield Revision Sheet</span>
          </button>
        </div>

        {/* 4 Score Highlights */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase">Importance Score</span>
            <div className="mt-2 flex items-baseline space-x-1.5">
              <span className="text-3xl font-extrabold text-amber-400">{currentTopic.importanceScore}</span>
              <span className="text-xs text-slate-500 font-bold">/100</span>
            </div>
            <span className="text-[11px] text-amber-500/80 font-medium mt-0.5 block">
              {currentTopic.importanceScore >= 85 ? '🔥 Critical Recurring' : 'High Priority Topic'}
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase">Exam Recurrence</span>
            <div className="mt-2 flex items-baseline space-x-1.5">
              <span className="text-3xl font-extrabold text-slate-100">{currentTopic.frequency}</span>
              <span className="text-xs text-slate-400">times</span>
            </div>
            <span className="text-[11px] text-cyan-400 font-medium mt-0.5 block">
              Last appeared: {currentTopic.lastAppearedYear}
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase">Marks Weight</span>
            <div className="mt-2 flex items-baseline space-x-1.5">
              <span className="text-3xl font-extrabold text-indigo-400">{currentTopic.avgMarks}</span>
              <span className="text-xs text-slate-400">Avg Marks / Q</span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium mt-0.5 block">
              Total: {currentTopic.totalMarks} Marks tested
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase">Exam Probability</span>
            <div className="mt-2 flex items-baseline space-x-1.5">
              <span className="text-3xl font-extrabold text-emerald-400">{currentTopic.predictedProbability}%</span>
            </div>
            <span className="text-[11px] text-emerald-500/80 font-medium mt-0.5 block">
              Next exam cycle estimate
            </span>
          </div>
        </div>

        {/* Year Distribution Mini Bar Chart */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">
            Historical Frequency Breakdown by Exam Year
          </h4>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                <Bar dataKey="occurrences" name="Questions" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* All Questions in this Topic */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
            <span>All Questions Tested Under "{currentTopic.topic}" ({topicQuestions.length})</span>
          </h4>

          <div className="space-y-2.5">
            {topicQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {q.year} {q.examType}
                    </span>
                    <span className="font-bold text-slate-300">
                      {q.questionNumber}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      q.difficulty === 'Hard' ? 'bg-rose-950 text-rose-300' :
                      q.difficulty === 'Medium' ? 'bg-amber-950 text-amber-300' :
                      'bg-emerald-950 text-emerald-300'
                    }`}>
                      {q.difficulty}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded">
                      {q.questionType}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40 text-[11px]">
                      {q.marks} Marks
                    </span>
                    <button
                      onClick={() => handleCopy(q.fullText, q.id)}
                      className="p-1 rounded text-slate-400 hover:text-slate-200"
                    >
                      {copiedId === q.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed pl-0.5">
                  {q.fullText}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
