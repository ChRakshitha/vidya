# How to Generate Marathon Cache Data

## Quick Start

### Prerequisites
```bash
# Ensure you have the required packages
pip install -r requirements.txt

# Make sure your .env file has GEMINI_API_KEY
echo "GEMINI_API_KEY=your_key_here" > .env
```

### Run the Script
```bash
python generate_marathon_cache.py
```

### What Happens
1. ✅ Loads your question papers from `QuestionPapers/`
2. ✅ Extracts all questions using regex patterns
3. ✅ Analyzes topic frequencies
4. ✅ Generates AI-powered answers for top 25 questions
5. ✅ Saves to `client/src/data/marathon_cache.json`

### Expected Time
- **Small dataset (5 papers):** ~10-15 minutes
- **Large dataset (20+ papers):** ~30-60 minutes

---

## Configuration

Edit these variables in `generate_marathon_cache.py`:

```python
# How many topics to include
TOP_N_TOPICS = 10  # Default: 10

# How many questions to generate answers for
TOP_N_QUESTIONS = 25  # Default: 25

# Paths
QUESTION_PAPERS_PATH = "./QuestionPapers"
TEXTBOOKS_PATH = "./Textbooks"
OUTPUT_FILE = "./client/src/data/marathon_cache.json"
```

---

## Troubleshooting

### Issue: "No questions found"
**Solution:** Check your PDF files have proper text (not scanned images)

### Issue: "API rate limit exceeded"
**Solution:** Reduce `TOP_N_QUESTIONS` to 10 or add delays between API calls

### Issue: "Out of memory"
**Solution:** Process papers in batches or increase system RAM

---

## Advanced Usage

### Generate for Specific Papers Only
```python
# Modify the script to process only certain files
QUESTION_PAPERS_PATH = "./QuestionPapers/2023"
```

### Custom Topic List
```python
# Add your own topics to the os_topics dictionary
os_topics = {
    'your_topic': ['keyword1', 'keyword2'],
    # ...
}
```

### Export to Different Format
```python
# Save as CSV instead of JSON
import csv
with open('marathon_cache.csv', 'w') as f:
    writer = csv.DictWriter(f, fieldnames=['question', 'answer', 'frequency'])
    writer.writeheader()
    writer.writerows(top_questions)
```

---

## Output Example

```json
{
  "top_topics": [
    {"topic": "paging", "frequency": 9},
    {"topic": "system calls", "frequency": 8}
  ],
  "top_questions": [
    {
      "question": "What is paging?",
      "appearances": 2,
      "answer": "Detailed answer here...",
      "attempted": true
    }
  ]
}
```

---

## Tips for Best Results

1. **Clean PDFs:** Use text-based PDFs, not scanned images
2. **Consistent Format:** Question papers with clear numbering work best
3. **Quality Textbooks:** Better source material = better answers
4. **Review Output:** Always manually review generated answers for accuracy
5. **Iterate:** Run multiple times with different configurations

---

## Next Steps

After generating the cache:

1. ✅ Verify the JSON file was created
2. ✅ Check a few answers for quality
3. ✅ Restart your React app to see the new data
4. ✅ Test the Marathon page in the UI

---

## Need Help?

- 📖 Read `MARATHON_CACHE_DOCUMENTATION.md` for technical details
- 🐛 Check error messages in the console output
- 💡 Adjust regex patterns if questions aren't being detected
