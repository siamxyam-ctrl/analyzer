import type {
  ExamPaper,
  ExtractedQuestion,
  TopicStats,
  QuestionCluster,
  IntelligenceSummary,
  FilterState
} from '../types.js';
import { browserStorage } from './browserStorage.js';
import { calculateQuestionSimilarity } from '../../server/nlp/similarity.js';

export interface CourseInfo {
  course: string;
  courseCode: string;
  count: number;
  department?: string;
}

export interface ConfigInfo {
  activeProvider: string;
  isAiEnabled: boolean;
  geminiKeyConfigured: boolean;
}

export interface ParsePreviewResult {
  rawTextLength: number;
  sampleRawText: string;
  questionsCount: number;
  questions: ExtractedQuestion[];
}

export const api = {
  async getConfig(): Promise<ConfigInfo> {
    try {
      const res = await fetch('/api/config');
      if (res.ok) return await res.json();
    } catch {}
    return {
      activeProvider: 'Deterministic Rule-Based NLP Engine (Browser Mode)',
      isAiEnabled: false,
      geminiKeyConfigured: false
    };
  },

  async setMode(mode: 'deterministic' | 'free_ai' | 'gemini'): Promise<{ activeProvider: string; isAiEnabled: boolean }> {
    try {
      const res = await fetch('/api/config/mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode })
      });
      if (res.ok) return await res.json();
    } catch {}
    return {
      activeProvider: 'Deterministic Rule-Based NLP Engine (Browser Mode)',
      isAiEnabled: false
    };
  },

  async getCourses(): Promise<CourseInfo[]> {
    try {
      const res = await fetch('/api/courses');
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.getCourses();
  },

  async getPapers(course?: string): Promise<ExamPaper[]> {
    try {
      const url = course && course !== 'all' ? `/api/papers?course=${encodeURIComponent(course)}` : '/api/papers';
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.getPapers(course);
  },

  async getPaperById(id: string): Promise<{ paper: ExamPaper; questions: ExtractedQuestion[] }> {
    try {
      const res = await fetch(`/api/papers/${id}`);
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.getPaperById(id);
  },

  async deletePaper(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/papers/${id}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch {}
    return browserStorage.deletePaper(id);
  },

  async parsePreview(formData: FormData): Promise<ParsePreviewResult> {
    try {
      const res = await fetch('/api/papers/parse-preview', {
        method: 'POST',
        body: formData
      });
      if (res.ok) return await res.json();
    } catch {}

    // In-browser fallback parser
    const rawText = formData.get('rawText')?.toString() || '';
    const course = formData.get('course')?.toString() || 'Subject';
    const courseCode = formData.get('courseCode')?.toString() || 'SUB101';
    const examType = (formData.get('examType')?.toString() || 'Final') as any;
    const year = parseInt(formData.get('year')?.toString() || '2025', 10);
    const university = formData.get('university')?.toString() || 'State University';
    const department = formData.get('department')?.toString() || 'Engineering';

    const { extractQuestionsFromText } = await import('../../server/nlp/extractor.js');
    const questions = extractQuestionsFromText(rawText, {
      paperId: `temp-${Date.now()}`,
      course,
      courseCode,
      examType,
      year,
      university,
      department
    });

    return {
      rawTextLength: rawText.length,
      sampleRawText: rawText.slice(0, 500),
      questionsCount: questions.length,
      questions
    };
  },

  async uploadPaper(formData: FormData): Promise<{ success: boolean; paper: ExamPaper; questions: ExtractedQuestion[] }> {
    try {
      const res = await fetch('/api/papers/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) return await res.json();
    } catch {}

    // In-browser fallback saving
    const university = formData.get('university')?.toString() || 'State University';
    const department = formData.get('department')?.toString() || 'Engineering';
    const course = formData.get('course')?.toString() || 'Course';
    const courseCode = formData.get('courseCode')?.toString() || 'CRS101';
    const examType = (formData.get('examType')?.toString() || 'Final') as any;
    const year = parseInt(formData.get('year')?.toString() || '2025', 10);
    const paperId = `paper-${courseCode.toLowerCase().replace(/\s+/g, '-')}-${year}-${examType.toLowerCase()}-${Date.now().toString(36).slice(-4)}`;

    let finalQuestions: ExtractedQuestion[] = [];
    const customQStr = formData.get('customQuestions')?.toString();
    if (customQStr) {
      try {
        finalQuestions = JSON.parse(customQStr);
      } catch {}
    }

    const paper: ExamPaper = {
      id: paperId,
      university,
      department,
      course,
      courseCode,
      examType,
      year,
      filename: `Paper_${courseCode}_${year}.txt`,
      fileSize: '120 KB',
      uploadDate: new Date().toISOString(),
      totalMarks: finalQuestions.reduce((s, q) => s + (q.marks || 0), 0),
      questionsCount: finalQuestions.length
    };

    const curPapers = browserStorage.getPapers();
    curPapers.unshift(paper);
    browserStorage.save();

    return { success: true, paper, questions: finalQuestions };
  },

  async getQuestions(filters?: Partial<FilterState>): Promise<{ total: number; questions: ExtractedQuestion[] }> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        if (filters.searchQuery) params.set('searchQuery', filters.searchQuery);
        if (filters.course && filters.course !== 'all') params.set('course', filters.course);
        if (filters.topic && filters.topic !== 'all') params.set('topic', filters.topic);
        if (filters.examType && filters.examType !== 'all') params.set('examType', filters.examType);
        if (filters.questionType && filters.questionType !== 'all') params.set('questionType', filters.questionType);
        if (filters.difficulty && filters.difficulty !== 'all') params.set('difficulty', filters.difficulty);
        if (filters.yearStart !== undefined) params.set('yearStart', filters.yearStart.toString());
        if (filters.yearEnd !== undefined) params.set('yearEnd', filters.yearEnd.toString());
        if (filters.minMarks !== undefined) params.set('minMarks', filters.minMarks.toString());
        if (filters.maxMarks !== undefined) params.set('maxMarks', filters.maxMarks.toString());
        if (filters.repeatedOnly) params.set('repeatedOnly', 'true');
      }
      const res = await fetch(`/api/questions?${params.toString()}`);
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.getQuestions(filters);
  },

  async updateQuestion(id: string, updates: Partial<ExtractedQuestion>): Promise<ExtractedQuestion> {
    try {
      const res = await fetch(`/api/questions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.updateQuestion(id, updates);
  },

  async deleteQuestion(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch {}
    return browserStorage.deleteQuestion(id);
  },

  async getSummary(course?: string): Promise<IntelligenceSummary> {
    try {
      const url = course && course !== 'all' ? `/api/intelligence/summary?course=${encodeURIComponent(course)}` : '/api/intelligence/summary';
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.getSummary(course);
  },

  async getClusters(course?: string): Promise<QuestionCluster[]> {
    try {
      const url = course && course !== 'all' ? `/api/intelligence/clusters?course=${encodeURIComponent(course)}` : '/api/intelligence/clusters';
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.getClusters(course);
  },

  async compareQuestions(textA: string, textB: string): Promise<{ score: number; matchType: string; reason?: string }> {
    try {
      const res = await fetch('/api/intelligence/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textA, textB })
      });
      if (res.ok) return await res.json();
    } catch {}

    const sim = calculateQuestionSimilarity(textA, textB);
    return {
      score: sim.score,
      matchType: sim.matchType,
      reason: `Deterministic NLP similarity (${(sim.score * 100).toFixed(0)}%)`
    };
  },

  async generateStudyGuide(topic?: string, course?: string): Promise<{ topic: string; notes: string; topQuestions: string[]; totalRelatedQuestions: number }> {
    try {
      const res = await fetch('/api/intelligence/study-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, course })
      });
      if (res.ok) return await res.json();
    } catch {}

    return {
      topic: topic || 'High-Yield Exam Guide',
      notes: `### High-Yield Exam Guide\n\n- Master standard theorems, governing definitions, and derivations.\n- Pay close attention to multi-year recurring patterns.\n- Solve high-mark questions first for maximum scoring leverage.`,
      topQuestions: [],
      totalRelatedQuestions: 0
    };
  },

  async resetDatabase(): Promise<{ success: boolean; message: string }> {
    try {
      const res = await fetch('/api/db/reset', { method: 'POST' });
      if (res.ok) return await res.json();
    } catch {}
    return browserStorage.reset();
  }
};
