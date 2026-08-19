import type { QuestionType, DifficultyLevel } from '../../src/types.js';

// Predefined topic dictionary with keywords for common university subjects
export const TOPIC_TAXONOMY: { [coursePattern: string]: { [topic: string]: string[] } } = {
  // Circuit Analysis / Basic Electrical
  'circuit|electrical|eee|ee101|eee201': {
    'KCL & KVL': [
      'kcl', 'kvl', 'kirchhoff', 'current law', 'voltage law', 'loop rule', 'junction rule', 'node voltage', 'branch current'
    ],
    'Mesh & Nodal Analysis': [
      'mesh analysis', 'nodal analysis', 'supernode', 'supermesh', 'node analysis', 'mesh current', 'simultaneous equations', 'matrix method'
    ],
    'Thevenin & Norton Theorems': [
      'thevenin', 'thevenin\'s', 'norton', 'norton\'s', 'maximum power transfer', 'rth', 'vth', 'inorton', 'equivalent circuit', 'load resistance'
    ],
    'Superposition & Source Transformation': [
      'superposition', 'superposition theorem', 'source transformation', 'linearity', 'independent source', 'dependent source'
    ],
    'AC Circuit & Sinusoids': [
      'ac circuit', 'sinusoidal', 'phasor', 'impedance', 'admittance', 'reactance', 'power factor', 'apparent power', 'reactive power', 'complex power', 'rms'
    ],
    'Resonance & Filters': [
      'resonance', 'resonant frequency', 'quality factor', 'q factor', 'bandwidth', 'series resonance', 'parallel resonance', 'half power', 'filter', 'bode plot'
    ],
    'Transient Analysis': [
      'transient', 'rc circuit', 'rl circuit', 'rlc circuit', 'time constant', 'step response', 'natural response', 'differential equation', 'laplace'
    ],
    'Two-Port Networks': [
      'two-port', 'z-parameter', 'y-parameter', 'h-parameter', 'abcd parameter', 'hybrid parameter', 'transmission parameters'
    ],
    'Magnetic Circuits & Transformers': [
      'mutual inductance', 'dot convention', 'transformer', 'magnetic flux', 'reluctance', 'ideal transformer'
    ]
  },

  // Data Structures & Algorithms
  'data structure|algorithm|dsa|cse205|cs201|algo': {
    'Arrays, Stacks & Queues': [
      'stack', 'queue', 'deque', 'circular queue', 'postfix', 'prefix', 'infix', 'parentheses', 'array', 'sliding window'
    ],
    'Linked Lists': [
      'linked list', 'singly linked', 'doubly linked', 'circular linked', 'node pointer', 'reverse linked list', 'floyd cycle'
    ],
    'Trees & Binary Search Trees': [
      'binary tree', 'bst', 'binary search tree', 'tree traversal', 'inorder', 'preorder', 'postorder', 'height', 'depth', 'avl', 'red black', 'tree balance'
    ],
    'Heaps & Priority Queues': [
      'heap', 'min heap', 'max heap', 'heapify', 'heapsort', 'priority queue', 'kth largest'
    ],
    'Hashing & Hash Tables': [
      'hash table', 'hashing', 'hash function', 'collision resolution', 'chaining', 'open addressing', 'linear probing', 'quadratic probing'
    ],
    'Graphs & Graph Algorithms': [
      'graph', 'bfs', 'dfs', 'breadth first', 'depth first', 'dijkstra', 'shortest path', 'bellman ford', 'kruskal', 'prim', 'minimum spanning tree', 'topological sort', 'floyd warshall'
    ],
    'Dynamic Programming': [
      'dynamic programming', 'memoization', 'tabulation', 'knapsack', 'lcs', 'longest common subsequence', 'lis', 'matrix chain', 'coin change', 'optimal substructure', 'overlapping subproblems'
    ],
    'Greedy Algorithms': [
      'greedy', 'activity selection', 'huffman coding', 'fractional knapsack', 'job sequencing'
    ],
    'Sorting & Searching': [
      'quicksort', 'mergesort', 'binary search', 'time complexity', 'space complexity', 'asymptotic notation', 'big o', 'omega', 'theta', 'master theorem'
    ]
  },

  // Database Management Systems
  'database|dbms|cse311|sql': {
    'ER Modeling & Relational Model': [
      'er diagram', 'entity relationship', 'cardinality', 'weak entity', 'attribute', 'relational model', 'foreign key', 'primary key', 'candidate key'
    ],
    'SQL & Queries': [
      'sql', 'select', 'join', 'group by', 'having', 'aggregate function', 'subquery', 'nested query', 'view', 'trigger', 'stored procedure'
    ],
    'Relational Algebra & Calculus': [
      'relational algebra', 'selection', 'projection', 'cartesian product', 'theta join', 'division', 'tuple relational calculus', 'domain relational calculus'
    ],
    'Normalization': [
      'normalization', 'functional dependency', '1nf', '2nf', '3nf', 'bcnf', 'lossless decomposition', 'dependency preservation', 'canonical cover'
    ],
    'Transactions & Concurrency': [
      'acid', 'atomicity', 'consistency', 'isolation', 'durability', 'transaction', 'serializability', 'two-phase locking', '2pl', 'deadlock', 'timestamp ordering', 'concurrency control'
    ],
    'Indexing & B-Trees': [
      'indexing', 'b-tree', 'b+ tree', 'dense index', 'sparse index', 'hashing in db', 'query optimization', 'cost estimation'
    ]
  },

  // Operating Systems
  'operating system|os|cse325': {
    'Processes & Threads': [
      'process', 'thread', 'pcb', 'context switch', 'fork', 'exec', 'multithreading', 'user thread', 'kernel thread'
    ],
    'CPU Scheduling': [
      'scheduling', 'fcfs', 'sjf', 'round robin', 'priority scheduling', 'turnaround time', 'waiting time', 'gantt chart'
    ],
    'Process Synchronization': [
      'synchronization', 'critical section', 'semaphore', 'mutex', 'peterson', 'dining philosophers', 'producer consumer', 'readers writers', 'deadlock'
    ],
    'Memory Management & Paging': [
      'paging', 'segmentation', 'page replacement', 'fifo', 'lru', 'optimal page', 'virtual memory', 'tlb', 'thrashing', 'page fault'
    ],
    'File Systems & I/O': [
      'file system', 'inode', 'directory structure', 'disk scheduling', 'fcfs', 'sstf', 'scan', 'c-scan'
    ]
  }
};

// Generic engineering keywords fallback
const GENERIC_KEYWORD_TOPICS: { [topic: string]: string[] } = {
  'Differential Equations & Calculus': ['differential equation', 'laplace', 'fourier', 'eigenvalue', 'matrix', 'integral', 'gradient', 'taylor series'],
  'Thermodynamics': ['entropy', 'enthalpy', 'carnot', 'first law', 'second law', 'heat transfer', 'otto cycle', 'refrigeration'],
  'Digital Logic Design': ['k-map', 'boolean algebra', 'multiplexer', 'flip flop', 'counter', 'logic gate', 'decoder', 'combinational'],
  'Computer Networks': ['tcp', 'udp', 'ip address', 'osi model', 'routing', 'subnetting', 'http', 'socket', 'congestion control'],
  'Object-Oriented Programming': ['polymorphism', 'inheritance', 'encapsulation', 'abstraction', 'interface', 'class', 'constructor']
};

export function classifyQuestionTopic(
  questionText: string,
  courseName: string = '',
  courseCode: string = ''
): { topic: string; subTopic?: string; confidence: number } {
  const textLower = questionText.toLowerCase();
  const contextLower = `${courseName} ${courseCode}`.toLowerCase();

  // 1. Try matching within specific course domain
  for (const [coursePattern, topics] of Object.entries(TOPIC_TAXONOMY)) {
    const courseRegex = new RegExp(coursePattern, 'i');
    if (courseRegex.test(contextLower) || courseRegex.test(textLower)) {
      let bestTopic = '';
      let maxMatches = 0;
      let matchedKeyword = '';

      for (const [topicName, keywords] of Object.entries(topics)) {
        let matches = 0;
        for (const kw of keywords) {
          const kwRegex = new RegExp(`\\b${kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
          if (kwRegex.test(textLower)) {
            matches += kw.length > 5 ? 2 : 1;
            matchedKeyword = kw;
          }
        }
        if (matches > maxMatches) {
          maxMatches = matches;
          bestTopic = topicName;
        }
      }

      if (bestTopic && maxMatches > 0) {
        return {
          topic: bestTopic,
          subTopic: matchedKeyword ? matchedKeyword.toUpperCase() : undefined,
          confidence: Math.min(0.95, 0.6 + maxMatches * 0.1)
        };
      }
    }
  }

  // 2. Global search across all taxonomy topics
  for (const [, topics] of Object.entries(TOPIC_TAXONOMY)) {
    for (const [topicName, keywords] of Object.entries(topics)) {
      for (const kw of keywords) {
        if (kw.length > 3) {
          const kwRegex = new RegExp(`\\b${kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
          if (kwRegex.test(textLower)) {
            return {
              topic: topicName,
              subTopic: kw.toUpperCase(),
              confidence: 0.75
            };
          }
        }
      }
    }
  }

  // 3. Search generic technical topics
  for (const [topicName, keywords] of Object.entries(GENERIC_KEYWORD_TOPICS)) {
    for (const kw of keywords) {
      if (textLower.includes(kw)) {
        return {
          topic: topicName,
          confidence: 0.70
        };
      }
    }
  }

  // 4. Heuristic Fallback: derive topic from noun phrases
  const keyMatch = textLower.match(/(?:explain|state|derive|prove|describe|calculate|find)\s+(?:the\s+)?([a-z\s]{3,30}?)(?:\s+theorem|\s+rule|\s+law|\s+algorithm|\s+circuit|\s+diagram|\s+using|\s+with|\s+in|\.|\?|$)/i);
  if (keyMatch && keyMatch[1]) {
    const rawPhrase = keyMatch[1].trim();
    if (rawPhrase.length > 3 && !['following', 'given', 'below'].includes(rawPhrase)) {
      const formatted = rawPhrase.charAt(0).toUpperCase() + rawPhrase.slice(1);
      return {
        topic: formatted,
        confidence: 0.50
      };
    }
  }

  return {
    topic: 'General Concepts',
    confidence: 0.40
  };
}

export function detectQuestionType(questionText: string): QuestionType {
  const textLower = questionText.toLowerCase();

  if (/derive|derivation|deduce|obtain an expression|show that/i.test(textLower)) {
    return 'Derivation';
  }
  if (/calculate|determine|find the value|compute|numerical|evaluate the current|solve for/i.test(textLower)) {
    return 'Numerical';
  }
  if (/define|what is|what do you mean by|state the definition|definition of/i.test(textLower)) {
    return 'Definition';
  }
  if (/design|implement|synthesize|draw the schematic|construct|develop an algorithm/i.test(textLower)) {
    return 'Design';
  }
  if (/write short notes?|briefly explain|short note on/i.test(textLower)) {
    return 'Short Note';
  }
  if (/why|justify|differentiate|compare|explain why|what happens if|concept/i.test(textLower)) {
    return 'Conceptual';
  }
  return 'Theoretical';
}

export function estimateDifficulty(questionText: string, marks: number): DifficultyLevel {
  const textLower = questionText.toLowerCase();

  // High cognitive / long complex tasks
  const hasComplexTerms = /design|prove that|derive the expression|synthesize|evaluate and compare|optimiz|complex|proof/i.test(textLower);
  if (marks >= 10 || (marks >= 7 && hasComplexTerms)) {
    return 'Hard';
  }

  // Low cognitive tasks
  const hasBasicTerms = /define|state|what is|list the|mention|name the|give two examples/i.test(textLower);
  if (marks <= 3 || (marks <= 5 && hasBasicTerms)) {
    return 'Easy';
  }

  return 'Medium';
}
