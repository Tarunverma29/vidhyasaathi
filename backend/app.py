"""
VidyaSaathi Backend — FastAPI
Run: uvicorn app:app --reload --port 8000
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import json

from services.gemini import (
    explain_image, tutor_chat, generate_study_plan,
    research_assistant, grade_assignment, generate_flashcards
)
from services.scholar import search_papers, generate_citation

app = FastAPI(title="VidyaSaathi API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)


# ── Health ────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "VidyaSaathi API running", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}


# ── 1. Snap & Learn ───────────────────────────────────────────
@app.post("/snap-learn")
async def snap_learn(
    image: UploadFile = File(...),
    language: str = Form("en"),
    question: str = Form("")
):
    """Upload image, get explanation in chosen language"""
    allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if image.content_type not in allowed:
        raise HTTPException(400, "Only image files allowed (jpg, png, webp)")

    image_bytes = await image.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(400, "Image too large — max 10MB")

    result = await explain_image(image_bytes, image.content_type, language, question)
    return result


# ── 2. AI Tutor ───────────────────────────────────────────────
class TutorRequest(BaseModel):
    messages: list           # [{"role": "user"|"assistant", "content": "..."}]
    language: str = "en"
    subject: str = ""

@app.post("/tutor")
async def tutor(req: TutorRequest):
    """Conversational AI tutor"""
    if not req.messages:
        raise HTTPException(400, "Messages cannot be empty")
    result = await tutor_chat(req.messages, req.language, req.subject)
    return result


# ── 3. Study Planner ──────────────────────────────────────────
class StudyPlanRequest(BaseModel):
    subject: str
    exam_date: str           # e.g. "2025-04-15"
    weak_topics: list = []
    hours_per_day: int = 3
    language: str = "en"

@app.post("/study-planner")
async def study_planner(req: StudyPlanRequest):
    """Generate AI study plan"""
    result = await generate_study_plan(
        req.subject, req.exam_date,
        req.weak_topics, req.hours_per_day, req.language
    )
    return result


# ── 4. Research Copilot ───────────────────────────────────────
class ResearchRequest(BaseModel):
    query: str
    language: str = "en"
    citation_style: str = "apa"   # apa | ieee | mla

@app.post("/research")
async def research(req: ResearchRequest):
    """Search papers + AI analysis"""
    papers = await search_papers(req.query, limit=8)
    if not papers:
        return {"papers": [], "analysis": "No papers found for this query.", "language": req.language}

    analysis = await research_assistant(req.query, papers, req.language)

    # Add citations
    for paper in papers:
        paper["citation"] = generate_citation(paper, req.citation_style)

    return {
        "papers": papers,
        "analysis": analysis["analysis"],
        "language": req.language
    }

@app.get("/research/search")
async def search_only(query: str, limit: int = 10):
    """Just search papers, no AI analysis"""
    papers = await search_papers(query, limit)
    return {"papers": papers}


# ── 5. Assignment Feedback ────────────────────────────────────
class FeedbackRequest(BaseModel):
    content: str
    assignment_type: str = "essay"   # essay | code | lab | math
    subject: str = ""
    grade_level: str = "undergraduate"
    rubric: str = ""
    language: str = "en"

@app.post("/feedback")
async def feedback(req: FeedbackRequest):
    """Grade assignment and give feedback"""
    if not req.content.strip():
        raise HTTPException(400, "Assignment content cannot be empty")
    result = await grade_assignment(
        req.content, req.assignment_type,
        req.subject, req.grade_level,
        req.rubric, req.language
    )
    return result


# ── 6. Flashcards ─────────────────────────────────────────────
class FlashcardRequest(BaseModel):
    topic: str
    count: int = 10
    language: str = "en"

@app.post("/flashcards")
async def flashcards(req: FlashcardRequest):
    """Generate spaced repetition flashcards"""
    result = await generate_flashcards(req.topic, req.count, req.language)
    return result
