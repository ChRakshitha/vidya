import os
import json
import re
from typing import List
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ==============================
# OpenRouter client (OpenAI-compatible)
# ==============================
from openai import AsyncOpenAI

# ==============================
# LlamaIndex CORE
# ==============================
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage,
    Settings,
)
from llama_index.embeddings.gemini import GeminiEmbedding

load_dotenv()

# ==============================
# ENV
# ==============================
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not OPENROUTER_API_KEY:
    print("WARNING: OPENROUTER_API_KEY not found in env")

if not GEMINI_API_KEY:
    # Try to read from .env manually just in case load_dotenv failed or for debug
    # But usually it works. If missing, we can't use Gemini Embeddings.
    print("WARNING: GEMINI_API_KEY not found in env. Embeddings might fail.")

# ==============================
# PATHS
# ==============================
STORAGE_PATH = "./storage"
DOCS_PATH = "./QuestionPapers"

# ==============================
# OpenRouter Client
# ==============================
client = AsyncOpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=OPENROUTER_API_KEY,
)

# ==============================
# GLOBAL INDEX
# ==============================
INDEX = None

# ==============================
# FASTAPI LIFESPAN
# ==============================
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Use Gemini Embeddings (Reliable and Free tier available)
    try:
        if GEMINI_API_KEY:
            Settings.embed_model = GeminiEmbedding(
                api_key=GEMINI_API_KEY,
                model_name="models/text-embedding-004"
            )
        else:
            raise ValueError("No Gemini API Key")
    except Exception as e:
        print(f"Error setting up Gemini Embeddings: {e}. Falling back to local (might fail if Torch broken).")
        Settings.embed_model = "local" # Will likely fail based on previous error, but fallback.

    # Startup: Load or Build Index
    try:
        get_index()
        print("✅ Vidya API ready (OpenRouter LLM + Gemini Embeddings)")
    except Exception as e:
        print(f"❌ Error initializing index: {e}")
    
    yield
    # Shutdown
    print("🛑 Vidya API shutting down")

# ==============================
# FASTAPI APP
# ==============================
app = FastAPI(
    title="Vidya RAG API",
    version="4.2.0",
    description="OpenRouter (Qwen) + Local Embeddings RAG Tutor",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://Vidya-frontend-fxoc.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================
# MODELS
# ==============================
class ChatRequest(BaseModel):
    subject: str
    query: str

class ChatResponse(BaseModel):
    response: str

class FlashcardRequest(BaseModel):
    subject: str
    topic: str

class Flashcard(BaseModel):
    question: str
    answer: str

class FlashcardResponse(BaseModel):
    flashcards: List[Flashcard]

# ==============================
# VECTOR INDEX
# ==============================
def get_index():
    global INDEX

    if INDEX is not None:
        return INDEX

    # Load existing index
    if os.path.exists(STORAGE_PATH):
        try:
            storage_context = StorageContext.from_defaults(persist_dir=STORAGE_PATH)
            INDEX = load_index_from_storage(storage_context)
            return INDEX
        except Exception as e:
            print(f"Failed to load index from storage: {e}")
            # Fallthrough to rebuild if load fails (optional, but safer is to rebuild)

    # Build new index
    if not os.path.exists(DOCS_PATH):
        print(f"Warning: {DOCS_PATH} not found. Creating empty index.")
        INDEX = VectorStoreIndex.from_documents([])
        return INDEX

    print("Building new index from documents...")
    documents = SimpleDirectoryReader(DOCS_PATH, recursive=True).load_data()
    INDEX = VectorStoreIndex.from_documents(documents)
    INDEX.storage_context.persist(persist_dir=STORAGE_PATH)

    return INDEX

# ==============================
# LLM CALL (OpenRouter) with retry logic
# ==============================
async def call_llm(system_prompt: str, user_prompt: str, max_retries: int = 3) -> str:
    import asyncio
    
    for attempt in range(max_retries):
        try:
            completion = await client.chat.completions.create(
                model="meta-llama/llama-3.3-70b-instruct:free",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.7,
                max_tokens=1024,
                extra_headers={
                    "HTTP-Referer": "https://vidya.app",
                    "X-Title": "Vidya Tutor",
                },
            )
            result = completion.choices[0].message.content
            if result:
                return result.strip()
            return ""
        except Exception as e:
            error_str = str(e)
            if "429" in error_str or "rate" in error_str.lower():
                wait_time = (attempt + 1) * 5  # 5, 10, 15 seconds
                print(f"Rate limited. Retry {attempt + 1}/{max_retries} in {wait_time}s...")
                await asyncio.sleep(wait_time)
            else:
                import traceback
                print(f"LLM Call Error: {type(e).__name__}: {e}")
                traceback.print_exc()
                return "Sorry, I encountered an error connecting to the AI tutor."
    
    return "Sorry, the AI tutor is busy. Please try again in a moment."

# ==============================
# CHAT ENDPOINT
# ==============================
@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    if not req.query.strip():
        raise HTTPException(400, "Query cannot be empty")

    # 1. Retrieve Context
    index = get_index()
    if index:
        retriever = index.as_retriever(similarity_top_k=3)
        nodes = retriever.retrieve(req.query)
        context_text = "\n\n".join(n.text for n in nodes)
    else:
        context_text = "No context available."

    # 2. Construct Prompts with strict subject limitation
    system_prompt = f"""You are an expert tutor ONLY for {req.subject}. You must REFUSE to answer any question that is not related to {req.subject}.

STRICT RULES:
1. ONLY answer questions about {req.subject}
2. If the question is about ANY other topic (cooking, sports, general knowledge, other subjects, personal questions, jokes, etc.), respond EXACTLY with: "I can only help with {req.subject} questions. Please ask something related to {req.subject}."
3. Do NOT answer off-topic questions even if the user insists
4. Do NOT provide information about other subjects

RESPONSE FORMAT (only for valid {req.subject} questions):
- One-line definition
- Exactly 3 bullet points
- Max 60 words total
- No paragraphs"""

    user_prompt = f"""CONTEXT FROM TEXTBOOKS/PAPERS:
{context_text}

QUESTION:
{req.query}

Remember: If this question is NOT about {req.subject}, refuse to answer it."""

    # 3. Call LLM
    answer = await call_llm(system_prompt, user_prompt)
    return ChatResponse(response=answer)

# ==============================
# FLASHCARDS ENDPOINT
# ==============================
@app.post("/flashcards", response_model=FlashcardResponse)
async def flashcards(req: FlashcardRequest):
    if not req.topic.strip():
        raise HTTPException(400, "Topic required")

    system_prompt = f"""You are a flashcard generator. Generate exactly 5 flashcards for university exams.

Subject: {req.subject}
Topic: {req.topic}

CRITICAL INSTRUCTIONS:
1. Output ONLY a JSON object, nothing else
2. No thinking, no explanations, no markdown
3. Start your response with {{ and end with }}

Required format:
{{"flashcards":[{{"q":"question text","a":"answer text"}}]}}"""

    user_prompt = "Generate 5 flashcards now. Output JSON only."

    raw = await call_llm(system_prompt, user_prompt)
    
    print(f"Flashcard raw response: {raw[:500]}...")  # Debug log
    
    # Cleanup: remove thinking tags, markdown, etc.
    clean_raw = raw
    
    # Remove <think>...</think> tags (Qwen sometimes uses these)
    clean_raw = re.sub(r'<think>[\s\S]*?</think>', '', clean_raw)
    
    # Remove markdown code blocks
    clean_raw = clean_raw.replace("```json", "").replace("```", "")
    
    # Remove any text before the first { and after the last }
    clean_raw = clean_raw.strip()

    try:
        # Find JSON object
        start_idx = clean_raw.find('{')
        end_idx = clean_raw.rfind('}')
        
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            json_str = clean_raw[start_idx:end_idx+1]
            data = json.loads(json_str)
            
            cards = []
            for c in data.get("flashcards", []):
                if "q" in c and "a" in c:
                    cards.append(Flashcard(question=c["q"], answer=c["a"]))
            
            if cards:
                return FlashcardResponse(flashcards=cards[:5])
        
        # If we get here, parsing failed
        raise ValueError("No valid flashcards found")

    except Exception as e:
        print(f"JSON Error: {e}. Raw output: {raw}")
        raise HTTPException(500, f"Failed to generate valid flashcards: {str(e)}")

# ==============================
# RUN
# ==============================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )