export type ExamType = 'Mid' | 'Final' | 'Quiz' | 'Class Test' | 'Supplementary';

export type QuestionType = 
  | 'Theoretical' 
  | 'Numerical' 
  | 'Derivation' 
  | 'Definition' 
  | 'Design' 
  | 'Short Note' 
  | 'Conceptual';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type MatchType = 'Exact' | 'Reworded' | 'Conceptually Similar';

export interface ExamPaper {
  id: string;
  university: string;
  department: string;
  course: string;
  courseCode: string;
  examType: ExamType;
  year: number;
  filename: string;
  fileSize?: string;
  uploadDate: string;
  totalMarks: number;
  questionsCount: number;
  rawText?: string;
}

export interface ExtractedQuestion {
  id: string;
  paperId: string;
  questionNumber: string;
  fullText: string;
  marks: number;
  year: number;
  course: string;
  courseCode: string;
  examType: ExamType;
  university?: string;
  department?: string;
  topic: string;
  subTopic?: string;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  clusterId?: string;
}

export interface QuestionOccurrence {
  questionId: string;
  paperId: string;
  year: number;
  examType: ExamType;
  questionNumber: string;
  fullText: string;
  marks: number;
  course: string;
  similarityScore: number; // 0.0 - 1.0
}

export interface QuestionCluster {
  clusterId: string;
  canonicalTitle: string;
  topic: string;
  questionCount: number;
  matchType: MatchType;
  occurrences: QuestionOccurrence[];
  totalMarksSum: number;
  avgMarks: number;
  lastAppearedYear: number;
  years: number[];
  importanceScore: number;
}

export interface TopicStats {
  topic: string;
  course: string;
  totalQuestions: number;
  totalMarks: number;
  avgMarks: number;
  frequency: number;
  years: number[];
  lastAppearedYear: number;
  importanceScore: number; // 0 - 100
  repetitionCount: number;
  trend: 'Critical' | 'Rising' | 'Steady' | 'Declining';
  predictedProbability: number; // e.g. 88%
  sampleQuestions: string[];
}

export interface YearTrend {
  year: number;
  count: number;
  totalMarks: number;
  topics: { [topic: string]: number };
}

export interface IntelligenceSummary {
  totalPapers: number;
  totalQuestions: number;
  totalTopics: number;
  repeatedQuestionsCount: number;
  repetitionRate: number; // percentage
  topTopics: TopicStats[];
  highYieldQuestions: QuestionCluster[];
  yearBreakdown: YearTrend[];
  topicDistribution: Array<{ topic: string; count: number; percentage: number; marks: number }>;
  marksDistribution: Array<{ range: string; count: number }>;
  questionTypeDistribution: Array<{ type: string; count: number }>;
  difficultyDistribution: Array<{ level: string; count: number }>;
}

export interface FilterState {
  searchQuery: string;
  course: string;
  topic: string;
  examType: string;
  yearStart: number;
  yearEnd: number;
  minMarks: number;
  maxMarks: number;
  questionType: string;
  difficulty: string;
  repeatedOnly: boolean;
  sortBy: 'importance' | 'year_desc' | 'year_asc' | 'marks_desc' | 'repetition';
}
