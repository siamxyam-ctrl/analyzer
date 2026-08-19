import express from 'express';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { db } from './server/db.js';
import { getIntelligenceProvider, setProviderMode } from './server/providers/intelligenceProvider.js';
import { clusterQuestions } from './server/nlp/similarity.js';
import { calculateTopicStatistics, computeYearTrends } from './server/nlp/scoring.js';
import type { ExamPaper, ExtractedQuestion, FilterState } from './src/types.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Body parsers
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Multer in-memory storage for handling PDF / Image / Text uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB limit
});

// Helper for extracting text from PDF buffer
async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  try {
    const pdfModule: any = await import('pdf-parse');
    const pdf = typeof pdfModule === 'function' ? pdfModule : (pdfModule.default || pdfModule);
    const data = await pdf(buffer);
    return data.text || '';
  } catch (err) {
    console.warn('[PDF Parser] Failed to parse PDF buffer with pdf-parse, attempting string decoding:', err);
    return buffer.toString('utf-8');
  }
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Health check & System Configuration
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/config', (req, res) => {
  const provider = getIntelligenceProvider();
  res.json({
    activeProvider: provider.name,
    isAiEnabled: provider.isAiEnabled,
    geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

app.post('/api/config/mode', (req, res) => {
  const { mode } = req.body; // 'deterministic' | 'free_ai' | 'gemini'
  const targetMode = (mode === 'gemini' || mode === 'free_ai' || mode === 'deterministic') ? mode : 'free_ai';
  const updated = setProviderMode(targetMode);
  res.json({
    activeProvider: updated.name,
    isAiEnabled: updated.isAiEnabled
  });
});

// 2. Courses Listing
app.get('/api/courses', (req, res) => {
  const courses = db.getDistinctCourses();
  res.json(courses);
});

// 3. Exam Papers
app.get('/api/papers', (req, res) => {
  const course = req.query.course as string;
  let papers = db.getPapers();
  if (course && course !== 'all') {
    papers = papers.filter(p => p.course === course || p.courseCode === course);
  }
  res.json(papers);
});

app.get('/api/papers/:id', (req, res) => {
  const paper = db.getPaperById(req.params.id);
  if (!paper) {
    return res.status(404).json({ error: 'Exam paper not found' });
  }
  const questions = db.getQuestions().filter(q => q.paperId === paper.id);
  res.json({ paper, questions });
});

app.delete('/api/papers/:id', (req, res) => {
  const success = db.deletePaper(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Paper not found' });
  }
  res.json({ success: true, message: 'Exam paper and related questions removed.' });
});

// 4. Question Extraction Preview (Dry-run parser)
app.post('/api/papers/parse-preview', upload.single('file'), async (req, res) => {
  try {
    let rawText = req.body.rawText || '';
    const university = req.body.university || 'State University';
    const department = req.body.department || 'Engineering';
    const course = req.body.course || 'Subject';
    const courseCode = req.body.courseCode || 'SUB101';
    const examType = req.body.examType || 'Final';
    const year = parseInt(req.body.year, 10) || new Date().getFullYear();

    // If a PDF or file was uploaded
    if (req.file) {
      if (req.file.mimetype === 'application/pdf' || req.file.originalname.endsWith('.pdf')) {
        rawText = await extractTextFromPdfBuffer(req.file.buffer);
      } else {
        rawText = req.file.buffer.toString('utf-8');
      }
    }

    if (!rawText || rawText.trim().length < 10) {
      return res.status(400).json({ error: 'No readable text extracted from input.' });
    }

    const provider = getIntelligenceProvider();
    const tempPaperId = `temp-${Date.now()}`;
    const extracted = await provider.parseQuestionPaper(
      rawText,
      {
        paperId: tempPaperId,
        course,
        courseCode,
        year,
        examType,
        university,
        department
      },
      req.file?.buffer,
      req.file?.mimetype
    );

    res.json({
      rawTextLength: rawText.length,
      sampleRawText: rawText.slice(0, 500),
      questionsCount: extracted.length,
      questions: extracted
    });
  } catch (err: any) {
    console.error('[Parse Preview Error]', err);
    res.status(500).json({ error: err.message || 'Failed to parse question paper' });
  }
});

// 5. Upload and Save Exam Paper
app.post('/api/papers/upload', upload.single('file'), async (req, res) => {
  try {
    let rawText = req.body.rawText || '';
    const university = req.body.university || 'State University';
    const department = req.body.department || 'Engineering';
    const course = req.body.course || 'Course';
    const courseCode = req.body.courseCode || 'CRS101';
    const examType = req.body.examType || 'Final';
    const year = parseInt(req.body.year, 10) || new Date().getFullYear();
    const filename = req.file ? req.file.originalname : (req.body.filename || `Paper_${courseCode}_${year}.txt`);
    const fileSize = req.file ? `${(req.file.size / 1024).toFixed(1)} KB` : `${(rawText.length / 1024).toFixed(1)} KB`;

    if (req.file) {
      if (req.file.mimetype === 'application/pdf' || req.file.originalname.endsWith('.pdf')) {
        rawText = await extractTextFromPdfBuffer(req.file.buffer);
      } else {
        rawText = req.file.buffer.toString('utf-8');
      }
    }

    let customQuestions: ExtractedQuestion[] | null = null;
    if (req.body.customQuestions) {
      try {
        customQuestions = typeof req.body.customQuestions === 'string'
          ? JSON.parse(req.body.customQuestions)
          : req.body.customQuestions;
      } catch (e) {
        console.warn('Failed to parse customQuestions JSON payload:', e);
      }
    }

    const paperId = `paper-${courseCode.toLowerCase().replace(/\s+/g, '-')}-${year}-${examType.toLowerCase()}-${Date.now().toString(36).slice(-4)}`;

    let finalQuestions: ExtractedQuestion[] = [];

    if (customQuestions && Array.isArray(customQuestions) && customQuestions.length > 0) {
      finalQuestions = customQuestions.map((q, idx) => ({
        ...q,
        id: q.id || `q-${paperId}-${idx + 1}`,
        paperId,
        course,
        courseCode,
        year,
        examType,
        university,
        department
      }));
    } else {
      const provider = getIntelligenceProvider();
      finalQuestions = await provider.parseQuestionPaper(
        rawText,
        {
          paperId,
          course,
          courseCode,
          year,
          examType,
          university,
          department
        },
        req.file?.buffer,
        req.file?.mimetype
      );
    }

    const totalMarks = finalQuestions.reduce((sum, q) => sum + (q.marks || 0), 0);

    const paper: ExamPaper = {
      id: paperId,
      university,
      department,
      course,
      courseCode,
      examType,
      year,
      filename,
      fileSize,
      uploadDate: new Date().toISOString(),
      totalMarks,
      questionsCount: finalQuestions.length,
      rawText: rawText.slice(0, 8000)
    };

    db.addPaper(paper);
    db.addQuestions(finalQuestions);

    res.status(201).json({
      success: true,
      paper,
      questionsCount: finalQuestions.length,
      questions: finalQuestions
    });
  } catch (err: any) {
    console.error('[Upload Error]', err);
    res.status(500).json({ error: err.message || 'Failed to save uploaded exam paper.' });
  }
});

// 6. Search and Filter Questions
app.get('/api/questions', (req, res) => {
  const query = (req.query.searchQuery as string || '').toLowerCase().trim();
  const course = req.query.course as string;
  const topic = req.query.topic as string;
  const examType = req.query.examType as string;
  const questionType = req.query.questionType as string;
  const difficulty = req.query.difficulty as string;
  const yearStart = req.query.yearStart ? parseInt(req.query.yearStart as string, 10) : undefined;
  const yearEnd = req.query.yearEnd ? parseInt(req.query.yearEnd as string, 10) : undefined;
  const minMarks = req.query.minMarks ? parseInt(req.query.minMarks as string, 10) : undefined;
  const maxMarks = req.query.maxMarks ? parseInt(req.query.maxMarks as string, 10) : undefined;
  const repeatedOnly = req.query.repeatedOnly === 'true';

  let allQuestions = db.getQuestions();
  const allClusters = clusterQuestions(allQuestions);
  const repeatedQuestionIds = new Set<string>();

  for (const c of allClusters) {
    if (c.questionCount > 1) {
      c.occurrences.forEach(o => repeatedQuestionIds.add(o.questionId));
    }
  }

  // Filter pipeline
  let filtered = allQuestions.filter(q => {
    if (course && course !== 'all' && q.course !== course && q.courseCode !== course) return false;
    if (topic && topic !== 'all' && q.topic !== topic) return false;
    if (examType && examType !== 'all' && q.examType !== examType) return false;
    if (questionType && questionType !== 'all' && q.questionType !== questionType) return false;
    if (difficulty && difficulty !== 'all' && q.difficulty !== difficulty) return false;
    if (yearStart !== undefined && q.year < yearStart) return false;
    if (yearEnd !== undefined && q.year > yearEnd) return false;
    if (minMarks !== undefined && q.marks < minMarks) return false;
    if (maxMarks !== undefined && q.marks > maxMarks) return false;
    if (repeatedOnly && !repeatedQuestionIds.has(q.id)) return false;

    if (query) {
      const matchText = (q.fullText + ' ' + q.topic + ' ' + (q.subTopic || '') + ' ' + q.questionNumber + ' ' + q.course).toLowerCase();
      if (!matchText.includes(query)) return false;
    }

    return true;
  });

  // Assign clusterId to questions
  filtered = filtered.map(q => {
    const cluster = allClusters.find(c => c.occurrences.some(o => o.questionId === q.id));
    return {
      ...q,
      clusterId: cluster?.clusterId
    };
  });

  res.json({
    total: filtered.length,
    questions: filtered
  });
});

// Update single question
app.put('/api/questions/:id', (req, res) => {
  const updated = db.updateQuestion(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Question not found' });
  }
  res.json(updated);
});

// Delete single question
app.delete('/api/questions/:id', (req, res) => {
  const success = db.deleteQuestion(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Question not found' });
  }
  res.json({ success: true });
});

// 7. Intelligence Analytics Summary
app.get('/api/intelligence/summary', (req, res) => {
  const course = req.query.course as string;
  let questions = db.getQuestions();
  let papers = db.getPapers();

  if (course && course !== 'all') {
    questions = questions.filter(q => q.course === course || q.courseCode === course);
    papers = papers.filter(p => p.course === course || p.courseCode === course);
  }

  const clusters = clusterQuestions(questions);
  const repeatedClusters = clusters.filter(c => c.questionCount > 1);
  const repeatedQuestionsCount = repeatedClusters.reduce((sum, c) => sum + c.questionCount, 0);
  const repetitionRate = questions.length > 0
    ? Math.round((repeatedQuestionsCount / questions.length) * 100)
    : 0;

  const topTopics = calculateTopicStatistics(questions, clusters, course);
  const yearBreakdown = computeYearTrends(questions);

  // Topic Distribution
  const topicMap = new Map<string, { count: number; marks: number }>();
  for (const q of questions) {
    const top = q.topic || 'General';
    const current = topicMap.get(top) || { count: 0, marks: 0 };
    current.count++;
    current.marks += q.marks || 0;
    topicMap.set(top, current);
  }

  const topicDistribution = Array.from(topicMap.entries())
    .map(([topic, data]) => ({
      topic,
      count: data.count,
      percentage: questions.length > 0 ? Math.round((data.count / questions.length) * 100) : 0,
      marks: data.marks
    }))
    .sort((a, b) => b.count - a.count);

  // Marks Distribution
  const marksRanges = [
    { range: '1 - 3 Marks (Short)', min: 1, max: 3, count: 0 },
    { range: '4 - 6 Marks (Standard)', min: 4, max: 6, count: 0 },
    { range: '7 - 9 Marks (Medium)', min: 7, max: 9, count: 0 },
    { range: '10+ Marks (Long/Derivation)', min: 10, max: 100, count: 0 }
  ];
  for (const q of questions) {
    for (const r of marksRanges) {
      if (q.marks >= r.min && q.marks <= r.max) {
        r.count++;
        break;
      }
    }
  }

  // Question Type & Difficulty Distribution
  const typeMap = new Map<string, number>();
  const diffMap = new Map<string, number>();
  for (const q of questions) {
    typeMap.set(q.questionType, (typeMap.get(q.questionType) || 0) + 1);
    diffMap.set(q.difficulty, (diffMap.get(q.difficulty) || 0) + 1);
  }

  res.json({
    totalPapers: papers.length,
    totalQuestions: questions.length,
    totalTopics: topTopics.length,
    repeatedQuestionsCount,
    repetitionRate,
    topTopics,
    highYieldQuestions: repeatedClusters.slice(0, 10),
    yearBreakdown,
    topicDistribution,
    marksDistribution: marksRanges.map(r => ({ range: r.range, count: r.count })),
    questionTypeDistribution: Array.from(typeMap.entries()).map(([type, count]) => ({ type, count })),
    difficultyDistribution: Array.from(diffMap.entries()).map(([level, count]) => ({ level, count }))
  });
});

// 8. Repeated Question Clusters
app.get('/api/intelligence/clusters', (req, res) => {
  const course = req.query.course as string;
  let questions = db.getQuestions();
  if (course && course !== 'all') {
    questions = questions.filter(q => q.course === course || q.courseCode === course);
  }
  const clusters = clusterQuestions(questions);
  res.json(clusters);
});

// 9. Compare Questions on-the-fly
app.post('/api/intelligence/compare', async (req, res) => {
  const { textA, textB } = req.body;
  if (!textA || !textB) {
    return res.status(400).json({ error: 'Both textA and textB are required.' });
  }
  const provider = getIntelligenceProvider();
  const result = await provider.compareQuestions(textA, textB);
  res.json(result);
});

// 10. High-Yield Revision / Study Sheet Generator
app.post('/api/intelligence/study-guide', async (req, res) => {
  const { topic, course } = req.body;
  const questions = db.getQuestions().filter(q => {
    if (topic && q.topic.toLowerCase() !== topic.toLowerCase()) return false;
    if (course && course !== 'all' && q.course !== course && q.courseCode !== course) return false;
    return true;
  });

  const clusters = clusterQuestions(questions);
  const topRepeated = clusters.slice(0, 5).map(c => c.canonicalTitle);
  const provider = getIntelligenceProvider();

  const notes = await provider.generateRevisionNotes?.(topic || (course || 'Selected Topics'), topRepeated);

  res.json({
    topic: topic || 'All Topics',
    notes,
    topQuestions: topRepeated,
    totalRelatedQuestions: questions.length
  });
});

// 11. Database Reset
app.post('/api/db/reset', (req, res) => {
  const freshData = db.resetToSampleData();
  res.json({
    success: true,
    message: 'Database reset to default previous exam papers (2021-2025).',
    papersCount: freshData.papers.length,
    questionsCount: freshData.questions.length
  });
});

// ----------------------------------------------------
// VITE / STATIC PRODUCTION HANDLER
// ----------------------------------------------------
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Question Intelligence Server] Running on http://localhost:${PORT}`);
  });
}

start();
