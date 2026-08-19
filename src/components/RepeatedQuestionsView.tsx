import React, { useState } from 'react';
import { 
  Layers, 
  GitCompare, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Calendar, 
  Award, 
  CheckCircle2, 
  HelpCircle,
  Clock,
  ArrowRight,
  Filter
} from 'lucide-react';
import { api } from '../lib/api.js';
import type { QuestionCluster, MatchType } from '../types.js';

interface RepeatedQuestionsViewProps {
  clusters: QuestionCluster[];
  loading: boolean;
  selectedCluster: QuestionCluster | null;
  onSelectCluster: (cluster: QuestionCluster | null) => void;
}

export const RepeatedQuestionsView: React.FC<RepeatedQuestionsViewProps> = ({
  clusters,
  loading,
  selectedCluster,
  onSelectCluster
}) => {
  const [matchTypeFilter, setMatchTypeFilter] = useState<'all' | MatchType>('all');
  const [expandedClusterId, setExpandedClusterId] = useState<string | null>(null);

  // Comparator states
  const [compareQ1, setCompareQ1] = useState('State and explain Thevenin\'s theorem with necessary circuit diagrams.');
  const [compareQ2, setCompareQ2] = useState('Explain Thevenin theorem with necessary conditions and draw its equivalent circuit.');
  const [comparing, setComparing] = useState(false);
  const [compareResult, setCompareResult] = useState<{ score: number; matchType: string; reason?: string } | null>(null);

  const repeatedClusters = clusters.filter(c => c.questionCount > 1);
  const filteredClusters = repeatedClusters.filter(c => {
    if (matchTypeFilter !== 'all' && c.matchType !== matchTypeFilter) return false;
    return true;
  });

  const handleRunComparison = async () => {
    if (!compareQ1.trim() || !compareQ2.trim()) return;
    setComparing(true);
    try {
      const res = await api.compareQuestions(compareQ1, compareQ2);
      setCompareResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setComparing(false);
    }
  };

  const toggleExpand = (clusterId: string) => {
    setExpandedClusterId(prev => prev === clusterId ? null : clusterId);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Intro Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
              <Layers className="w-6 h-6 text-indigo-400" />
              <span>Repeated & High-Recurrence Question Clusters</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Our deterministic NLP engine identifies questions that are <strong>Exactly Repeated</strong>, 
              <strong> Slightly Reworded</strong>, or <strong>Conceptually Similar</strong> across previous-year exams.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950/70 p-1.5 rounded-lg border border-slate-800 self-start md:self-auto">
            <span className="text-xs text-slate-400 font-medium px-2 flex items-center">
              <Filter className="w-3.5 h-3.5 mr-1" /> Match:
            </span>
            <button
              onClick={() => setMatchTypeFilter('all')}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                matchTypeFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({repeatedClusters.length})
            </button>
            <button
              onClick={() => setMatchTypeFilter('Exact')}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                matchTypeFilter === 'Exact' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Exact
            </button>
            <button
              onClick={() => setMatchTypeFilter('Reworded')}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                matchTypeFilter === 'Reworded' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Reworded
            </button>
            <button
              onClick={() => setMatchTypeFilter('Conceptually Similar')}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                matchTypeFilter === 'Conceptually Similar' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Conceptual
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: INTERACTIVE QUESTION SIMILARITY TEST LAB */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <GitCompare className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-100">Live Question Similarity Lab</h3>
          </div>
          <span className="text-[11px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
            Deterministic TF-IDF & Levenshtein
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Compare any two exam questions in real-time to inspect how the repetition algorithm scores wording differences.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Question Formulation A (e.g. 2022 Exam)
            </label>
            <textarea
              value={compareQ1}
              onChange={(e) => setCompareQ1(e.target.value)}
              rows={3}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              placeholder="Enter first question text..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Question Formulation B (e.g. 2025 Exam)
            </label>
            <textarea
              value={compareQ2}
              onChange={(e) => setCompareQ2(e.target.value)}
              rows={3}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              placeholder="Enter second question text..."
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={handleRunComparison}
            disabled={comparing}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{comparing ? 'Analyzing Similarity...' : 'Run Similarity Test'}</span>
          </button>

          {compareResult && (
            <div className="flex items-center space-x-3 bg-slate-950 px-3.5 py-1.5 rounded-lg border border-slate-700">
              <span className="text-xs text-slate-400 font-medium">Similarity:</span>
              <span className="text-sm font-extrabold text-cyan-300">
                {(compareResult.score * 100).toFixed(0)}%
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                compareResult.matchType === 'Exact' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                compareResult.matchType === 'Reworded' ? 'bg-blue-950 text-blue-300 border border-blue-800' :
                'bg-purple-950 text-purple-300 border border-purple-800'
              }`}>
                {compareResult.matchType}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: REPEATED QUESTION CLUSTERS MATRIX */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
          <span>Detected Clusters ({filteredClusters.length})</span>
        </h3>

        {filteredClusters.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
            <HelpCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-sm text-slate-300 font-medium">No clusters found matching filter criteria.</p>
          </div>
        ) : (
          filteredClusters.map((cluster) => {
            const isExpanded = expandedClusterId === cluster.clusterId;
            return (
              <div
                key={cluster.clusterId}
                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition hover:border-slate-700"
              >
                {/* Cluster Header Bar */}
                <div
                  onClick={() => toggleExpand(cluster.clusterId)}
                  className="p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900 hover:bg-slate-850 transition"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-indigo-400 bg-indigo-950/80 px-2.5 py-0.5 rounded border border-indigo-800/40">
                        {cluster.topic}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        cluster.matchType === 'Exact'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                          : cluster.matchType === 'Reworded'
                          ? 'bg-blue-950 text-blue-300 border border-blue-800/40'
                          : 'bg-purple-950 text-purple-300 border border-purple-800/40'
                      }`}>
                        {cluster.matchType} Match
                      </span>
                      <span className="text-xs text-amber-400 font-semibold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/30">
                        Appeared {cluster.questionCount} times
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-100">
                      "{cluster.canonicalTitle}"
                    </h4>
                  </div>

                  {/* Year Timeline Badges & Expand Trigger */}
                  <div className="flex items-center space-x-3 self-end md:self-center">
                    <div className="flex flex-wrap gap-1">
                      {cluster.years.map(yr => (
                        <span
                          key={yr}
                          className="text-xs font-extrabold px-2.5 py-1 rounded-md bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm"
                        >
                          {yr}
                        </span>
                      ))}
                    </div>

                    <button
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                      aria-label="Toggle cluster occurrences"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Occurrences Comparison */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/70 p-5 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Historical Formulations Across Exams ({cluster.occurrences.length})
                      </span>
                      <span className="text-xs text-slate-400">
                        Average Marks: <strong className="text-slate-200">{cluster.avgMarks}</strong>
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {cluster.occurrences.map((occ, idx) => (
                        <div
                          key={occ.questionId}
                          className="p-3.5 rounded-lg bg-slate-900 border border-slate-800/80 hover:border-indigo-500/40 transition"
                        >
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/50">
                                {occ.year} {occ.examType}
                              </span>
                              <span className="text-slate-300 font-bold">
                                {occ.questionNumber}
                              </span>
                              <span className="text-slate-400 text-[11px]">
                                ({occ.course})
                              </span>
                            </div>

                            <span className="font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40 text-[11px]">
                              {occ.marks} Marks
                            </span>
                          </div>

                          <p className="text-xs text-slate-200 font-medium pl-1 leading-relaxed">
                            {occ.fullText}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
