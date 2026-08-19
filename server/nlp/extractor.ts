import type { ExtractedQuestion, ExamType, QuestionType, DifficultyLevel } from '../../src/types.js';
import { classifyQuestionTopic, detectQuestionType, estimateDifficulty } from './classifier.js';

export interface ParseOptions {
  paperId: string;
  course: string;
  courseCode: string;
  year: number;
  examType: ExamType;
  university?: string;
  department?: string;
}

export function extractQuestionsFromText(rawText: string, options: ParseOptions): ExtractedQuestion[] {
  const lines = rawText.split(/\r?\n/);
  const questions: ExtractedQuestion[] = [];

  // Filter out boilerplate header lines (e.g., University name, Date, Instructions)
  const cleanedLines: string[] = [];
  let headerSkipped = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Check for exam header boundaries
    if (!headerSkipped && /instructions|answer all questions|time\s*:\s*\d+|full marks\s*:\s*\d+/i.test(line)) {
      headerSkipped = true;
      continue;
    }
    cleanedLines.push(line);
  }

  const textToParse = cleanedLines.join('\n');

  // Regex patterns to identify question starting points
  // Matches:
  // 1. "1.(a)", "1.a)", "1 (a)", "1. a.", "Q1.(a)", "Q1. ", "Question 1:"
  // 2. "1.", "2.", "3." followed by text
  // 3. "(a)", "(b)", "(i)", "(ii)" as sub-questions
  const questionPattern = /(?:^|\n)(?:(?<qnum>(?:Q\s*\.?\s*\d+|\b\d{1,2}\b)(?:\s*[\.\:\-\)]|\s*\([a-z0-9ivx]+\)|\.[a-z]\)|\s+[a-z]\))?)|(?<subnum>\([a-z0-9ivx]+\)|\b[a-h]\b[\.\)]|\b[ivx]{1,4}\b[\.\)]))\s+(?<qtext>[\s\S]+?)(?=(?:\n(?:(?:Q\s*\.?\s*\d+|\b\d{1,2}\b)(?:\s*[\.\:\-\)]|\s*\([a-z0-9ivx]+\)|\.[a-z]\)|\s+[a-z]\))|(?:\([a-z0-9ivx]+\)|\b[a-h]\b[\.\)]|\b[ivx]{1,4}\b[\.\)]))\s+)|$)/gi;

  let match: RegExpExecArray | null;
  let qIndex = 1;
  let currentMainQNum = "1";

  // Fallback line-by-line parser if regex fails to find clear anchors
  const matches = [...textToParse.matchAll(questionPattern)];

  if (matches.length >= 2) {
    for (const m of matches) {
      let qNum = (m.groups?.qnum || m.groups?.subnum || `Q${qIndex}`).trim();
      let qText = (m.groups?.qtext || '').trim();

      if (!qText || qText.length < 5) continue;

      // Extract marks if present, e.g. [5 Marks], (10), [4+6=10], [5]
      const marksResult = extractMarksFromText(qText);
      const marks = marksResult.marks;
      qText = marksResult.cleanedText;

      // If question number is just "(a)" or "(b)", combine with main question number
      if (/^\([a-z0-9ivx]+\)$/i.test(qNum) || /^[a-z]\)$/i.test(qNum)) {
        qNum = `${currentMainQNum}${qNum}`;
      } else {
        const mainMatch = qNum.match(/^\d+/);
        if (mainMatch) {
          currentMainQNum = mainMatch[0];
        }
      }

      const { topic, subTopic } = classifyQuestionTopic(qText, options.course, options.courseCode);
      const questionType = detectQuestionType(qText);
      const difficulty = estimateDifficulty(qText, marks);

      questions.push({
        id: `q-${options.paperId}-${qIndex++}`,
        paperId: options.paperId,
        questionNumber: qNum.replace(/[\.\:\-]$/, '').trim(),
        fullText: qText,
        marks: marks || 5, // default to 5 marks if unspecified
        year: options.year,
        course: options.course,
        courseCode: options.courseCode,
        examType: options.examType,
        university: options.university,
        department: options.department,
        topic,
        subTopic,
        difficulty,
        questionType
      });
    }
  }

  // If standard regex yielded too few items, run fallback block extractor
  if (questions.length === 0) {
    const blocks = textToParse.split(/\n\s*\n/);
    for (let block of blocks) {
      block = block.trim();
      if (block.length < 15) continue;
      // check if it's instructions or rubric
      if (/total marks|time allowed|figure in the margin/i.test(block)) continue;

      const marksResult = extractMarksFromText(block);
      const qText = marksResult.cleanedText;
      const marks = marksResult.marks || 5;

      const { topic, subTopic } = classifyQuestionTopic(qText, options.course, options.courseCode);
      const questionType = detectQuestionType(qText);
      const difficulty = estimateDifficulty(qText, marks);

      questions.push({
        id: `q-${options.paperId}-${qIndex++}`,
        paperId: options.paperId,
        questionNumber: `Q${qIndex - 1}`,
        fullText: qText,
        marks,
        year: options.year,
        course: options.course,
        courseCode: options.courseCode,
        examType: options.examType,
        university: options.university,
        department: options.department,
        topic,
        subTopic,
        difficulty,
        questionType
      });
    }
  }

  return questions;
}

export function extractMarksFromText(text: string): { marks: number; cleanedText: string } {
  let marks = 0;
  let cleanedText = text;

  // Patterns for marks:
  // [5 marks], [5 Marks], [5], (10 marks), (5+5), (7.5), [4+6=10], [10M], 5 Marks
  const marksRegexes = [
    /\[\s*(\d+(?:\.\d+)?)\s*(?:marks?|m)?\s*\]/i,
    /\(\s*(\d+(?:\.\d+)?)\s*(?:marks?|m)\s*\)/i,
    /\[\s*(?:\d+\s*\+\s*)+\s*=?\s*(\d+)\s*(?:marks?|m)?\s*\]/i,
    /\(\s*(?:\d+\s*\+\s*)+\s*=?\s*(\d+)\s*(?:marks?|m)?\s*\)/i,
    /\[\s*(\d+)\s*\]$/,
    /\(\s*(\d+)\s*\)$/,
    /(?:marks?|m)\s*[:=]\s*(\d+)/i
  ];

  for (const regex of marksRegexes) {
    const match = text.match(regex);
    if (match && match[1]) {
      marks = parseFloat(match[1]);
      cleanedText = text.replace(regex, '').trim();
      break;
    }
  }

  // If arithmetic marks like 4+6 without brackets at the end
  if (marks === 0) {
    const endMatch = text.match(/\b(\d+)\s*(?:marks?|pts?)\b/i);
    if (endMatch && endMatch[1]) {
      marks = parseInt(endMatch[1], 10);
      cleanedText = text.replace(endMatch[0], '').trim();
    }
  }

  // Clean trailing punctuation or brackets
  cleanedText = cleanedText.replace(/[\s\.\,\;\:]+$/, '').trim();

  return {
    marks: marks > 0 ? marks : 5,
    cleanedText
  };
}
