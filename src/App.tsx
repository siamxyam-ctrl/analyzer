import React, { useState, useEffect, useCallback } from 'react';
import { api, type CourseInfo, type ConfigInfo } from './lib/api.js';
import type { 
  IntelligenceSummary, 
  ExtractedQuestion, 
  ExamPaper, 
  QuestionCluster, 
  TopicStats, 
  FilterState 
} from './types.js';
import { Header } from './components/Header.js';
import { DashboardView } from './components/DashboardView.js';
import { RepeatedQuestionsView } from './components/RepeatedQuestionsView.js';
import { QuestionExplorer } from './components/QuestionExplorer.js';
import { TopicAnalysisView } from './components/TopicAnalysisView.js';
import { PapersView } from './components/PapersView.js';
import { UploadModal } from './components/UploadModal.js';
import { StudyGuideModal } from './components/StudyGuideModal.js';
import { GitCompare, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'questions' | 'repeated' | 'topics' | 'papers'>('dashboard');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  
  // Data States
  const [courses, setCourses] = useState<CourseInfo[]>([]);
  const [summary, setSummary] = useState<IntelligenceSummary | null>(null);
  const [questions, setQuestions] = useState<ExtractedQuestion[]>([]);
  const [totalQuestionsCount, setTotalQuestionsCount] = useState<number>(0);
  const [papers, setPapers] = useState<ExamPaper[]>([]);
  const [clusters, setClusters] = useState<QuestionCluster[]>([]);
  const [config, setConfig] = useState<ConfigInfo | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Selected sub-elements
  const [selectedTopicName, setSelectedTopicName] = useState<string | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<QuestionCluster | null>(null);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isStudyGuideOpen, setIsStudyGuideOpen] = useState(false);
  const [targetStudyTopic, setTargetStudyTopic] = useState<string | undefined>(undefined);

  // Global Filter State for Question Explorer
  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: '',
    course: 'all',
    topic: 'all',
    examType: 'all',
    yearStart: 2020,
    yearEnd: 2026,
    minMarks: 0,
    maxMarks: 20,
    questionType: 'all',
    difficulty: 'all',
    repeatedOnly: false,
    sortBy: 'importance'
  });

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Initial configuration and courses loading
  const loadInitialData = async () => {
    try {
      const [coursesData, configData] = await Promise.all([
        api.getCourses(),
        api.getConfig()
      ]);
      setCourses(coursesData);
      setConfig(configData);
    } catch (err) {
      console.error('Failed to load initial config/courses:', err);
    }
  };

  // 2. Fetch summary & analytics based on active course
  const loadIntelligenceData = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryData, clustersData, papersData] = await Promise.all([
        api.getSummary(selectedCourse),
        api.getClusters(selectedCourse),
        api.getPapers(selectedCourse)
      ]);
      setSummary(summaryData);
      setClusters(clustersData);
      setPapers(papersData);
      if (summaryData.topTopics.length > 0 && !selectedTopicName) {
        setSelectedTopicName(summaryData.topTopics[0].topic);
      }
    } catch (err) {
      console.error('Failed to load intelligence summary:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCourse, selectedTopicName]);

  // 3. Fetch questions list matching filters
  const loadFilteredQuestions = useCallback(async () => {
    try {
      const res = await api.getQuestions({
        ...filterState,
        course: selectedCourse !== 'all' ? selectedCourse : filterState.course
      });
      setQuestions(res.questions);
      setTotalQuestionsCount(res.total);
    } catch (err) {
      console.error('Failed to load questions:', err);
    }
  }, [filterState, selectedCourse]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadIntelligenceData();
  }, [loadIntelligenceData]);

  useEffect(() => {
    loadFilteredQuestions();
  }, [loadFilteredQuestions]);

  // Handle Course Change
  const handleCourseChange = (course: string) => {
    setSelectedCourse(course);
    setFilterState(prev => ({ ...prev, course, topic: 'all' }));
  };

  // Filter updates
  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilterState(prev => ({ ...prev, ...updates }));
  };

  const handleResetFilters = () => {
    setFilterState({
      searchQuery: '',
      course: selectedCourse !== 'all' ? selectedCourse : 'all',
      topic: 'all',
      examType: 'all',
      yearStart: 2020,
      yearEnd: 2026,
      minMarks: 0,
      maxMarks: 20,
      questionType: 'all',
      difficulty: 'all',
      repeatedOnly: false,
      sortBy: 'importance'
    });
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('Reset database to default previous exam papers (2021-2025)?')) return;
    try {
      const res = await api.resetDatabase();
      showToast(res.message, 'info');
      await loadInitialData();
      await loadIntelligenceData();
      await loadFilteredQuestions();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleProvider = async () => {
    let nextMode: 'deterministic' | 'free_ai' | 'gemini' = 'free_ai';
    if (config?.activeProvider.includes('Free Public')) {
      nextMode = 'deterministic';
    } else if (config?.activeProvider.includes('Deterministic')) {
      nextMode = config.geminiKeyConfigured ? 'gemini' : 'free_ai';
    } else {
      nextMode = 'free_ai';
    }

    try {
      const res = await api.setMode(nextMode);
      setConfig(prev => prev ? { ...prev, isAiEnabled: res.isAiEnabled, activeProvider: res.activeProvider } : null);
      showToast(`Active: ${res.activeProvider}`, 'info');
    } catch (e) {
      console.error(e);
    }
  };

  const handleTopicClickFromDashboard = (topic: string) => {
    setSelectedTopicName(topic);
    setActiveTab('topics');
  };

  const handleClusterClickFromDashboard = (cluster: QuestionCluster) => {
    setSelectedCluster(cluster);
    setActiveTab('repeated');
  };

  const handleOpenTopicStudyGuide = (topicName: string) => {
    setTargetStudyTopic(topicName);
    setIsStudyGuideOpen(true);
  };

  const handleOpenGeneralStudyGuide = () => {
    setTargetStudyTopic(undefined);
    setIsStudyGuideOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`px-4 py-2.5 rounded-xl shadow-xl border flex items-center space-x-2 text-xs font-semibold ${
            toastMessage.type === 'error'
              ? 'bg-rose-950 border-rose-800 text-rose-200'
              : toastMessage.type === 'info'
              ? 'bg-cyan-950 border-cyan-800 text-cyan-200'
              : 'bg-emerald-950 border-emerald-800 text-emerald-200'
          }`}>
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Top Navigation & Controls */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCourse={selectedCourse}
        setSelectedCourse={handleCourseChange}
        courses={courses}
        config={config}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenStudyGuide={handleOpenGeneralStudyGuide}
        onOpenComparator={() => setActiveTab('repeated')}
        onResetDb={handleResetDatabase}
        onToggleProvider={handleToggleProvider}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            summary={summary}
            loading={loading}
            onSelectTopic={handleTopicClickFromDashboard}
            onSelectCluster={handleClusterClickFromDashboard}
            onOpenStudyGuide={handleOpenGeneralStudyGuide}
            onNavigateToQuestions={() => setActiveTab('questions')}
          />
        )}

        {activeTab === 'repeated' && (
          <RepeatedQuestionsView
            clusters={clusters}
            loading={loading}
            selectedCluster={selectedCluster}
            onSelectCluster={setSelectedCluster}
          />
        )}

        {activeTab === 'questions' && (
          <QuestionExplorer
            questions={questions}
            totalQuestions={totalQuestionsCount}
            loading={loading}
            topics={summary?.topTopics || []}
            filterState={filterState}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            onQuestionUpdated={() => {
              loadFilteredQuestions();
              loadIntelligenceData();
            }}
          />
        )}

        {activeTab === 'topics' && (
          <TopicAnalysisView
            topics={summary?.topTopics || []}
            questions={questions}
            selectedTopicName={selectedTopicName}
            onSelectTopic={setSelectedTopicName}
            onGenerateStudyGuide={handleOpenTopicStudyGuide}
          />
        )}

        {activeTab === 'papers' && (
          <PapersView
            papers={papers}
            loading={loading}
            onPaperDeleted={() => {
              loadIntelligenceData();
              loadFilteredQuestions();
              showToast('Paper and extracted questions removed', 'info');
            }}
            onOpenUpload={() => setIsUploadOpen(true)}
          />
        )}
      </main>

      {/* Upload Question Paper Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onPaperUploaded={() => {
          loadInitialData();
          loadIntelligenceData();
          loadFilteredQuestions();
          showToast('Exam paper uploaded & questions extracted successfully!', 'success');
        }}
      />

      {/* Study Cheatsheet Modal */}
      <StudyGuideModal
        isOpen={isStudyGuideOpen}
        onClose={() => setIsStudyGuideOpen(false)}
        selectedCourse={selectedCourse}
        topic={targetStudyTopic}
        topTopics={summary?.topTopics || []}
        clusters={clusters}
      />
    </div>
  );
}
