import type { ExtractedQuestion, TopicStats, QuestionCluster, YearTrend } from '../../src/types.js';

export function calculateTopicStatistics(
  questions: ExtractedQuestion[],
  clusters: QuestionCluster[],
  courseFilter?: string
): TopicStats[] {
  const filteredQuestions = courseFilter
    ? questions.filter(q => q.course === courseFilter || q.courseCode === courseFilter)
    : questions;

  if (filteredQuestions.length === 0) return [];

  // Group questions by topic
  const topicMap = new Map<string, ExtractedQuestion[]>();
  for (const q of filteredQuestions) {
    const topic = q.topic || 'General Concepts';
    if (!topicMap.has(topic)) {
      topicMap.set(topic, []);
    }
    topicMap.get(topic)!.push(q);
  }

  const currentYear = new Date().getFullYear();
  const allYears = Array.from(new Set(filteredQuestions.map(q => q.year))).sort((a, b) => a - b);
  const maxYear = allYears.length > 0 ? Math.max(...allYears) : currentYear;
  const minYear = allYears.length > 0 ? Math.min(...allYears) : currentYear - 4;
  const totalQuestionsInSet = filteredQuestions.length;

  const topicStatsList: TopicStats[] = [];

  for (const [topic, qList] of topicMap.entries()) {
    const totalQuestions = qList.length;
    const totalMarks = qList.reduce((sum, q) => sum + (q.marks || 0), 0);
    const avgMarks = totalQuestions > 0 ? Number((totalMarks / totalQuestions).toFixed(1)) : 0;
    const years = Array.from(new Set(qList.map(q => q.year))).sort((a, b) => a - b);
    const lastAppearedYear = years[years.length - 1];

    // Find repeated clusters for this topic
    const topicClusters = clusters.filter(c => c.topic.toLowerCase() === topic.toLowerCase() && c.questionCount > 1);
    const repetitionCount = topicClusters.reduce((sum, c) => sum + c.questionCount, 0);

    // 1. Frequency Score (0 - 35 points)
    // Normalized against total questions in this course/subject
    const frequencyRatio = totalQuestions / totalQuestionsInSet;
    const frequencyScore = Math.min(35, frequencyRatio * 35 * 4.5);

    // 2. Recency Score (0 - 30 points)
    // How recently was this topic tested?
    const yearsSinceLast = Math.max(0, maxYear - lastAppearedYear);
    let recencyScore = 30;
    if (yearsSinceLast === 0) recencyScore = 30;
    else if (yearsSinceLast === 1) recencyScore = 26;
    else if (yearsSinceLast === 2) recencyScore = 20;
    else if (yearsSinceLast === 3) recencyScore = 14;
    else recencyScore = 8;

    // 3. Marks Weight Score (0 - 15 points)
    // Higher average marks questions get higher score
    const marksScore = Math.min(15, (avgMarks / 12) * 15);

    // 4. Repetition & Multi-Year Consistency (0 - 20 points)
    const multiYearSpan = years.length / Math.max(1, (maxYear - minYear + 1));
    const repetitionScore = Math.min(20, (multiYearSpan * 12) + (topicClusters.length > 0 ? 8 : 0));

    // Composite Importance Score (0 - 100)
    const rawImportance = frequencyScore + recencyScore + marksScore + repetitionScore;
    const importanceScore = Math.min(99, Math.max(25, Math.round(rawImportance)));

    // Trend calculation (Compare frequency in latest 2 years vs earlier years)
    const recentYears = [maxYear, maxYear - 1];
    const recentCount = qList.filter(q => recentYears.includes(q.year)).length;
    const pastCount = qList.filter(q => !recentYears.includes(q.year)).length;

    let trend: 'Critical' | 'Rising' | 'Steady' | 'Declining' = 'Steady';
    if (importanceScore >= 85) {
      trend = 'Critical';
    } else if (recentCount >= pastCount && recentCount >= 2) {
      trend = 'Rising';
    } else if (recentCount === 0 && yearsSinceLast >= 2) {
      trend = 'Declining';
    } else {
      trend = 'Steady';
    }

    // Predicted probability of appearing in the upcoming exam
    const predictedProbability = Math.min(98, Math.max(30, Math.round(
      (importanceScore * 0.7) + (multiYearSpan * 20) + (recentCount > 0 ? 10 : 0)
    )));

    // Sample question texts
    const sampleQuestions = qList.slice(0, 3).map(q => q.fullText);

    topicStatsList.push({
      topic,
      course: qList[0]?.course || 'Course',
      totalQuestions,
      totalMarks,
      avgMarks,
      frequency: totalQuestions,
      years,
      lastAppearedYear,
      importanceScore,
      repetitionCount,
      trend,
      predictedProbability,
      sampleQuestions
    });
  }

  // Sort descending by importance score
  return topicStatsList.sort((a, b) => b.importanceScore - a.importanceScore);
}

export function computeYearTrends(questions: ExtractedQuestion[]): YearTrend[] {
  const yearMap = new Map<number, { count: number; marks: number; topics: { [topic: string]: number } }>();

  for (const q of questions) {
    if (!yearMap.has(q.year)) {
      yearMap.set(q.year, { count: 0, marks: 0, topics: {} });
    }
    const yData = yearMap.get(q.year)!;
    yData.count++;
    yData.marks += q.marks || 0;
    const topic = q.topic || 'General';
    yData.topics[topic] = (yData.topics[topic] || 0) + 1;
  }

  const sortedYears = Array.from(yearMap.keys()).sort((a, b) => a - b);
  return sortedYears.map(year => ({
    year,
    count: yearMap.get(year)!.count,
    totalMarks: yearMap.get(year)!.marks,
    topics: yearMap.get(year)!.topics
  }));
}
