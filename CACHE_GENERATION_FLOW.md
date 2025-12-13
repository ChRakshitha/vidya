# Marathon Cache Generation - Visual Flow

## 📊 Complete Data Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                    INPUT: Question Papers                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ 1st set  │  │ 2nd set  │  │ 3rd set  │  │ 4th set  │  ...   │
│  │  .pdf    │  │  .pdf    │  │  .pdf    │  │  .pdf    │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              STEP 1: PDF Text Extraction                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ SimpleDirectoryReader (LlamaIndex)                       │   │
│  │ • Reads all PDFs                                         │   │
│  │ • Converts to plain text                                 │   │
│  │ • Preserves structure                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    Raw Text Documents
                    ┌──────────────┐
                    │ "1. What is  │
                    │ paging?      │
                    │ 2. Explain   │
                    │ deadlock..." │
                    └──────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│            STEP 2: Question Detection (Regex)                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Pattern Matching:                                        │   │
│  │ ✓ ^\d+\.\s+(.+?)     → "1. What is..."                  │   │
│  │ ✓ ^Q\d+[.)]\s+(.+?)  → "Q1. Explain..."                 │   │
│  │ ✓ ^\(\d+\)\s+(.+?)   → "(1) Define..."                  │   │
│  │ ✓ ^[a-z]\)\s+(.+?)   → "a) What is..."                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    Extracted Questions
                    ┌──────────────────┐
                    │ • What is paging?│
                    │ • Explain deadlock│
                    │ • Define semaphore│
                    │ • (67 total)     │
                    └──────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                    ▼                   ▼
    ┌───────────────────────┐   ┌──────────────────────┐
    │   STEP 3A: Topic      │   │  STEP 3B: Question   │
    │   Frequency Analysis  │   │  Frequency Count     │
    └───────────────────────┘   └──────────────────────┘
                    │                   │
                    ▼                   ▼
        ┌─────────────────┐     ┌─────────────────┐
        │ Keyword Match   │     │ Normalize &     │
        │ Against Topics  │     │ Deduplicate     │
        └─────────────────┘     └─────────────────┘
                    │                   │
                    ▼                   ▼
        ┌─────────────────┐     ┌─────────────────┐
        │ paging: 9       │     │ "What is        │
        │ syscalls: 8     │     │  paging?": 2    │
        │ semaphores: 8   │     │ "Explain        │
        │ ...             │     │  deadlock": 1   │
        └─────────────────┘     └─────────────────┘
                    │                   │
                    │                   ▼
                    │       ┌──────────────────────┐
                    │       │  STEP 4: RAG Answer  │
                    │       │  Generation          │
                    │       └──────────────────────┘
                    │                   │
                    │                   ▼
                    │       ┌──────────────────────┐
                    │       │ For each question:   │
                    │       │ 1. Vector search     │
                    │       │ 2. Retrieve context  │
                    │       │ 3. Generate answer   │
                    │       └──────────────────────┘
                    │                   │
                    └─────────┬─────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                 STEP 5: JSON Export                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ {                                                        │   │
│  │   "top_topics": [...],                                  │   │
│  │   "top_questions": [...]                                │   │
│  │ }                                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                OUTPUT: marathon_cache.json                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ • 10 top topics with frequencies                         │   │
│  │ • 25 top questions with comprehensive answers            │   │
│  │ • Ready for frontend consumption                         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔍 RAG Answer Generation - Detailed Flow

```
Question: "What is paging?"
        │
        ▼
┌─────────────────────────────────────┐
│  1. Convert to Embedding Vector     │
│  text-embedding-004                 │
│  "What is paging?" → [0.23, -0.45,  │
│                       0.67, ...]    │
│  (768 dimensions)                   │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  2. Vector Database Search          │
│  Find top 5 similar chunks          │
│                                     │
│  Cosine Similarity Scores:          │
│  • Chunk #234: 0.92 ✓               │
│  • Chunk #567: 0.89 ✓               │
│  • Chunk #123: 0.85 ✓               │
│  • Chunk #890: 0.82 ✓               │
│  • Chunk #445: 0.78 ✓               │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  3. Retrieved Context               │
│                                     │
│  Chunk #234 (Silberschatz p.234):   │
│  "Paging is a memory-management     │
│   scheme that permits the physical  │
│   address space..."                 │
│                                     │
│  Chunk #567 (Tanenbaum p.189):      │
│  "In paging, the virtual address    │
│   space is divided into fixed-size  │
│   units called pages..."            │
│                                     │
│  [3 more chunks...]                 │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  4. Prompt Construction             │
│                                     │
│  System: "You are an OS professor"  │
│  Context: [5 chunks above]          │
│  Question: "What is paging?"        │
│  Instruction: "Provide detailed     │
│               answer..."            │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  5. Gemini 2.5 Flash Generation     │
│                                     │
│  Input tokens: ~2000                │
│  Processing time: ~3-5 seconds      │
│  Output tokens: ~500-1000           │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  6. Generated Answer                │
│                                     │
│  "Paging is a memory-management     │
│   scheme that permits the physical  │
│   address space of a process to be  │
│   noncontiguous. It works by        │
│   dividing physical memory into     │
│   fixed-sized blocks called frames  │
│   (typically 4KB) and logical       │
│   memory into blocks of the same    │
│   size called pages...              │
│                                     │
│   [Continues for 1500+ chars]"      │
└─────────────────────────────────────┘
        │
        ▼
    Saved to JSON
```

---

## 📈 Performance Breakdown

```
Total Time: ~15 minutes for 25 questions

┌────────────────────────────────────────────┐
│ PDF Loading          ████░░░░░░  5 sec     │
│ Question Extraction  ██░░░░░░░░  2 sec     │
│ Topic Analysis       █░░░░░░░░░  1 sec     │
│ Answer Gen (25 Q)    ████████░░  600 sec   │
│ JSON Export          █░░░░░░░░░  1 sec     │
└────────────────────────────────────────────┘
                       Total: ~10 min
```

---

## 🎯 Key Technologies

```
┌─────────────────────────────────────────────────────────┐
│                   Technology Stack                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  PDF Processing:  SimpleDirectoryReader (LlamaIndex)   │
│                   ↓                                     │
│  Text Analysis:   Regex (Python re module)             │
│                   ↓                                     │
│  Embeddings:      text-embedding-004 (Google)          │
│                   ↓                                     │
│  Vector Search:   FAISS / ChromaDB (LlamaIndex)        │
│                   ↓                                     │
│  LLM:             Gemini 2.5 Flash (Google)            │
│                   ↓                                     │
│  Output:          JSON (Python json module)            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 💡 Example: From PDF to JSON

### Input PDF Content:
```
OPERATING SYSTEMS EXAMINATION - 2023

1. What is paging?
2. Explain the concept of deadlock.
3. What are system calls?
```

### After Question Extraction:
```python
questions = [
    "What is paging?",
    "Explain the concept of deadlock.",
    "What are system calls?"
]
```

### After Topic Analysis:
```python
topic_counter = {
    'paging': 1,
    'deadlock': 1,
    'system calls': 1
}
```

### After RAG Generation:
```python
answers = {
    "What is paging?": "Paging is a memory-management scheme...",
    # ... full 1500-char answer
}
```

### Final JSON Output:
```json
{
  "top_topics": [
    {"topic": "paging", "frequency": 1}
  ],
  "top_questions": [
    {
      "question": "What is paging?",
      "appearances": 1,
      "answer": "Paging is a memory-management scheme that permits...",
      "attempted": true
    }
  ]
}
```

---

## 🚀 Ready to Run?

```bash
python generate_marathon_cache.py
```

See `HOW_TO_GENERATE_CACHE.md` for detailed instructions!
