import os
import re
import json

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

# --- LlamaIndex Core Imports ---
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage,
    Settings,
)
from llama_index.embeddings.gemini import GeminiEmbedding
from llama_index.llms.gemini import Gemini
from llama_index.core.memory import ChatMemoryBuffer

load_dotenv()

# --- API Key ---
gemini_api_key = os.getenv("GEMINI_API_KEY")
if not gemini_api_key:
    raise ValueError("Missing GEMINI_API_KEY environment variable")

# --- Paths ---
STORAGE_PATH = "./storage"

# --- FastAPI App ---
app = FastAPI(
    title="Vidya RAG API",
    description="Dynamic subject-based RAG chat & flashcards API",
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://Vidya-frontend-fxoc.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Globals ---
INDEX = None
FLASH_ENGINE = None

# --- Pydantic Models ---
class ChatRequest(BaseModel):
    subject: str
    query: str


class ChatResponse(BaseModel):
    response: str


class FlashcardRequest(BaseModel):
    subject: str
    topic: str
    existing_questions: List[str] = []


class Flashcard(BaseModel):
    question: str
    answer: str


class FlashcardResponse(BaseModel):
    flashcards: List[Flashcard]


# --- Initialization ---
def initialize_models():
    Settings.llm = Gemini(
        api_key=gemini_api_key,
        model_name="models/gemini-2.5-flash"
    )
    Settings.embed_model = GeminiEmbedding(
        api_key=gemini_api_key,
        model_name="models/text-embedding-004"
    )


def get_index():
    global INDEX
    if INDEX is None:
        if os.path.exists(STORAGE_PATH):
            storage_context = StorageContext.from_defaults(
                persist_dir=STORAGE_PATH
            )
            INDEX = load_index_from_storage(storage_context)
        else:
            raise RuntimeError("Vector index not found.")
    return INDEX


# --- CHAT ENGINE ---
def get_chat_engine(subject: str):
    index = get_index()
    memory = ChatMemoryBuffer.from_defaults(token_limit=800)

    system_prompt = f"""
    You are an expert tutor for {subject}.

    RESPONSE FORMAT (MANDATORY):
    - One-line definition
    - Exactly 3 bullet points
    - Maximum 60 words

    RULES:
    - Stay strictly within {subject}
    - No paragraphs
    - No introductions or conclusions
    - No cross-subject references
    - If unclear, ask ONE short clarification question
    """

    return index.as_chat_engine(
        chat_mode="context",
        memory=memory,
        system_prompt=system_prompt
    )


# --- FLASHCARD ENGINE (SUBJECT-AWARE) ---
def get_flash_engine():
    global FLASH_ENGINE
    if FLASH_ENGINE is None:
        index = get_index()
        FLASH_ENGINE = index.as_query_engine(
            similarity_top_k=3,
            system_prompt="""
            You are a subject-specific exam flashcard generator.

            RULES:
            1. Use ONLY the provided subject
            2. Output STRICT JSON only
            3. Format:
               {"flashcards":[{"q":"question","a":"answer"}]}
            4. Questions must be exam-oriented
            5. Answers must be concise (1–2 sentences)
            """
        )
    return FLASH_ENGINE


@app.on_event("startup")
async def startup_event():
    initialize_models()
    get_index()
    get_flash_engine()
    print("Server ready")


# --- CHAT ENDPOINT ---
@app.post("/chat", response_model=ChatResponse)
async def handle_chat_query(request: ChatRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    if not request.subject.strip():
        raise HTTPException(status_code=400, detail="Subject cannot be empty")

    chat_engine = get_chat_engine(request.subject)
    response = await chat_engine.achat(request.query)

    return ChatResponse(response=str(response))


# --- FLASHCARD ENDPOINT (WITH SUBJECT) ---
@app.post("/flashcards", response_model=FlashcardResponse)
async def handle_flashcard_request(request: FlashcardRequest):
    if not request.topic.strip():
        raise HTTPException(status_code=400, detail="Topic cannot be empty")

    if not request.subject.strip():
        raise HTTPException(status_code=400, detail="Subject cannot be empty")

    engine = get_flash_engine()

    avoid = (
        f"\nAvoid repeating: {', '.join(request.existing_questions[:5])}"
        if request.existing_questions else ""
    )

    prompt = f"""
    Generate 5 university exam-level flashcards.

    SUBJECT: {request.subject}
    TOPIC: {request.topic}

    RULES:
    - Questions must belong strictly to {request.subject}
    - Be concise and factual
    - Output STRICT JSON only
    {avoid}
    """

    try:
        response = await engine.aquery(prompt)
        text = str(response).replace("```json", "").replace("```", "")
        match = re.search(r"\{[\s\S]*\}", text)

        if not match:
            raise ValueError("Invalid JSON")

        data = json.loads(match.group(0))

        cards = [
            Flashcard(question=c["q"], answer=c["a"])
            for c in data.get("flashcards", [])
            if "q" in c and "a" in c
        ]

        return FlashcardResponse(flashcards=cards[:5])

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
