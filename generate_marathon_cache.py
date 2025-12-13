"""
Marathon Cache Generator Script
================================

This script analyzes question papers to:
1. Extract all questions from PDFs
2. Count topic frequencies
3. Identify most frequently asked questions
4. Generate comprehensive answers using RAG
5. Export to marathon_cache.json

Author: Vidya Team
Date: 2024
"""

import os
import json
import re
from collections import Counter, defaultdict
from typing import List, Dict, Tuple
from dotenv import load_dotenv

# LlamaIndex imports
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage,
    Settings,
)
from llama_index.embeddings.gemini import GeminiEmbedding
from llama_index.llms.gemini import Gemini

# Load environment variables
load_dotenv()
gemini_api_key = os.getenv("GEMINI_API_KEY")

# Paths
QUESTION_PAPERS_PATH = "./QuestionPapers"
TEXTBOOKS_PATH = "./Textbooks"
STORAGE_PATH = "./storage"
OUTPUT_FILE = "./client/src/data/marathon_cache.json"

# Configuration
TOP_N_TOPICS = 10
TOP_N_QUESTIONS = 25


def initialize_models():
    """Initialize Gemini models for LlamaIndex"""
    print("🔧 Initializing Gemini models...")
    Settings.llm = Gemini(api_key=gemini_api_key, model_name="models/gemini-2.5-flash")
    Settings.embed_model = GeminiEmbedding(api_key=gemini_api_key, model_name="models/text-embedding-004")
    print("✅ Models initialized")


def load_or_create_index():
    """Load existing index or create new one"""
    if os.path.exists(STORAGE_PATH):
        print("📂 Loading existing index...")
        storage_context = StorageContext.from_defaults(persist_dir=STORAGE_PATH)
        return load_index_from_storage(storage_context)
    else:
        print("🏗️ Building new index from documents...")
        documents = (
            SimpleDirectoryReader(TEXTBOOKS_PATH, recursive=True).load_data() +
            SimpleDirectoryReader(QUESTION_PAPERS_PATH, recursive=True).load_data()
        )
        index = VectorStoreIndex.from_documents(documents)
        index.storage_context.persist(persist_dir=STORAGE_PATH)
        print("✅ Index created and saved")
        return index


def extract_questions_from_papers() -> List[str]:
    """
    Extract questions from PDF files in QuestionPapers directory
    
    Strategy:
    1. Load all PDFs as text
    2. Use regex patterns to identify questions
    3. Clean and normalize questions
    """
    print("\n📄 Extracting questions from papers...")
    
    documents = SimpleDirectoryReader(QUESTION_PAPERS_PATH, recursive=True).load_data()
    all_questions = []
    
    # Common question patterns in exam papers
    question_patterns = [
        r'^\d+\.\s+(.+?)(?=\n\d+\.|$)',  # "1. What is..."
        r'^Q\d+[.)]\s+(.+?)(?=\nQ\d+|$)',  # "Q1. What is..."
        r'^\(\d+\)\s+(.+?)(?=\n\(\d+\)|$)',  # "(1) What is..."
        r'^[a-z]\)\s+(.+?)(?=\n[a-z]\)|$)',  # "a) What is..."
    ]
    
    for doc in documents:
        text = doc.text
        
        # Try each pattern
        for pattern in question_patterns:
            matches = re.findall(pattern, text, re.MULTILINE | re.DOTALL)
            for match in matches:
                # Clean the question
                question = match.strip()
                # Remove extra whitespace
                question = re.sub(r'\s+', ' ', question)
                # Only keep questions that end with ? or are substantial
                if '?' in question or len(question) > 20:
                    # Remove common artifacts
                    question = question.split('\n')[0]  # Take first line
                    if len(question) > 15 and len(question) < 300:
                        all_questions.append(question)
    
    # Remove duplicates while preserving order
    seen = set()
    unique_questions = []
    for q in all_questions:
        q_normalized = q.lower().strip()
        if q_normalized not in seen:
            seen.add(q_normalized)
            unique_questions.append(q)
    
    print(f"✅ Extracted {len(unique_questions)} unique questions")
    return unique_questions


def extract_topics_from_questions(questions: List[str]) -> Counter:
    """
    Extract topics from questions using keyword matching
    
    Strategy:
    1. Define a list of OS topics
    2. Count how many questions mention each topic
    3. Return frequency counter
    """
    print("\n🏷️ Analyzing topic frequencies...")
    
    # Define OS topics to look for
    os_topics = {
        'paging': ['paging', 'page table', 'page fault', 'page replacement'],
        'system calls': ['system call', 'system-call', 'syscall'],
        'system protection': ['protection', 'access control', 'access matrix'],
        'semaphores': ['semaphore', 'semaphores', 'mutex', 'mutexes'],
        'segmentation': ['segmentation', 'segment table', 'segment'],
        'swapping': ['swapping', 'swap space', 'swap'],
        'page replacement': ['page replacement', 'fifo', 'lru', 'optimal'],
        'demand paging': ['demand paging', 'demand-paging'],
        'disk scheduling': ['disk scheduling', 'fcfs disk', 'sstf', 'scan', 'c-scan'],
        'scheduling algorithms': ['scheduling algorithm', 'cpu scheduling', 'fcfs', 'sjf', 'round robin'],
        'deadlock': ['deadlock', 'deadlocks', 'resource allocation'],
        'process': ['process', 'processes', 'process control'],
        'thread': ['thread', 'threading', 'multithreading'],
        'memory management': ['memory management', 'memory allocation'],
        'file system': ['file system', 'filesystem', 'directory'],
        'virtual memory': ['virtual memory', 'virtual address'],
        'thrashing': ['thrashing', 'working set'],
    }
    
    topic_counter = Counter()
    
    for question in questions:
        question_lower = question.lower()
        for topic, keywords in os_topics.items():
            if any(keyword in question_lower for keyword in keywords):
                topic_counter[topic] += 1
    
    print(f"✅ Found {len(topic_counter)} topics")
    return topic_counter


def count_question_frequency(questions: List[str]) -> List[Tuple[str, int]]:
    """
    Count how many times similar questions appear
    
    Strategy:
    1. Normalize questions (lowercase, remove punctuation)
    2. Count exact and near-exact matches
    3. Return sorted by frequency
    """
    print("\n🔢 Counting question frequencies...")
    
    question_counter = Counter()
    
    for q in questions:
        # Normalize: lowercase, remove extra spaces
        normalized = re.sub(r'\s+', ' ', q.lower().strip())
        # Remove question marks and periods for better matching
        normalized = normalized.replace('?', '').replace('.', '')
        question_counter[q] += 1  # Use original question as key
    
    # Sort by frequency
    sorted_questions = question_counter.most_common()
    
    print(f"✅ Counted {len(sorted_questions)} unique questions")
    return sorted_questions


def generate_answer_with_rag(question: str, index: VectorStoreIndex) -> str:
    """
    Generate comprehensive answer using RAG
    
    Strategy:
    1. Use the index to find relevant context
    2. Generate detailed answer with Gemini
    3. Return formatted answer
    """
    query_engine = index.as_query_engine(
        similarity_top_k=5,
        system_prompt=(
            "You are an expert Operating Systems professor. "
            "Provide comprehensive, detailed, and accurate answers to exam questions. "
            "Use the provided context from textbooks and question papers. "
            "Structure your answer clearly with sections if needed. "
            "Include examples where appropriate."
        )
    )
    
    response = query_engine.query(question)
    return str(response)


def generate_marathon_cache():
    """Main function to generate marathon cache"""
    print("=" * 60)
    print("🏃 MARATHON CACHE GENERATOR")
    print("=" * 60)
    
    # Step 1: Initialize
    initialize_models()
    index = load_or_create_index()
    
    # Step 2: Extract questions
    questions = extract_questions_from_papers()
    
    if not questions:
        print("⚠️ No questions found! Check your PDF files.")
        return
    
    # Step 3: Analyze topics
    topic_frequencies = extract_topics_from_questions(questions)
    top_topics = [
        {"topic": topic, "frequency": freq}
        for topic, freq in topic_frequencies.most_common(TOP_N_TOPICS)
    ]
    
    print("\n📊 Top Topics:")
    for item in top_topics:
        print(f"  • {item['topic']}: {item['frequency']} times")
    
    # Step 4: Count question frequencies
    question_frequencies = count_question_frequency(questions)
    
    # Step 5: Generate answers for top questions
    print(f"\n🤖 Generating answers for top {TOP_N_QUESTIONS} questions...")
    print("⏳ This may take several minutes...\n")
    
    top_questions = []
    for i, (question, freq) in enumerate(question_frequencies[:TOP_N_QUESTIONS], 1):
        print(f"[{i}/{TOP_N_QUESTIONS}] Processing: {question[:60]}...")
        
        try:
            answer = generate_answer_with_rag(question, index)
            top_questions.append({
                "question": question,
                "appearances": freq,
                "answer": answer,
                "attempted": True
            })
            print(f"  ✅ Generated ({len(answer)} chars)")
        except Exception as e:
            print(f"  ❌ Error: {e}")
            top_questions.append({
                "question": question,
                "appearances": freq,
                "answer": "Answer generation failed. Please try again.",
                "attempted": False
            })
    
    # Step 6: Create final structure
    marathon_data = {
        "top_topics": top_topics,
        "top_questions": top_questions
    }
    
    # Step 7: Save to JSON
    print(f"\n💾 Saving to {OUTPUT_FILE}...")
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(marathon_data, f, indent=2, ensure_ascii=False)
    
    print("✅ Marathon cache generated successfully!")
    print(f"📁 Output: {OUTPUT_FILE}")
    print(f"📊 Topics: {len(top_topics)}")
    print(f"❓ Questions: {len(top_questions)}")
    print("=" * 60)


if __name__ == "__main__":
    generate_marathon_cache()
