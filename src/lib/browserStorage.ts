import type { ExamPaper, ExtractedQuestion, IntelligenceSummary, QuestionCluster, TopicStats, FilterState } from '../types.js';
import { calculateQuestionSimilarity, clusterQuestions } from '../../server/nlp/similarity.js';
import { extractQuestionsFromText } from '../../server/nlp/extractor.js';
import { calculateTopicStatistics, computeYearTrends } from '../../server/nlp/scoring.js';

const LOCAL_STORAGE_KEY = 'question_intelligence_db_v1';

// Initial dataset fallback for static browser mode
const INITIAL_PAPERS: ExamPaper[] = [
  {
    id: 'paper-eee-2025-final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    year: 2025,
    filename: 'EEE201_Final_Exam_2025.pdf',
    fileSize: '342 KB',
    uploadDate: '2026-01-10T10:00:00.000Z',
    totalMarks: 70,
    questionsCount: 7
  },
  {
    id: 'paper-eee-2024-mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    year: 2024,
    filename: 'EEE201_Mid_Exam_2024.pdf',
    fileSize: '290 KB',
    uploadDate: '2025-05-15T11:30:00.000Z',
    totalMarks: 40,
    questionsCount: 5
  },
  {
    id: 'paper-eee-2023-final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    year: 2023,
    filename: 'EEE201_Final_Exam_2023.pdf',
    fileSize: '310 KB',
    uploadDate: '2025-01-08T09:15:00.000Z',
    totalMarks: 70,
    questionsCount: 7
  },
  {
    id: 'paper-eee-2022-final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    year: 2022,
    filename: 'EEE201_Final_Exam_2022.pdf',
    fileSize: '295 KB',
    uploadDate: '2024-01-12T10:00:00.000Z',
    totalMarks: 70,
    questionsCount: 7
  },
  {
    id: 'paper-eee-2021-final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    year: 2021,
    filename: 'EEE201_Final_Exam_2021.pdf',
    fileSize: '280 KB',
    uploadDate: '2023-01-15T10:00:00.000Z',
    totalMarks: 70,
    questionsCount: 7
  },
  {
    id: 'paper-dsa-2025-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    year: 2025,
    filename: 'CSE205_Final_Exam_2025.pdf',
    fileSize: '412 KB',
    uploadDate: '2026-01-14T14:00:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  },
  {
    id: 'paper-dsa-2024-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    year: 2024,
    filename: 'CSE205_Final_Exam_2024.pdf',
    fileSize: '390 KB',
    uploadDate: '2025-01-18T10:30:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  }
];

const INITIAL_QUESTIONS: ExtractedQuestion[] = [
  {
    id: 'q-eee-2025-1',
    paperId: 'paper-eee-2025-final',
    questionNumber: '1(a)',
    fullText: 'State and explain Thevenin\'s theorem with necessary circuit diagrams and mathematical formulation.',
    marks: 6,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'Thevenin Theorem',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2025-2',
    paperId: 'paper-eee-2025-final',
    questionNumber: '1(b)',
    fullText: 'Find the Norton equivalent circuit for the portion of network to the left of terminals a-b and calculate current through load resistor RL = 12 ohms.',
    marks: 8,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'Norton Equivalent Numerical',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2024-1',
    paperId: 'paper-eee-2024-mid',
    questionNumber: '1(a)',
    fullText: 'State and prove Thevenin theorem. Explain how Rth is calculated in the presence of dependent sources.',
    marks: 6,
    year: 2024,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'Thevenin Dependent Sources',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2023-1',
    paperId: 'paper-eee-2023-final',
    questionNumber: '1(a)',
    fullText: 'State and explain Thevenin theorem with necessary circuit diagrams.',
    marks: 6,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'Thevenin Theorem',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2022-1',
    paperId: 'paper-eee-2022-final',
    questionNumber: '1(a)',
    fullText: 'Explain Thevenin theorem and find the equivalent circuit across load terminals.',
    marks: 5,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'Thevenin Theorem',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2021-1',
    paperId: 'paper-eee-2021-final',
    questionNumber: '1(a)',
    fullText: 'State and prove Kirchhoff\'s Current Law (KCL) and Kirchhoff\'s Voltage Law (KVL) from conservation principles.',
    marks: 5,
    year: 2021,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Kirchhoff\'s Laws (KCL & KVL)',
    subTopic: 'Conservation Principles',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-dsa-2025-1',
    paperId: 'paper-dsa-2025-final',
    questionNumber: '1(a)',
    fullText: 'What is an AVL tree? Explain the four rotation techniques (LL, RR, LR, RL) used for height balancing with suitable diagrams.',
    marks: 10,
    year: 2025,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Trees, BST & AVL Balancing',
    subTopic: 'AVL Rotations',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-dsa-2024-1',
    paperId: 'paper-dsa-2024-final',
    questionNumber: '1(a)',
    fullText: 'Explain AVL tree balancing with left and right rotations (LL, RR, LR, RL) through step-by-step illustrations.',
    marks: 10,
    year: 2024,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Trees, BST & AVL Balancing',
    subTopic: 'AVL Rotations',
    difficulty: 'Hard',
    questionType: 'Derivation'
  }
];

class BrowserStorage {
  private papers: ExamPaper[] = [];
  private questions: ExtractedQuestion[] = [];

  constructor() {
    this.load();
  }

  private load() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.papers = parsed.papers || [...INITIAL_PAPERS];
        this.questions = parsed.questions || [...INITIAL_QUESTIONS];
        return;
      }
    } catch (e) {
      console.warn('LocalStorage error, using defaults:', e);
    }
    this.papers = [...INITIAL_PAPERS];
    this.questions = [...INITIAL_QUESTIONS];
  }

  public save() {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        papers: this.papers,
        questions: this.questions,
        version: 1
      }));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  public getCourses() {
    const map = new Map<string, { course: string; courseCode: string; count: number; department?: string }>();
    for (const q of this.questions) {
      const key = `${q.course}|${q.courseCode}`;
      if (!map.has(key)) {
        map.set(key, { course: q.course, courseCode: q.courseCode, count: 0, department: q.department });
      }
      map.get(key)!.count++;
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }

  public getPapers(course?: string) {
    if (course && course !== 'all') {
      return this.papers.filter(p => p.course.toLowerCase() === course.toLowerCase() || p.courseCode.toLowerCase() === course.toLowerCase());
    }
    return this.papers;
  }

  public getPaperById(id: string) {
    const paper = this.papers.find(p => p.id === id);
    if (!paper) throw new Error('Paper not found');
    const questions = this.questions.filter(q => q.paperId === id);
    return { paper, questions };
  }

  public deletePaper(id: string) {
    this.papers = this.papers.filter(p => p.id !== id);
    this.questions = this.questions.filter(q => q.paperId !== id);
    this.save();
    return true;
  }

  public getQuestions(filters?: Partial<FilterState>) {
    let filtered = [...this.questions];
    if (filters) {
      if (filters.course && filters.course !== 'all') {
        filtered = filtered.filter(q => q.course.toLowerCase() === filters.course!.toLowerCase() || q.courseCode.toLowerCase() === filters.course!.toLowerCase());
      }
      if (filters.topic && filters.topic !== 'all') {
        filtered = filtered.filter(q => q.topic.toLowerCase() === filters.topic!.toLowerCase());
      }
      if (filters.examType && filters.examType !== 'all') {
        filtered = filtered.filter(q => q.examType.toLowerCase() === filters.examType!.toLowerCase());
      }
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        filtered = filtered.filter(q => q.fullText.toLowerCase().includes(query) || q.topic.toLowerCase().includes(query));
      }
      if (filters.repeatedOnly) {
        const clusters = clusterQuestions(filtered);
        const repeatedIds = new Set<string>();
        clusters.filter(c => c.questionCount > 1).forEach(c => c.occurrences.forEach(o => repeatedIds.add(o.questionId)));
        filtered = filtered.filter(q => repeatedIds.has(q.id));
      }
    }
    return { total: filtered.length, questions: filtered };
  }

  public updateQuestion(id: string, updates: Partial<ExtractedQuestion>) {
    const idx = this.questions.findIndex(q => q.id === id);
    if (idx !== -1) {
      this.questions[idx] = { ...this.questions[idx], ...updates };
      this.save();
      return this.questions[idx];
    }
    throw new Error('Question not found');
  }

  public deleteQuestion(id: string) {
    this.questions = this.questions.filter(q => q.id !== id);
    this.save();
    return true;
  }

  public getClusters(course?: string) {
    let qList = this.questions;
    if (course && course !== 'all') {
      qList = qList.filter(q => q.course.toLowerCase() === course.toLowerCase() || q.courseCode.toLowerCase() === course.toLowerCase());
    }
    return clusterQuestions(qList);
  }

  public getSummary(course?: string): IntelligenceSummary {
    let qList = this.questions;
    let pList = this.papers;
    if (course && course !== 'all') {
      qList = qList.filter(q => q.course.toLowerCase() === course.toLowerCase() || q.courseCode.toLowerCase() === course.toLowerCase());
      pList = pList.filter(p => p.course.toLowerCase() === course.toLowerCase() || p.courseCode.toLowerCase() === course.toLowerCase());
    }

    const clusters = clusterQuestions(qList);
    const repeatedClusters = clusters.filter(c => c.questionCount > 1);
    const topTopics = calculateTopicStatistics(qList, clusters);
    const yearTrends = computeYearTrends(qList);

    const topicMap = new Map<string, { count: number; marks: number }>();
    for (const q of qList) {
      const t = q.topic || 'General Concepts';
      const existing = topicMap.get(t) || { count: 0, marks: 0 };
      existing.count++;
      existing.marks += (q.marks || 0);
      topicMap.set(t, existing);
    }

    const topicDistribution = Array.from(topicMap.entries())
      .map(([topic, data]) => ({
        topic,
        count: data.count,
        percentage: qList.length > 0 ? Math.round((data.count / qList.length) * 100) : 0,
        marks: data.marks
      }))
      .sort((a, b) => b.count - a.count);

    const marksRanges = [
      { range: '1 - 3 Marks (Short)', min: 1, max: 3, count: 0 },
      { range: '4 - 6 Marks (Standard)', min: 4, max: 6, count: 0 },
      { range: '7 - 9 Marks (Medium)', min: 7, max: 9, count: 0 },
      { range: '10+ Marks (Long/Derivation)', min: 10, max: 100, count: 0 }
    ];
    for (const q of qList) {
      for (const r of marksRanges) {
        if (q.marks >= r.min && q.marks <= r.max) {
          r.count++;
          break;
        }
      }
    }

    const typeMap = new Map<string, number>();
    const diffMap = new Map<string, number>();
    for (const q of qList) {
      typeMap.set(q.questionType, (typeMap.get(q.questionType) || 0) + 1);
      diffMap.set(q.difficulty, (diffMap.get(q.difficulty) || 0) + 1);
    }

    const repeatedQuestionsCount = repeatedClusters.reduce((sum, c) => sum + c.occurrences.length, 0);
    const repetitionRate = qList.length > 0 ? Math.round((repeatedQuestionsCount / qList.length) * 100) : 0;

    return {
      totalPapers: pList.length,
      totalQuestions: qList.length,
      totalTopics: topTopics.length,
      repeatedQuestionsCount,
      repetitionRate,
      topTopics,
      highYieldQuestions: repeatedClusters.slice(0, 10),
      yearBreakdown: yearTrends,
      topicDistribution,
      marksDistribution: marksRanges.map(r => ({ range: r.range, count: r.count })),
      questionTypeDistribution: Array.from(typeMap.entries()).map(([type, count]) => ({ type, count })),
      difficultyDistribution: Array.from(diffMap.entries()).map(([level, count]) => ({ level, count }))
    };
  }

  public reset() {
    this.papers = [...INITIAL_PAPERS];
    this.questions = [...INITIAL_QUESTIONS];
    this.save();
    return { success: true, message: 'Database reset to default previous exam papers (2021-2025).' };
  }
}

export const browserStorage = new BrowserStorage();
