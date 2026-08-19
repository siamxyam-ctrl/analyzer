import fs from 'fs';
import path from 'path';
import type { ExamPaper, ExtractedQuestion } from '../src/types.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

interface DatabaseSchema {
  papers: ExamPaper[];
  questions: ExtractedQuestion[];
  version: number;
}

// Initial Sample Exam Papers Dataset
const SAMPLE_PAPERS: ExamPaper[] = [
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
    id: 'paper-eee-2023-mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    year: 2023,
    filename: 'EEE201_Mid_Exam_2023.pdf',
    fileSize: '275 KB',
    uploadDate: '2024-05-12T14:20:00.000Z',
    totalMarks: 40,
    questionsCount: 5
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
    fileSize: '305 KB',
    uploadDate: '2024-01-14T08:45:00.000Z',
    totalMarks: 70,
    questionsCount: 6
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
    fileSize: '298 KB',
    uploadDate: '2023-01-18T16:00:00.000Z',
    totalMarks: 70,
    questionsCount: 6
  },
  // Data Structures & Algorithms
  {
    id: 'paper-cse-2025-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    year: 2025,
    filename: 'CSE205_Final_Exam_2025.pdf',
    fileSize: '410 KB',
    uploadDate: '2026-01-12T10:00:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  },
  {
    id: 'paper-cse-2024-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    year: 2024,
    filename: 'CSE205_Final_Exam_2024.pdf',
    fileSize: '390 KB',
    uploadDate: '2025-01-15T12:00:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  },
  {
    id: 'paper-cse-2023-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    year: 2023,
    filename: 'CSE205_Final_Exam_2023.pdf',
    fileSize: '380 KB',
    uploadDate: '2024-01-16T14:30:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  },
  // Database Systems
  {
    id: 'paper-dbms-2025-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Database Management Systems',
    courseCode: 'CSE 311',
    examType: 'Final',
    year: 2025,
    filename: 'CSE311_Final_Exam_2025.pdf',
    fileSize: '360 KB',
    uploadDate: '2026-01-14T09:00:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  },
  {
    id: 'paper-dbms-2024-final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Database Management Systems',
    courseCode: 'CSE 311',
    examType: 'Final',
    year: 2024,
    filename: 'CSE311_Final_Exam_2024.pdf',
    fileSize: '345 KB',
    uploadDate: '2025-01-18T10:30:00.000Z',
    totalMarks: 60,
    questionsCount: 6
  }
];

const SAMPLE_QUESTIONS: ExtractedQuestion[] = [
  // --- EEE 201: 2025 Final ---
  {
    id: 'q-eee-2025-1a',
    paperId: 'paper-eee-2025-final',
    questionNumber: '1(a)',
    fullText: 'Explain Thevenin theorem with necessary conditions and draw its equivalent circuit for linear bilateral networks.',
    marks: 6,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'THEVENIN',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2025-1b',
    paperId: 'paper-eee-2025-final',
    questionNumber: '1(b)',
    fullText: 'Determine the Thevenin equivalent resistance Rth and open circuit voltage Vth across terminals A-B for the circuit containing dependent voltage source.',
    marks: 8,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'RTH',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2025-2',
    paperId: 'paper-eee-2025-final',
    questionNumber: '2',
    fullText: 'Formulate nodal analysis equations using supernode technique and solve for node voltages V1 and V2 in the presence of 12V independent source.',
    marks: 10,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Mesh & Nodal Analysis',
    subTopic: 'SUPERNODE',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2025-3',
    paperId: 'paper-eee-2025-final',
    questionNumber: '3',
    fullText: 'State Kirchhoff\'s Current Law (KCL) and Kirchhoff\'s Voltage Law (KVL). Verify KVL in a two-loop resistive circuit.',
    marks: 6,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'KCL & KVL',
    subTopic: 'KCL',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2025-4',
    paperId: 'paper-eee-2025-final',
    questionNumber: '4',
    fullText: 'Derive the resonant frequency, quality factor (Q-factor), and bandwidth for an RLC series resonance circuit.',
    marks: 10,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Resonance & Filters',
    subTopic: 'RESONANT FREQUENCY',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2025-5',
    paperId: 'paper-eee-2025-final',
    questionNumber: '5',
    fullText: 'Explain the maximum power transfer theorem for AC circuits with complex load impedance ZL.',
    marks: 8,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'MAXIMUM POWER TRANSFER',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2025-6',
    paperId: 'paper-eee-2025-final',
    questionNumber: '6',
    fullText: 'Find the steady-state sinusoidal response and power factor of an AC network with impedance Z = 10 + j25 ohms.',
    marks: 10,
    year: 2025,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'AC Circuit & Sinusoids',
    subTopic: 'POWER FACTOR',
    difficulty: 'Medium',
    questionType: 'Numerical'
  },

  // --- EEE 201: 2024 Mid ---
  {
    id: 'q-eee-2024-1',
    paperId: 'paper-eee-2024-mid',
    questionNumber: '1',
    fullText: 'State and explain Thevenin\'s theorem. How can Norton\'s theorem be derived directly from Thevenin\'s equivalent?',
    marks: 8,
    year: 2024,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'THEVENIN',
    difficulty: 'Medium',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2024-2',
    paperId: 'paper-eee-2024-mid',
    questionNumber: '2',
    fullText: 'Using nodal analysis, determine the voltage at node 1 and node 2 when a 5A independent current source is connected.',
    marks: 8,
    year: 2024,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Mesh & Nodal Analysis',
    subTopic: 'NODAL ANALYSIS',
    difficulty: 'Medium',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2024-3',
    paperId: 'paper-eee-2024-mid',
    questionNumber: '3',
    fullText: 'State and verify Kirchhoff\'s current law (KCL) and Kirchhoff\'s voltage law (KVL) with suitable illustrative diagrams.',
    marks: 6,
    year: 2024,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'KCL & KVL',
    subTopic: 'KCL',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2024-4',
    paperId: 'paper-eee-2024-mid',
    questionNumber: '4',
    fullText: 'Apply superposition theorem to calculate the current flowing through a 10 ohm load resistor with multiple sources.',
    marks: 10,
    year: 2024,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Superposition & Source Transformation',
    subTopic: 'SUPERPOSITION',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2024-5',
    paperId: 'paper-eee-2024-mid',
    questionNumber: '5',
    fullText: 'Calculate the value of load resistance RL for maximum power transfer and compute the maximum power delivered.',
    marks: 8,
    year: 2024,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'MAXIMUM POWER TRANSFER',
    difficulty: 'Medium',
    questionType: 'Numerical'
  },

  // --- EEE 201: 2023 Final ---
  {
    id: 'q-eee-2023-1',
    paperId: 'paper-eee-2023-final',
    questionNumber: '1',
    fullText: 'State and prove Thevenin\'s theorem. Find the Thevenin equivalent circuit across terminals X-Y.',
    marks: 10,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'THEVENIN',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2023-2',
    paperId: 'paper-eee-2023-final',
    questionNumber: '2',
    fullText: 'Explain mesh current analysis and determine the branch currents I1, I2, and I3 in a 3-mesh planar circuit.',
    marks: 10,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Mesh & Nodal Analysis',
    subTopic: 'MESH ANALYSIS',
    difficulty: 'Medium',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2023-3',
    paperId: 'paper-eee-2023-final',
    questionNumber: '3',
    fullText: 'Derive the condition for resonance in an RLC series AC circuit and calculate the half-power frequencies.',
    marks: 10,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Resonance & Filters',
    subTopic: 'RESONANCE',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2023-4',
    paperId: 'paper-eee-2023-final',
    questionNumber: '4',
    fullText: 'Define power factor in AC circuits. Discuss the consequences of low power factor and methods for power factor correction.',
    marks: 8,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'AC Circuit & Sinusoids',
    subTopic: 'POWER FACTOR',
    difficulty: 'Medium',
    questionType: 'Conceptual'
  },
  {
    id: 'q-eee-2023-5',
    paperId: 'paper-eee-2023-final',
    questionNumber: '5',
    fullText: 'State Norton\'s theorem and explain how it relates to Thevenin\'s equivalent circuit.',
    marks: 6,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'NORTON',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2023-6',
    paperId: 'paper-eee-2023-final',
    questionNumber: '6',
    fullText: 'Solve for the complete transient step response i(t) for t > 0 in a series RL circuit connected to DC voltage V.',
    marks: 12,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Transient Analysis',
    subTopic: 'RL CIRCUIT',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2023-7',
    paperId: 'paper-eee-2023-final',
    questionNumber: '7',
    fullText: 'Write short notes on: (a) Superposition Theorem (b) Quality factor Q of a resonant coil.',
    marks: 8,
    year: 2023,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Superposition & Source Transformation',
    subTopic: 'SUPERPOSITION',
    difficulty: 'Easy',
    questionType: 'Short Note'
  },

  // --- EEE 201: 2022 Final ---
  {
    id: 'q-eee-2022-1',
    paperId: 'paper-eee-2022-final',
    questionNumber: '1',
    fullText: 'State Thevenin\'s theorem and explain its application in electrical circuit analysis.',
    marks: 6,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'THEVENIN',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2022-2',
    paperId: 'paper-eee-2022-final',
    questionNumber: '2',
    fullText: 'Using nodal analysis with supernodes, find the voltages V1, V2, and V3 in the given linear network.',
    marks: 10,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Mesh & Nodal Analysis',
    subTopic: 'SUPERNODE',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2022-3',
    paperId: 'paper-eee-2022-final',
    questionNumber: '3',
    fullText: 'State KCL and KVL with mathematical statements and explain their conservation principles.',
    marks: 6,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'KCL & KVL',
    subTopic: 'KCL',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2022-4',
    paperId: 'paper-eee-2022-final',
    questionNumber: '4',
    fullText: 'Derive the series resonance condition and express Q-factor in terms of inductance L, capacitance C, and resistance R.',
    marks: 10,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Resonance & Filters',
    subTopic: 'RESONANCE',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2022-5',
    paperId: 'paper-eee-2022-final',
    questionNumber: '5',
    fullText: 'State and prove the Maximum Power Transfer theorem for DC resistive circuits.',
    marks: 8,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'MAXIMUM POWER TRANSFER',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2022-6',
    paperId: 'paper-eee-2022-final',
    questionNumber: '6',
    fullText: 'Determine the complex power S, real power P, and reactive power Q drawn by an inductive load.',
    marks: 8,
    year: 2022,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'AC Circuit & Sinusoids',
    subTopic: 'COMPLEX POWER',
    difficulty: 'Medium',
    questionType: 'Numerical'
  },

  // --- EEE 201: 2021 Final ---
  {
    id: 'q-eee-2021-1',
    paperId: 'paper-eee-2021-final',
    questionNumber: '1',
    fullText: 'State and explain Thevenin\'s theorem with necessary circuit diagrams.',
    marks: 6,
    year: 2021,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'THEVENIN',
    difficulty: 'Easy',
    questionType: 'Theoretical'
  },
  {
    id: 'q-eee-2021-2',
    paperId: 'paper-eee-2021-final',
    questionNumber: '2',
    fullText: 'Explain nodal analysis procedure. Solve for node voltages when supernodes are present.',
    marks: 10,
    year: 2021,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Mesh & Nodal Analysis',
    subTopic: 'SUPERNODE',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-eee-2021-3',
    paperId: 'paper-eee-2021-final',
    questionNumber: '3',
    fullText: 'What is resonance? Derive the resonance frequency for a parallel RLC tank circuit.',
    marks: 10,
    year: 2021,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Resonance & Filters',
    subTopic: 'PARALLEL RESONANCE',
    difficulty: 'Hard',
    questionType: 'Derivation'
  },
  {
    id: 'q-eee-2021-4',
    paperId: 'paper-eee-2021-final',
    questionNumber: '4',
    fullText: 'State and prove Maximum Power Transfer theorem for DC network.',
    marks: 8,
    year: 2021,
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    topic: 'Thevenin & Norton Theorems',
    subTopic: 'MAXIMUM POWER TRANSFER',
    difficulty: 'Medium',
    questionType: 'Derivation'
  },

  // --- CSE 205: Data Structures & Algorithms ---
  {
    id: 'q-cse-2025-1',
    paperId: 'paper-cse-2025-final',
    questionNumber: '1',
    fullText: 'Explain AVL tree rotations (LL, RR, LR, RL) with diagrams and balance factor calculations during node insertion.',
    marks: 10,
    year: 2025,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Trees & Binary Search Trees',
    subTopic: 'AVL',
    difficulty: 'Hard',
    questionType: 'Theoretical'
  },
  {
    id: 'q-cse-2025-2',
    paperId: 'paper-cse-2025-final',
    questionNumber: '2',
    fullText: 'Solve 0/1 Knapsack problem using Dynamic Programming tabulation for weights [2, 3, 4, 5] and values [3, 4, 5, 6] with capacity W = 8.',
    marks: 10,
    year: 2025,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Dynamic Programming',
    subTopic: 'KNAPSACK',
    difficulty: 'Hard',
    questionType: 'Numerical'
  },
  {
    id: 'q-cse-2025-3',
    paperId: 'paper-cse-2025-final',
    questionNumber: '3',
    fullText: 'Explain Dijkstra\'s single-source shortest path algorithm and trace it on a directed weighted graph.',
    marks: 10,
    year: 2025,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Graphs & Graph Algorithms',
    subTopic: 'DIJKSTRA',
    difficulty: 'Hard',
    questionType: 'Theoretical'
  },
  {
    id: 'q-cse-2024-1',
    paperId: 'paper-cse-2024-final',
    questionNumber: '1',
    fullText: 'Describe AVL tree insertion and demonstrate left and right rotations with appropriate balance factor examples.',
    marks: 10,
    year: 2024,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Trees & Binary Search Trees',
    subTopic: 'AVL',
    difficulty: 'Hard',
    questionType: 'Theoretical'
  },
  {
    id: 'q-cse-2024-2',
    paperId: 'paper-cse-2024-final',
    questionNumber: '2',
    fullText: 'Formulate the recurrence relation for 0/1 Knapsack problem and explain the dynamic programming memoization table.',
    marks: 10,
    year: 2024,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Dynamic Programming',
    subTopic: 'KNAPSACK',
    difficulty: 'Hard',
    questionType: 'Theoretical'
  },
  {
    id: 'q-cse-2023-1',
    paperId: 'paper-cse-2023-final',
    questionNumber: '1',
    fullText: 'What is an AVL tree? Explain the four rotation cases (LL, RR, LR, RL) used for rebalancing with example trees.',
    marks: 10,
    year: 2023,
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Trees & Binary Search Trees',
    subTopic: 'AVL',
    difficulty: 'Medium',
    questionType: 'Theoretical'
  },

  // --- CSE 311: Database Management Systems ---
  {
    id: 'q-dbms-2025-1',
    paperId: 'paper-dbms-2025-final',
    questionNumber: '1',
    fullText: 'Explain Boyce-Codd Normal Form (BCNF) and Third Normal Form (3NF). Under what condition is a 3NF relation in BCNF?',
    marks: 10,
    year: 2025,
    course: 'Database Management Systems',
    courseCode: 'CSE 311',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Normalization',
    subTopic: 'BCNF',
    difficulty: 'Hard',
    questionType: 'Theoretical'
  },
  {
    id: 'q-dbms-2025-2',
    paperId: 'paper-dbms-2025-final',
    questionNumber: '2',
    fullText: 'Explain ACID properties in database transactions and how Two-Phase Locking (2PL) protocol ensures serializability.',
    marks: 10,
    year: 2025,
    course: 'Database Management Systems',
    courseCode: 'CSE 311',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Transactions & Concurrency',
    subTopic: 'ACID',
    difficulty: 'Hard',
    questionType: 'Theoretical'
  },
  {
    id: 'q-dbms-2024-1',
    paperId: 'paper-dbms-2024-final',
    questionNumber: '1',
    fullText: 'Differentiate between 3NF and BCNF with suitable examples. State the conditions for lossless decomposition.',
    marks: 10,
    year: 2024,
    course: 'Database Management Systems',
    courseCode: 'CSE 311',
    examType: 'Final',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    topic: 'Normalization',
    subTopic: '3NF',
    difficulty: 'Medium',
    questionType: 'Theoretical'
  }
];

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      papers: [],
      questions: [],
      version: 1
    };
    this.initialize();
  }

  private initialize() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } else {
        this.resetToSampleData();
      }
    } catch (err) {
      console.warn('[DB] Failed to read database.json, initializing fresh state:', err);
      this.resetToSampleData();
    }
  }

  public save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB] Failed to persist data to disk:', err);
    }
  }

  public resetToSampleData() {
    this.data = {
      papers: [...SAMPLE_PAPERS],
      questions: [...SAMPLE_QUESTIONS],
      version: 1
    };
    this.save();
    return this.data;
  }

  // Paper queries
  public getPapers(): ExamPaper[] {
    return this.data.papers;
  }

  public getPaperById(id: string): ExamPaper | undefined {
    return this.data.papers.find(p => p.id === id);
  }

  public addPaper(paper: ExamPaper): ExamPaper {
    this.data.papers = this.data.papers.filter(p => p.id !== paper.id);
    this.data.papers.unshift(paper);
    this.save();
    return paper;
  }

  public deletePaper(id: string): boolean {
    const initialLen = this.data.papers.length;
    this.data.papers = this.data.papers.filter(p => p.id !== id);
    this.data.questions = this.data.questions.filter(q => q.paperId !== id);
    this.save();
    return this.data.papers.length < initialLen;
  }

  // Question queries
  public getQuestions(): ExtractedQuestion[] {
    return this.data.questions;
  }

  public getQuestionById(id: string): ExtractedQuestion | undefined {
    return this.data.questions.find(q => q.id === id);
  }

  public addQuestions(questions: ExtractedQuestion[]): ExtractedQuestion[] {
    for (const q of questions) {
      const idx = this.data.questions.findIndex(item => item.id === q.id);
      if (idx >= 0) {
        this.data.questions[idx] = q;
      } else {
        this.data.questions.push(q);
      }
    }
    this.save();
    return questions;
  }

  public updateQuestion(id: string, updates: Partial<ExtractedQuestion>): ExtractedQuestion | null {
    const idx = this.data.questions.findIndex(q => q.id === id);
    if (idx === -1) return null;
    this.data.questions[idx] = { ...this.data.questions[idx], ...updates };
    this.save();
    return this.data.questions[idx];
  }

  public deleteQuestion(id: string): boolean {
    const initialLen = this.data.questions.length;
    this.data.questions = this.data.questions.filter(q => q.id !== id);
    this.save();
    return this.data.questions.length < initialLen;
  }

  public getDistinctCourses(): Array<{ course: string; courseCode: string; count: number; department?: string }> {
    const map = new Map<string, { course: string; courseCode: string; count: number; department?: string }>();
    for (const q of this.data.questions) {
      const key = `${q.course}|${q.courseCode}`;
      if (!map.has(key)) {
        map.set(key, { course: q.course, courseCode: q.courseCode, count: 0, department: q.department });
      }
      map.get(key)!.count++;
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }
}

export const db = new Database();
