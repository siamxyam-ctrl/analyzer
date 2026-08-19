import React from 'react';
import { 
  TrendingUp, 
  Flame, 
  FileCheck, 
  Layers, 
  Award, 
  AlertCircle, 
  ArrowUpRight,
  Clock,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  CartesianGrid,
  Legend
} from 'recharts';
import type { IntelligenceSummary, TopicStats, QuestionCluster } from '../types.js';

interface DashboardViewProps {
  summary: IntelligenceSummary | null;
  loading: boolean;
  onSelectTopic: (topic: string) => void;
  onSelectCluster: (cluster: QuestionCluster) => void;
  onOpenStudyGuide: () => void;
  onNavigateToQuestions: () => void;
}

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  loading,
  onSelectTopic,
  onSelectCluster,
  onOpenStudyGuide,
  onNavigateToQuestions
}) => {
  if (loading || !summary) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400 font-medium">Synthesizing exam paper intelligence...</p>
      </div>
    );
  }

  const {
    totalPapers,
    totalQuestions,
    totalTopics,
    repeatedQuestionsCount,
    repetitionRate,
    topTopics,
    highYieldQuestions,
    yearBreakdown,
    topicDistribution,
    marksDistribution,
    questionTypeDistribution
  } = summary;

  return (
    <div className="space-y-8 pb-12">
      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Exam Papers</span>
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-100">{totalPapers}</span>
            <span className="text-xs text-slate-400">analyzed (2021–2025)</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Full question text & marks indexed</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Extracted Questions</span>
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-100">{totalQuestions}</span>
            <span className="text-xs text-slate-400">across {totalTopics} chapters</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Categorized by type & difficulty</p>
        </div>

        {/* Metric 3: Repetition Rate */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Repetition Rate</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-emerald-400">{repetitionRate}%</span>
            <span className="text-xs text-emerald-500/80 font-medium">({repeatedQuestionsCount} questions)</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Repeated or slightly reworded</p>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">High-Yield Clusters</span>
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-100">{highYieldQuestions.length}</span>
            <span className="text-xs text-purple-400 font-medium">≥ 80+ Importance</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">High exam appearance probability</p>
        </div>
      </div>

      {/* SECTION 1: IMPORTANT TOPICS LEADERBOARD */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <Flame className="w-5 h-5 text-amber-400" />
              <span>Chapter & Topic Importance Score</span>
            </h2>
            <p className="text-xs text-slate-400">
              Ranked dynamically by Frequency, Recency Decay, Mark Weightage, and Repetition Consistency
            </p>
          </div>
          <button
            onClick={onOpenStudyGuide}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Study Cheatsheet</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topTopics.slice(0, 6).map((item) => (
            <div
              key={item.topic}
              onClick={() => onSelectTopic(item.topic)}
              className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/60 rounded-xl p-5 transition cursor-pointer relative overflow-hidden shadow-sm"
            >
              {/* Importance Score Badge Bar */}
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-2">
                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition line-clamp-1">
                    {item.topic}
                  </h3>
                  <span className="text-[11px] text-slate-400">{item.course}</span>
                </div>

                {/* Score Circle */}
                <div className="flex flex-col items-end">
                  <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    item.importanceScore >= 85
                      ? 'bg-amber-950/80 text-amber-300 border border-amber-700/50'
                      : item.importanceScore >= 70
                      ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-700/50'
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    {item.importanceScore}/100
                  </div>
                  <span className="text-[9px] text-slate-500 uppercase mt-0.5 font-semibold">Importance</span>
                </div>
              </div>

              {/* Stats Row */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-950/50 rounded-lg py-1.5 px-1">
                  <div className="text-xs font-bold text-slate-200">{item.frequency} times</div>
                  <div className="text-[10px] text-slate-500">Appeared</div>
                </div>
                <div className="bg-slate-950/50 rounded-lg py-1.5 px-1">
                  <div className="text-xs font-bold text-cyan-400">{item.lastAppearedYear}</div>
                  <div className="text-[10px] text-slate-500">Last Year</div>
                </div>
                <div className="bg-slate-950/50 rounded-lg py-1.5 px-1">
                  <div className="text-xs font-bold text-amber-400">{item.avgMarks} M</div>
                  <div className="text-[10px] text-slate-500">Avg Marks</div>
                </div>
              </div>

              {/* Trend & Probability */}
              <div className="mt-3 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-1.5">
                  <span className={`w-2 h-2 rounded-full ${
                    item.trend === 'Critical' ? 'bg-rose-500 animate-pulse' :
                    item.trend === 'Rising' ? 'bg-emerald-400' : 'bg-slate-400'
                  }`} />
                  <span className="text-slate-400 text-[11px]">
                    {item.trend === 'Critical' ? '🔥 Critical Recurring' : `${item.trend} Trend`}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-indigo-400 group-hover:underline flex items-center">
                  Prob: {item.predictedProbability}% <ChevronRight className="w-3 h-3 ml-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: TOP REPEATED QUESTIONS SPOTLIGHT */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>Questions That Appeared Multiple Times (Repeated / Reworded)</span>
            </h2>
            <p className="text-xs text-slate-400">
              High-recurrence exam questions detected via exact match, word stemming, and semantic similarity
            </p>
          </div>
          <button
            onClick={onNavigateToQuestions}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
          >
            <span>View All Questions</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {highYieldQuestions.slice(0, 5).map((cluster) => (
            <div
              key={cluster.clusterId}
              onClick={() => onSelectCluster(cluster)}
              className="p-4 bg-slate-950/60 border border-slate-800/90 hover:border-indigo-500/50 rounded-xl transition cursor-pointer group"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-xs font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800/50">
                      {cluster.topic}
                    </span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                      cluster.matchType === 'Exact'
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/40'
                        : cluster.matchType === 'Reworded'
                        ? 'bg-blue-950/80 text-blue-300 border border-blue-800/40'
                        : 'bg-purple-950/80 text-purple-300 border border-purple-800/40'
                    }`}>
                      {cluster.matchType} Match
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      Avg: <strong className="text-slate-200">{cluster.avgMarks} Marks</strong>
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-200 group-hover:text-indigo-200 transition line-clamp-2">
                    "{cluster.canonicalTitle}"
                  </p>
                </div>

                {/* Years Timeline Badges */}
                <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-1">
                  <div className="flex flex-wrap gap-1 justify-end">
                    {cluster.years.map((yr) => (
                      <span
                        key={yr}
                        className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700"
                      >
                        {yr}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10px] text-amber-400 font-semibold mt-1">
                    Asked {cluster.questionCount} times
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: VISUAL INTELLIGENCE CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Topic Frequency Bar Chart */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Topic Frequency & Marks Weightage</h3>
              <p className="text-xs text-slate-400">Total occurrences across all previous papers</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicDistribution.slice(0, 7)} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis 
                  dataKey="topic" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  interval={0}
                  tickFormatter={(val) => val.length > 12 ? val.slice(0, 12) + '..' : val}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} 
                />
                <Bar dataKey="count" name="Questions Count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Year-wise Question Trends */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Year-Wise Question Volume & Marks Trend</h3>
              <p className="text-xs text-slate-400">Evolution from 2021 to 2025</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={yearBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                <Area type="monotone" dataKey="count" name="Questions" stroke="#06b6d4" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Marks Distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Marks Distribution Pattern</h3>
              <p className="text-xs text-slate-400">Short notes vs medium numericals vs 10+ mark derivations</p>
            </div>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marksDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={10} angle={-15} textAnchor="end" />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                <Bar dataKey="count" name="Questions" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Question Type Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Question Types & Formats</h3>
              <p className="text-xs text-slate-400">Derivation, Numerical, Theoretical, Definitions</p>
            </div>
          </div>
          <div className="h-60 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={questionTypeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="type"
                  label={({ type, percent }) => `${type} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {questionTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
