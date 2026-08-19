# Question Intelligence 🎓
> Previous-Year Exam Question Paper Analysis, Question Extraction, Topic Classification, and Repetition Intelligence Platform.

Question Intelligence empowers students and educators to upload previous-year university question papers (PDF, Images, or Text) and automatically extract questions, classify chapters, identify recurring/reworded questions, calculate chapter importance scores, and generate high-yield exam revision cheat sheets.

---

## ✨ Core Features

1. **Question Paper Upload & Repository**
   - Upload PDF, text, or image exam papers.
   - Preserves university, department, course name, course code, exam type (Mid/Final/Quiz), and year.
   - Stored in a durable local SQLite/JSON database.

2. **Automated Question Extraction**
   - High-precision regex & deterministic NLP parser that detects question numbering (e.g. `1.(a)`, `Q2.`, `(b)`), full question text, mark weightage (e.g. `[5 Marks]`, `(10)`), and question types.
   - Interactive live preview that allows students to review, edit, or adjust questions prior to saving.

3. **Topic & Chapter Classification**
   - Categorizes questions into syllabus chapters (e.g. *Thevenin & Norton Theorems, KCL & KVL, Mesh & Nodal Analysis, AC Sinusoids, Resonance & Filters, Trees & AVL, Dynamic Programming, BCNF/3NF Normalization, ACID Transactions*).
   - Dynamic heuristic fallback for custom university subjects.

4. **Intelligence Analytics Dashboard**
   - **Important Topic Score (0 - 100)**: Formulated from appearance frequency, recency decay factor, average marks allocation, and repetition consistency.
   - **Exam Recurrence Timeline**: Highlights questions tested across multiple years with visual timeline pills (e.g. `2021`, `2022`, `2024`, `2025`).
   - **Interactive Visualizations**: Topic frequency, year-wise evolution trends, marks distribution histogram, and question type breakdown using Recharts.

5. **Repeated Question Detection**
   - Categorizes matching questions into:
     - **Exact Match** (100% normalized string parity)
     - **Reworded Match** (Levenshtein edit distance + N-gram Jaccard overlap)
     - **Conceptually Similar** (TF-IDF cosine similarity + domain keyword clustering)
   - Built-in **Live Question Similarity Lab** to compare any 2 question formulations on-the-fly.

6. **Search & Multi-Facet Filtering**
   - Search across questions, topics, years, courses, keywords, and formulas.
   - Filter by year range, marks, question type (Derivation, Numerical, Theoretical, Definition, Design), and difficulty.

7. **High-Yield Revision & Study Cheatsheet Generator**
   - Generates a printable & copyable high-yield revision guide ranked by chapter importance with top repeated questions.

8. **Zero Paid API Requirement (100% Free & Offline)**
   - Utilizes a modular Provider Architecture with a high-performance **Deterministic Rule-Based NLP Provider** (Porter Stemmer, TF-IDF, N-grams) requiring no API keys or paid services.
   - Optional Gemini AI provider integration when `GEMINI_API_KEY` is provided.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Motion
- **Backend**: Node.js, Express, Multer, PDF-Parse
- **NLP & Intelligence**: Porter Stemmer, TF-IDF Vectorizer, N-gram Jaccard, Levenshtein Distance, Rule-Based Classifier
- **Build System**: Vite, tsx, esbuild

---

## 🚀 Exact Setup Instructions

### 1. Prerequisites
- Node.js (version 18 or higher)
- npm or yarn

### 2. Install Dependencies
```bash
npm install
```

### 3. Development Server
Run the unified Express + Vite development server:
```bash
npm run dev
```
The application will be accessible at: `http://localhost:3000`

### 4. Build for Production
```bash
npm run build
```

### 5. Start Production Server
```bash
npm start
```

---

## 📁 Project Structure

```
├── server/
│   ├── nlp/
│   │   ├── stemmer.ts         # Porter Stemmer algorithm & tokenization
│   │   ├── similarity.ts      # Levenshtein, N-gram Jaccard, TF-IDF & clustering
│   │   ├── classifier.ts      # Topic taxonomy & rule-based classifier
│   │   ├── extractor.ts       # Exam paper question & marks regex parser
│   │   └── scoring.ts         # Importance score (0-100) & probability formulas
│   ├── providers/
│   │   └── intelligenceProvider.ts # Modular Deterministic / Gemini AI abstraction
│   └── db.ts                  # Database manager with sample exam datasets (2021-2025)
├── src/
│   ├── components/
│   │   ├── Header.tsx                 # Navigation & course switcher
│   │   ├── DashboardView.tsx          # Key metrics, topic leaderboard & charts
│   │   ├── RepeatedQuestionsView.tsx  # Repeated clusters matrix & similarity test lab
│   │   ├── QuestionExplorer.tsx       # Search & multi-facet filter catalog
│   │   ├── TopicAnalysisView.tsx      # Chapter deep-dive & probability analytics
│   │   ├── PapersView.tsx             # Uploaded papers repository
│   │   ├── UploadModal.tsx            # File/text upload & live extraction review
│   │   └── StudyGuideModal.tsx        # Printable exam cheatsheet generator
│   ├── lib/
│   │   └── api.ts             # Typed REST API client
│   ├── types.ts               # Global TypeScript definitions
│   ├── App.tsx                # Main application component
│   └── index.css              # Global Tailwind CSS
├── server.ts                  # Express backend entry point with Vite middleware
├── package.json
└── README.md
```
