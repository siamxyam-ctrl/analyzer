import { GoogleGenAI } from '@google/genai';
import type { ExtractedQuestion, MatchType } from '../../src/types.js';
import { extractQuestionsFromText, type ParseOptions } from '../nlp/extractor.js';
import { classifyQuestionTopic, detectQuestionType, estimateDifficulty } from '../nlp/classifier.js';
import { calculateQuestionSimilarity } from '../nlp/similarity.js';

export interface ExtractedQuestionData {
  questionNumber: string;
  fullText: string;
  marks: number;
  topic: string;
  subTopic?: string;
  questionType: string;
  difficulty: string;
}

export interface IntelligenceProvider {
  name: string;
  isAiEnabled: boolean;
  parseQuestionPaper(rawText: string, options: ParseOptions, fileBuffer?: Buffer, mimeType?: string): Promise<ExtractedQuestion[]>;
  classifyTopic(questionText: string, course: string, courseCode: string): Promise<{ topic: string; subTopic?: string; confidence: number }>;
  compareQuestions(textA: string, textB: string): Promise<{ score: number; matchType: MatchType; reason?: string }>;
  generateRevisionNotes?(topic: string, sampleQuestions: string[]): Promise<string>;
}

// 1. High-Performance Deterministic NLP Provider (Free, zero-dependency on paid APIs)
export class DeterministicProvider implements IntelligenceProvider {
  name = 'Deterministic Rule-Based NLP Engine (Fast & Offline)';
  isAiEnabled = false;

  async parseQuestionPaper(rawText: string, options: ParseOptions, fileBuffer?: Buffer, mimeType?: string): Promise<ExtractedQuestion[]> {
    return extractQuestionsFromText(rawText, options);
  }

  async classifyTopic(questionText: string, course: string, courseCode: string) {
    return classifyQuestionTopic(questionText, course, courseCode);
  }

  async compareQuestions(textA: string, textB: string) {
    const sim = calculateQuestionSimilarity(textA, textB);
    return {
      score: sim.score,
      matchType: sim.matchType,
      reason: `Rule-based similarity (Token overlap & TF-IDF Cosine: ${(sim.score * 100).toFixed(0)}%)`
    };
  }

  async generateRevisionNotes(topic: string, sampleQuestions: string[]): Promise<string> {
    return `### High-Yield Exam Guide: ${topic}\n\n` +
      `**Core Focus Areas:**\n` +
      `- Standard theoretical definitions and governing equations.\n` +
      `- Common numerical problems and edge cases.\n` +
      `- Frequent derivations asked in past examinations.\n\n` +
      `**Top Repeated Questions Identified:**\n` +
      sampleQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n') +
      `\n\n*Study Tip: Review step-by-step solutions for the questions above as they carry high recurrence probability.*`;
  }
}

// 2. Gemini AI Provider (Modular, activated automatically if GEMINI_API_KEY is configured)
export class GeminiAiProvider implements IntelligenceProvider {
  name = 'Gemini AI Intelligence Engine';
  isAiEnabled = true;
  private fallback = new DeterministicProvider();
  private ai: GoogleGenAI | null = null;

  constructor() {
    if (process.env.GEMINI_API_KEY) {
      try {
        this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      } catch (e) {
        console.warn('[GeminiAiProvider] Failed to initialize Gemini API, falling back to deterministic:', e);
      }
    }
  }

  async parseQuestionPaper(rawText: string, options: ParseOptions, fileBuffer?: Buffer, mimeType?: string): Promise<ExtractedQuestion[]> {
    if (!this.ai) {
      return this.fallback.parseQuestionPaper(rawText, options);
    }

    try {
      const promptText = `You are an expert exam question parser. Extract all individual questions, sub-questions, or problem parts from this university exam paper.
For every extracted question:
- Assign questionNumber (e.g. "1(a)", "2", "3(b)")
- Full question text (include all formulas, values, diagrams descriptions)
- Marks (number)
- Topic / Chapter name (e.g., "Thevenin & Norton", "Dynamic Programming", "Relational Algebra", "Fourier Analysis")
- SubTopic name
- Question type: "Theoretical", "Numerical", "Derivation", "Definition", "Design", "Short Note", "Conceptual"
- Difficulty: "Easy", "Medium", "Hard"

Return ONLY a valid JSON array matching this format:
[
  {
    "questionNumber": "1(a)",
    "fullText": "State and prove Thevenin's theorem with suitable circuit diagram.",
    "marks": 6,
    "topic": "Thevenin & Norton Theorems",
    "subTopic": "Thevenin Proof",
    "questionType": "Derivation",
    "difficulty": "Medium"
  }
]

Exam Context:
- Course: ${options.course} (${options.courseCode})
- Year: ${options.year}
- Exam Type: ${options.examType}
- University: ${options.university || 'University'}`;

      let contents: any[];
      if (fileBuffer && mimeType && (mimeType.startsWith('image/') || mimeType === 'application/pdf')) {
        contents = [
          {
            inlineData: {
              data: fileBuffer.toString('base64'),
              mimeType: mimeType
            }
          },
          promptText
        ];
      } else {
        contents = [
          `${promptText}\n\nExam Paper Text:\n"""\n${rawText.slice(0, 15000)}\n"""`
        ];
      }

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents
      });

      const responseText = response.text || '';
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsedList: ExtractedQuestionData[] = JSON.parse(jsonMatch[0]);
        let idx = 1;
        return parsedList.map(item => ({
          id: `q-${options.paperId}-${idx++}`,
          paperId: options.paperId,
          questionNumber: item.questionNumber || `Q${idx - 1}`,
          fullText: item.fullText,
          marks: Number(item.marks) || 5,
          year: options.year,
          course: options.course,
          courseCode: options.courseCode,
          examType: options.examType,
          university: options.university,
          department: options.department,
          topic: item.topic || 'General Concepts',
          subTopic: item.subTopic,
          difficulty: (item.difficulty as any) || estimateDifficulty(item.fullText, item.marks),
          questionType: (item.questionType as any) || detectQuestionType(item.fullText)
        }));
      }
    } catch (err) {
      console.warn('[GeminiAiProvider] Parse failed, using fallback deterministic parser:', err);
    }

    return this.fallback.parseQuestionPaper(rawText, options);
  }

  async classifyTopic(questionText: string, course: string, courseCode: string) {
    return this.fallback.classifyTopic(questionText, course, courseCode);
  }

  async compareQuestions(textA: string, textB: string) {
    return this.fallback.compareQuestions(textA, textB);
  }

  async generateRevisionNotes(topic: string, sampleQuestions: string[]): Promise<string> {
    if (!this.ai) {
      return this.fallback.generateRevisionNotes(topic, sampleQuestions);
    }
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate a concise, student-friendly high-yield exam revision guide for the university topic "${topic}".
Include key theoretical concepts, important formulas, and brief guidance on solving these past exam questions:
${sampleQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}

Format cleanly in markdown with headings and bullet points.`
      });
      return response.text || await this.fallback.generateRevisionNotes(topic, sampleQuestions);
    } catch {
      return this.fallback.generateRevisionNotes(topic, sampleQuestions);
    }
  }
}

// Provider Singleton Factory
let activeProvider: IntelligenceProvider = new DeterministicProvider();

export function getIntelligenceProvider(): IntelligenceProvider {
  // If GEMINI_API_KEY is available, we can instantiate GeminiAiProvider
  if (process.env.GEMINI_API_KEY && !(activeProvider instanceof GeminiAiProvider)) {
    activeProvider = new GeminiAiProvider();
  }
  return activeProvider;
}

export function setProviderMode(mode: 'deterministic' | 'ai'): IntelligenceProvider {
  if (mode === 'ai' && process.env.GEMINI_API_KEY) {
    activeProvider = new GeminiAiProvider();
  } else {
    activeProvider = new DeterministicProvider();
  }
  return activeProvider;
}
