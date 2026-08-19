import type {
  ExamPaper,
  ExtractedQuestion,
  TopicStats,
  QuestionCluster,
  IntelligenceSummary,
  FilterState
} from '../types.js';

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
    const res = await fetch('/api/config');
    return res.json();
  },

  async setMode(mode: 'deterministic' | 'ai'): Promise<{ activeProvider: string; isAiEnabled: boolean }> {
    const res = await fetch('/api/config/mode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode })
    });
    return res.json();
  },

  async getCourses(): Promise<CourseInfo[]> {
    const res = await fetch('/api/courses');
    return res.json();
  },

  async getPapers(course?: string): Promise<ExamPaper[]> {
    const url = course && course !== 'all' ? `/api/papers?course=${encodeURIComponent(course)}` : '/api/papers';
    const res = await fetch(url);
    return res.json();
  },

  async getPaperById(id: string): Promise<{ paper: ExamPaper; questions: ExtractedQuestion[] }> {
    const res = await fetch(`/api/papers/${id}`);
    if (!res.ok) throw new Error('Paper not found');
    return res.json();
  },

  async deletePaper(id: string): Promise<boolean> {
    const res = await fetch(`/api/papers/${id}`, { method: 'DELETE' });
    return res.ok;
  },

  async parsePreview(formData: FormData): Promise<ParsePreviewResult> {
    const res = await fetch('/api/papers/parse-preview', {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Extraction failed' }));
      throw new Error(err.error || 'Failed to extract questions');
    }
    return res.json();
  },

  async uploadPaper(formData: FormData): Promise<{ success: boolean; paper: ExamPaper; questions: ExtractedQuestion[] }> {
    const res = await fetch('/api/papers/upload', {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(err.error || 'Failed to upload paper');
    }
    return res.json();
  },

  async getQuestions(filters?: Partial<FilterState>): Promise<{ total: number; questions: ExtractedQuestion[] }> {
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
    return res.json();
  },

  async updateQuestion(id: string, updates: Partial<ExtractedQuestion>): Promise<ExtractedQuestion> {
    const res = await fetch(`/api/questions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  async deleteQuestion(id: string): Promise<boolean> {
    const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
    return res.ok;
  },

  async getSummary(course?: string): Promise<IntelligenceSummary> {
    const url = course && course !== 'all' ? `/api/intelligence/summary?course=${encodeURIComponent(course)}` : '/api/intelligence/summary';
    const res = await fetch(url);
    return res.json();
  },

  async getClusters(course?: string): Promise<QuestionCluster[]> {
    const url = course && course !== 'all' ? `/api/intelligence/clusters?course=${encodeURIComponent(course)}` : '/api/intelligence/clusters';
    const res = await fetch(url);
    return res.json();
  },

  async compareQuestions(textA: string, textB: string): Promise<{ score: number; matchType: string; reason?: string }> {
    const res = await fetch('/api/intelligence/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ textA, textB })
    });
    return res.json();
  },

  async generateStudyGuide(topic?: string, course?: string): Promise<{ topic: string; notes: string; topQuestions: string[]; totalRelatedQuestions: number }> {
    const res = await fetch('/api/intelligence/study-guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, course })
    });
    return res.json();
  },

  async resetDatabase(): Promise<{ success: boolean; message: string }> {
    const res = await fetch('/api/db/reset', { method: 'POST' });
    return res.json();
  }
};
