import React, { useState } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Sparkles, 
  Edit3, 
  Trash2, 
  Plus, 
  Layers,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { api } from '../lib/api.js';
import type { ExtractedQuestion, ExamType } from '../types.js';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaperUploaded: () => void;
}

const PRESET_SAMPLE_PAPERS = [
  {
    name: '2024 Circuit Analysis Mid Term (Sample)',
    university: 'State University of Technology',
    department: 'Electrical & Electronic Engineering',
    course: 'Electric Circuit Analysis',
    courseCode: 'EEE 201',
    examType: 'Mid' as ExamType,
    year: 2024,
    rawText: `MID TERM EXAMINATION - 2024
Department of Electrical & Electronic Engineering
Course: Electric Circuit Analysis (EEE 201)
Full Marks: 40, Time: 1.5 Hours

1. (a) State Kirchhoff's Current Law (KCL) and Kirchhoff's Voltage Law (KVL) with mathematical expressions. [4 Marks]
   (b) State and explain Thevenin's theorem. How is the equivalent resistance Rth calculated for circuits containing dependent sources? [6 Marks]

2. (a) Formulate the nodal analysis equations using supernode technique and solve for voltages V1 and V2. [8 Marks]
   (b) Apply Superposition Theorem to determine the current through a 10 ohm load resistor. [6 Marks]

3. (a) State the Maximum Power Transfer Theorem for DC circuits and calculate the maximum power deliverable to load RL. [8 Marks]
   (b) Write a short note on Quality Factor (Q) in series resonant circuits. [4 Marks]
   (c) Define Power Factor and explain its importance in AC electrical distribution networks. [4 Marks]`
  },
  {
    name: '2025 Data Structures Final Exam (Sample)',
    university: 'State University of Technology',
    department: 'Computer Science & Engineering',
    course: 'Data Structures & Algorithms',
    courseCode: 'CSE 205',
    examType: 'Final' as ExamType,
    year: 2025,
    rawText: `FINAL EXAMINATION - 2025
Department of Computer Science & Engineering
Course: Data Structures & Algorithms (CSE 205)
Full Marks: 60, Time: 3 Hours

1. (a) What is an AVL tree? Explain the four rotation techniques (LL, RR, LR, RL) used for height balancing with suitable tree diagrams. [10 Marks]
   (b) Construct a Red-Black tree from the following input sequence: 10, 20, 30, 15, 25, 5. [6 Marks]

2. (a) Solve the 0/1 Knapsack problem using Dynamic Programming tabulation for items with weights [2, 3, 4, 5] and values [3, 4, 5, 6] with maximum capacity W = 8. [10 Marks]
   (b) Compare Dynamic Programming with Greedy Algorithm strategy in terms of optimal substructure and overlapping subproblems. [6 Marks]

3. (a) Explain Dijkstra's single-source shortest path algorithm and trace it on a directed weighted graph. [10 Marks]
   (b) Explain collision resolution techniques in Hash Tables: Separate Chaining vs Open Addressing (Linear & Quadratic Probing). [8 Marks]`
  }
];

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onPaperUploaded
}) => {
  const [step, setStep] = useState<'form' | 'preview'>('form');
  const [activeTab, setActiveTab] = useState<'file' | 'text'>('file');

  // Form states
  const [university, setUniversity] = useState('State University of Technology');
  const [department, setDepartment] = useState('Electrical & Electronic Engineering');
  const [course, setCourse] = useState('Electric Circuit Analysis');
  const [courseCode, setCourseCode] = useState('EEE 201');
  const [examType, setExamType] = useState<ExamType>('Final');
  const [year, setYear] = useState<number>(2025);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Preview extracted questions
  const [extractedQuestions, setExtractedQuestions] = useState<ExtractedQuestion[]>([]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleLoadPreset = (preset: typeof PRESET_SAMPLE_PAPERS[0]) => {
    setUniversity(preset.university);
    setDepartment(preset.department);
    setCourse(preset.course);
    setCourseCode(preset.courseCode);
    setExamType(preset.examType);
    setYear(preset.year);
    setRawText(preset.rawText);
    setActiveTab('text');
    setSelectedFile(null);
    setError(null);
  };

  const handleRunExtraction = async () => {
    setError(null);
    if (activeTab === 'file' && !selectedFile) {
      setError('Please select a PDF or image/text file to upload.');
      return;
    }
    if (activeTab === 'text' && !rawText.trim()) {
      setError('Please paste question paper text.');
      return;
    }

    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('university', university);
      formData.append('department', department);
      formData.append('course', course);
      formData.append('courseCode', courseCode);
      formData.append('examType', examType);
      formData.append('year', year.toString());

      if (activeTab === 'file' && selectedFile) {
        formData.append('file', selectedFile);
      } else {
        formData.append('rawText', rawText);
      }

      const preview = await api.parsePreview(formData);
      if (preview.questions && preview.questions.length > 0) {
        setExtractedQuestions(preview.questions);
        setStep('preview');
      } else {
        setError('No questions could be identified from the input. Please check the text format.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to extract questions.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveToDatabase = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('university', university);
      formData.append('department', department);
      formData.append('course', course);
      formData.append('courseCode', courseCode);
      formData.append('examType', examType);
      formData.append('year', year.toString());
      formData.append('customQuestions', JSON.stringify(extractedQuestions));

      if (activeTab === 'file' && selectedFile) {
        formData.append('file', selectedFile);
      } else {
        formData.append('rawText', rawText);
      }

      await api.uploadPaper(formData);
      onPaperUploaded();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save paper to database.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateExtractedQ = (idx: number, updates: Partial<ExtractedQuestion>) => {
    const updated = [...extractedQuestions];
    updated[idx] = { ...updated[idx], ...updates };
    setExtractedQuestions(updated);
  };

  const handleDeleteExtractedQ = (idx: number) => {
    setExtractedQuestions(extractedQuestions.filter((_, i) => i !== idx));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {step === 'form' ? 'Upload Previous-Year Question Paper' : 'Review & Confirm Extracted Questions'}
              </h2>
              <p className="text-xs text-slate-400">
                {step === 'form'
                  ? 'Extract questions, marks, and auto-classify chapters'
                  : `${extractedQuestions.length} questions extracted. Review or modify before saving.`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-lg flex items-center space-x-2 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {step === 'form' ? (
            <>
              {/* Presets Bar */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-400">Instant Demo Presets:</span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_SAMPLE_PAPERS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleLoadPreset(preset)}
                      className="text-xs font-medium px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Metadata Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">University</label>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Course Name</label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Course Code</label>
                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Exam Type</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as any)}
                    aria-label="Select exam type"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Mid">Mid Term Examination</option>
                    <option value="Final">Final Examination</option>
                    <option value="Quiz">Quiz / Class Test</option>
                    <option value="Supplementary">Supplementary Exam</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Exam Year</label>
                  <input
                    type="number"
                    value={year}
                    min={2000}
                    max={2030}
                    onChange={(e) => setYear(parseInt(e.target.value, 10) || 2025)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Upload Mode Selector */}
              <div className="space-y-3">
                <div className="flex border-b border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab('file')}
                    className={`pb-2 px-3 text-xs font-bold border-b-2 transition ${
                      activeTab === 'file'
                        ? 'border-indigo-500 text-indigo-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Upload File (PDF / Images / Text)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('text')}
                    className={`pb-2 px-3 text-xs font-bold border-b-2 transition ${
                      activeTab === 'text'
                        ? 'border-indigo-500 text-indigo-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Paste Question Paper Text
                  </button>
                </div>

                {activeTab === 'file' ? (
                  <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-indigo-500/60 bg-slate-950/40 transition">
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <label className="block text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer">
                      <span>Click to select PDF or image document</span>
                      <input
                        type="file"
                        accept=".pdf,.txt,.doc,.docx,image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-slate-500 mt-1">Supports PDF, PNG, JPG, and TXT files up to 25MB</p>
                    {selectedFile && (
                      <div className="mt-3 inline-flex items-center space-x-1.5 px-3 py-1 bg-slate-800 rounded-md border border-slate-700 text-xs text-slate-200">
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="font-semibold">{selectedFile.name}</span>
                        <span className="text-slate-400 text-[10px]">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Paste Full Exam Paper Text
                    </label>
                    <textarea
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      rows={8}
                      placeholder="Paste questions here with numbering (e.g. 1.(a) State Thevenin's theorem [5 marks]...)"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 font-mono focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            /* STEP 2: PREVIEW & EDIT EXTRACTED QUESTIONS */
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Exam: <strong className="text-slate-200">{course} ({courseCode}) - {year} {examType}</strong>
                </span>
                <span>
                  Total Marks: <strong className="text-amber-400">{extractedQuestions.reduce((s, q) => s + (q.marks || 0), 0)}</strong>
                </span>
              </div>

              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                {extractedQuestions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={q.questionNumber}
                          onChange={(e) => handleUpdateExtractedQ(idx, { questionNumber: e.target.value })}
                          className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-200 font-bold"
                        />
                        <input
                          type="text"
                          value={q.topic}
                          onChange={(e) => handleUpdateExtractedQ(idx, { topic: e.target.value })}
                          placeholder="Topic / Chapter"
                          className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-xs text-indigo-400 font-bold"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <span className="text-[11px] text-slate-400">Marks:</span>
                          <input
                            type="number"
                            value={q.marks}
                            onChange={(e) => handleUpdateExtractedQ(idx, { marks: parseInt(e.target.value, 10) || 0 })}
                            className="w-14 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-xs text-amber-400 font-bold"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteExtractedQ(idx)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400"
                          title="Remove question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      value={q.fullText}
                      onChange={(e) => handleUpdateExtractedQ(idx, { fullText: e.target.value })}
                      rows={2}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 font-medium"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          {step === 'preview' ? (
            <>
              <button
                type="button"
                onClick={() => setStep('form')}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Upload</span>
              </button>

              <button
                type="button"
                onClick={handleSaveToDatabase}
                disabled={isProcessing || extractedQuestions.length === 0}
                className="flex items-center space-x-2 px-5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 disabled:opacity-50 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isProcessing ? 'Saving to Database...' : 'Confirm & Save to Intelligence Base'}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-400 text-xs font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRunExtraction}
                disabled={isProcessing}
                className="flex items-center space-x-2 px-5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 disabled:opacity-50 transition shadow-md shadow-indigo-600/20"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isProcessing ? 'Extracting Questions...' : 'Parse & Extract Questions'}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
