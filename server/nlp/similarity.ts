import { tokenize, stemWord } from './stemmer.js';
import type { ExtractedQuestion, QuestionCluster, QuestionOccurrence, MatchType } from '../../src/types.js';

// Levenshtein distance for string edit similarity
export function levenshteinDistance(a: string, b: string): number {
  const an = a ? a.length : 0;
  const bn = b ? b.length : 0;
  if (an === 0) return bn;
  if (bn === 0) return an;

  const matrix: number[][] = [];
  for (let i = 0; i <= bn; ++i) matrix[i] = [i];
  for (let i = 0; i <= an; ++i) matrix[0][i] = i;

  for (let i = 1; i <= bn; ++i) {
    for (let j = 1; j <= an; ++j) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[bn][an];
}

export function normalizedStringSimilarity(a: string, b: string): number {
  const cleanA = a.toLowerCase().replace(/[^\w\s]/g, '').trim();
  const cleanB = b.toLowerCase().replace(/[^\w\s]/g, '').trim();
  if (cleanA === cleanB) return 1.0;

  const maxLen = Math.max(cleanA.length, cleanB.length);
  if (maxLen === 0) return 1.0;
  const dist = levenshteinDistance(cleanA, cleanB);
  return Math.max(0, 1 - dist / maxLen);
}

// Generate character/word n-grams
export function getNgrams(tokens: string[], n: number = 2): Set<string> {
  const ngrams = new Set<string>();
  if (tokens.length < n) {
    if (tokens.length > 0) ngrams.add(tokens.join(' '));
    return ngrams;
  }
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.add(tokens.slice(i, i + n).join(' '));
  }
  return ngrams;
}

// Jaccard similarity over sets
export function jaccardSimilarity<T>(setA: Set<T>, setB: Set<T>): number {
  if (setA.size === 0 && setB.size === 0) return 1.0;
  if (setA.size === 0 || setB.size === 0) return 0.0;

  let intersectionSize = 0;
  for (const item of setA) {
    if (setB.has(item)) {
      intersectionSize++;
    }
  }
  const unionSize = setA.size + setB.size - intersectionSize;
  return unionSize === 0 ? 0 : intersectionSize / unionSize;
}

// TF-IDF Cosine Similarity for semantic/conceptual matching
export function computeTfIdfVectors(
  doc1Tokens: string[],
  doc2Tokens: string[],
  allDocsTokens: string[][]
): { vec1: number[]; vec2: number[]; vocab: string[] } {
  const vocabSet = new Set<string>([...doc1Tokens, ...doc2Tokens]);
  const vocab = Array.from(vocabSet);
  const totalDocs = allDocsTokens.length || 2;

  // IDF
  const idf: { [token: string]: number } = {};
  for (const term of vocab) {
    let docCount = 0;
    for (const doc of allDocsTokens) {
      if (doc.includes(term)) docCount++;
    }
    // smooth IDF
    idf[term] = Math.log((totalDocs + 1) / (docCount + 1)) + 1;
  }

  // TF calculation
  const tf1: { [token: string]: number } = {};
  const tf2: { [token: string]: number } = {};
  doc1Tokens.forEach(t => tf1[t] = (tf1[t] || 0) + 1);
  doc2Tokens.forEach(t => tf2[t] = (tf2[t] || 0) + 1);

  const vec1 = vocab.map(t => (tf1[t] || 0) * (idf[t] || 1));
  const vec2 = vocab.map(t => (tf2[t] || 0) * (idf[t] || 1));

  return { vec1, vec2, vocab };
}

export function cosineSimilarity(vec1: number[], vec2: number[]): number {
  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    norm1 += vec1[i] * vec1[i];
    norm2 += vec2[i] * vec2[i];
  }

  if (norm1 === 0 || norm2 === 0) return 0;
  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

// Comprehensive Hybrid Similarity Detector
export interface SimilarityResult {
  score: number; // 0.0 - 1.0
  matchType: MatchType;
  details: {
    exactNormalized: number;
    tokenOverlap: number;
    bigramJaccard: number;
    tfIdfCosine: number;
  };
}

export function calculateQuestionSimilarity(
  textA: string,
  textB: string,
  corpusContext: string[][] = []
): SimilarityResult {
  const cleanA = textA.toLowerCase().replace(/^(q\d+[\.\:\)]|\(\w+\)|\d+[\.\:\)]|question\s*\d+[\.\:\)])/gi, '').trim();
  const cleanB = textB.toLowerCase().replace(/^(q\d+[\.\:\)]|\(\w+\)|\d+[\.\:\)]|question\s*\d+[\.\:\)])/gi, '').trim();

  // 1. Normalized exact match check
  const exactSim = normalizedStringSimilarity(cleanA, cleanB);
  if (exactSim >= 0.94) {
    return {
      score: 1.0,
      matchType: 'Exact',
      details: { exactNormalized: exactSim, tokenOverlap: 1.0, bigramJaccard: 1.0, tfIdfCosine: 1.0 }
    };
  }

  // Tokenize with stemming & stopword filtering
  const tokensA = tokenize(cleanA, true);
  const tokensB = tokenize(cleanB, true);

  // Raw tokens without stopword filtering for phrase checking
  const rawTokensA = tokenize(cleanA, false);
  const rawTokensB = tokenize(cleanB, false);

  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  const tokenOverlap = jaccardSimilarity(setA, setB);

  const bigramsA = getNgrams(rawTokensA, 2);
  const bigramsB = getNgrams(rawTokensB, 2);
  const bigramJaccard = jaccardSimilarity(bigramsA, bigramsB);

  // TF-IDF cosine
  const docs = corpusContext.length > 0 ? corpusContext : [tokensA, tokensB];
  const { vec1, vec2 } = computeTfIdfVectors(tokensA, tokensB, docs);
  const tfIdfCosine = cosineSimilarity(vec1, vec2);

  // Weighted composite score
  // If token overlap is high (e.g. they both ask about thevenin theorem, circuit, load resistance)
  const compositeScore = (exactSim * 0.20) + (bigramJaccard * 0.30) + (tokenOverlap * 0.25) + (tfIdfCosine * 0.25);

  let matchType: MatchType = 'Conceptually Similar';
  if (compositeScore >= 0.82 || (exactSim >= 0.80 && tokenOverlap >= 0.70)) {
    matchType = 'Reworded';
  } else if (compositeScore >= 0.50 || (tokenOverlap >= 0.55 && tfIdfCosine >= 0.50)) {
    matchType = 'Conceptually Similar';
  }

  return {
    score: Math.min(1.0, compositeScore),
    matchType,
    details: {
      exactNormalized: exactSim,
      tokenOverlap,
      bigramJaccard,
      tfIdfCosine
    }
  };
}

// Cluster questions into repeated groups
export function clusterQuestions(questions: ExtractedQuestion[]): QuestionCluster[] {
  const corpus = questions.map(q => tokenize(q.fullText, true));
  const visited = new Set<string>();
  const clusters: QuestionCluster[] = [];

  for (let i = 0; i < questions.length; i++) {
    const q1 = questions[i];
    if (visited.has(q1.id)) continue;

    const currentClusterMembers: Array<{ question: ExtractedQuestion; score: number; matchType: MatchType }> = [
      { question: q1, score: 1.0, matchType: 'Exact' }
    ];
    visited.add(q1.id);

    for (let j = i + 1; j < questions.length; j++) {
      const q2 = questions[j];
      if (visited.has(q2.id)) continue;

      // Only match if course matches or topics are closely aligned
      if (q1.courseCode && q2.courseCode && q1.courseCode !== q2.courseCode) {
        continue;
      }

      const sim = calculateQuestionSimilarity(q1.fullText, q2.fullText, corpus);
      // Threshold: 0.52 for conceptual similarity / reworded
      if (sim.score >= 0.52 || (sim.matchType === 'Exact') || (sim.matchType === 'Reworded')) {
        currentClusterMembers.push({
          question: q2,
          score: sim.score,
          matchType: sim.matchType
        });
        visited.add(q2.id);
      }
    }

    // Determine cluster characteristics
    const occurrences: QuestionOccurrence[] = currentClusterMembers.map(m => ({
      questionId: m.question.id,
      paperId: m.question.paperId,
      year: m.question.year,
      examType: m.question.examType,
      questionNumber: m.question.questionNumber,
      fullText: m.question.fullText,
      marks: m.question.marks || 0,
      course: m.question.course,
      similarityScore: Number(m.score.toFixed(2))
    }));

    // Sort occurrences by year descending
    occurrences.sort((a, b) => b.year - a.year);

    const years = Array.from(new Set(occurrences.map(o => o.year))).sort((a, b) => a - b);
    const totalMarksSum = occurrences.reduce((acc, o) => acc + o.marks, 0);
    const avgMarks = occurrences.length > 0 ? Number((totalMarksSum / occurrences.length).toFixed(1)) : 0;
    const lastAppearedYear = years.length > 0 ? years[years.length - 1] : q1.year;

    // Determine primary matchType for the cluster
    let primaryMatchType: MatchType = 'Conceptually Similar';
    const hasExact = currentClusterMembers.some(m => m.matchType === 'Exact' && m.score === 1.0 && m.question.id !== q1.id);
    const hasReworded = currentClusterMembers.some(m => m.matchType === 'Reworded');
    if (hasExact) {
      primaryMatchType = 'Exact';
    } else if (hasReworded) {
      primaryMatchType = 'Reworded';
    }

    // Importance score calculation for cluster
    const freqFactor = Math.min(occurrences.length / 5, 1.0) * 35;
    const currentYear = new Date().getFullYear();
    const recencyFactor = Math.max(0, 1 - (currentYear - lastAppearedYear) * 0.15) * 30;
    const marksFactor = Math.min(avgMarks / 12, 1.0) * 20;
    const multiYearBonus = years.length > 1 ? 15 : 0;
    const clusterImportance = Math.min(100, Math.round(freqFactor + recencyFactor + marksFactor + multiYearBonus));

    // Choose canonical title (the clearest / most recent question formulation)
    const canonicalTitle = occurrences[0].fullText.replace(/^(Q\d+[\.\:\)]|\(\w+\)|\d+[\.\:\)])\s*/i, '').slice(0, 120);

    clusters.push({
      clusterId: `cluster-${q1.id}`,
      canonicalTitle: canonicalTitle.length >= 120 ? canonicalTitle + '...' : canonicalTitle,
      topic: q1.topic || 'General',
      questionCount: occurrences.length,
      matchType: primaryMatchType,
      occurrences,
      totalMarksSum,
      avgMarks,
      lastAppearedYear,
      years,
      importanceScore: clusterImportance
    });
  }

  // Sort clusters by question count & importance score
  return clusters.sort((a, b) => b.importanceScore - a.importanceScore);
}
