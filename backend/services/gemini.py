"""
Gemini AI service — handles all LLM calls
"""
import os
import base64
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

TEXT_MODEL  = genai.GenerativeModel("gemini-1.5-flash")
VISION_MODEL = genai.GenerativeModel("gemini-1.5-flash")

LANGUAGE_PROMPTS = {
    "en":  "Respond in English.",
    "hi":  "हिंदी में उत्तर दें।",
    "ta":  "தமிழில் பதில் அளிக்கவும்.",
    "te":  "తెలుగులో సమాధానం ఇవ్వండి.",
    "bn":  "বাংলায় উত্তর দিন।",
    "mr":  "मराठीत उत्तर द्या.",
    "gu":  "ગુજરાતીમાં જવાબ આપો.",
    "kn":  "ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ.",
    "ml":  "മലയാളത്തിൽ മറുപടി നൽകുക.",
    "pa":  "ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ.",
}

def get_lang_instruction(lang: str) -> str:
    return LANGUAGE_PROMPTS.get(lang, LANGUAGE_PROMPTS["en"])


async def explain_image(image_bytes: bytes, mime_type: str, language: str = "en", question: str = "") -> dict:
    """Snap & Learn — extract and explain content from an image"""
    lang_instr = get_lang_instruction(language)
    prompt = f"""You are VidyaSaathi, an expert AI tutor for Indian students.
{lang_instr}

Analyze this image (textbook page, whiteboard, notes, or diagram).

Tasks:
1. Extract all text and content visible in the image
2. Identify the subject and topic
3. Provide a clear, step-by-step explanation suitable for a student
4. If there are equations or formulas, solve/explain them
5. Highlight key concepts
{f'Also answer this specific question: {question}' if question else ''}

Format your response as:
**Subject & Topic:** ...
**What I See:** ...
**Explanation:** ...
**Key Concepts:** ...
**Example/Tip:** ...
"""
    image_part = {"mime_type": mime_type, "data": base64.b64encode(image_bytes).decode()}
    response = VISION_MODEL.generate_content([prompt, image_part])
    return {"explanation": response.text, "language": language}


async def tutor_chat(messages: list, language: str = "en", subject: str = "") -> dict:
    """AI Tutor — conversational tutoring"""
    lang_instr = get_lang_instruction(language)
    system = f"""You are VidyaSaathi, a friendly and expert AI tutor for Indian students from Class 6 to university level.
{lang_instr}
{f'Subject focus: {subject}' if subject else ''}

Guidelines:
- Break down complex concepts step by step
- Use simple analogies and real-world Indian examples
- Encourage the student with positive reinforcement
- If they're wrong, gently correct and explain why
- Ask follow-up questions to check understanding
- Never give just answers — teach the concept
"""
    chat = TEXT_MODEL.start_chat(history=[])
    # Build history
    history_text = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in messages[:-1]])
    last_message = messages[-1]["content"] if messages else ""
    full_prompt = f"{system}\n\nConversation so far:\n{history_text}\n\nStudent: {last_message}\n\nTutor:"
    response = TEXT_MODEL.generate_content(full_prompt)
    return {"reply": response.text, "language": language}


async def generate_study_plan(subject: str, exam_date: str, weak_topics: list, hours_per_day: int, language: str = "en") -> dict:
    """Smart Study Planner — AI-generated study schedule"""
    lang_instr = get_lang_instruction(language)
    prompt = f"""You are VidyaSaathi study planner.
{lang_instr}

Create a detailed study plan for:
- Subject: {subject}
- Exam date: {exam_date}
- Weak topics: {', '.join(weak_topics) if weak_topics else 'Not specified'}
- Available study hours per day: {hours_per_day}

Generate:
1. Week-by-week breakdown
2. Daily schedule with time slots
3. Spaced repetition schedule for weak topics
4. Revision strategy for last 3 days before exam
5. 5 flashcard questions for the weakest topic

Format as structured JSON with keys: weekly_plan, daily_schedule, flashcards, revision_tips
"""
    response = TEXT_MODEL.generate_content(prompt)
    return {"plan": response.text, "language": language}


async def research_assistant(query: str, papers: list, language: str = "en") -> dict:
    """Research Copilot — summarize and explain papers"""
    lang_instr = get_lang_instruction(language)
    papers_text = "\n\n".join([
        f"Title: {p.get('title','')}\nAbstract: {p.get('abstract','No abstract available')}\nYear: {p.get('year','')}\nAuthors: {', '.join(p.get('authors',[]))}"
        for p in papers[:5]
    ])
    prompt = f"""You are VidyaSaathi Research Copilot.
{lang_instr}

User query: {query}

Research papers found:
{papers_text}

Tasks:
1. Summarize each paper in 2-3 sentences
2. Explain how they relate to the query
3. Identify key findings across papers
4. Suggest follow-up research directions
5. Generate APA citations for each paper

Keep explanations accessible to undergraduate students.
"""
    response = TEXT_MODEL.generate_content(prompt)
    return {"analysis": response.text, "language": language}


async def grade_assignment(content: str, assignment_type: str, subject: str, grade_level: str, rubric: str = "", language: str = "en") -> dict:
    """Assignment Feedback — rubric-aware grading"""
    lang_instr = get_lang_instruction(language)
    prompt = f"""You are VidyaSaathi Assignment Evaluator.
{lang_instr}

Assignment Details:
- Type: {assignment_type} (essay/code/lab report/math)
- Subject: {subject}
- Grade Level: {grade_level}
{f'- Custom Rubric: {rubric}' if rubric else ''}

Student submission:
{content}

Provide:
1. Overall Score (out of 100) with breakdown
2. Strengths (what they did well)
3. Areas for Improvement (specific, actionable)
4. Corrected version or model answer hints
5. Encouragement message

Be constructive, specific, and encouraging.
"""
    response = TEXT_MODEL.generate_content(prompt)
    return {"feedback": response.text, "language": language}


async def generate_flashcards(topic: str, count: int = 10, language: str = "en") -> dict:
    """Generate spaced repetition flashcards"""
    lang_instr = get_lang_instruction(language)
    prompt = f"""You are VidyaSaathi flashcard generator.
{lang_instr}

Generate {count} flashcards for topic: {topic}

Return ONLY a JSON array like:
[
  {{"front": "Question here", "back": "Answer here", "difficulty": "easy|medium|hard"}},
  ...
]

Make questions progressively harder. Include definitions, applications, and problem-solving cards.
"""
    response = TEXT_MODEL.generate_content(prompt)
    return {"flashcards": response.text, "topic": topic, "language": language}
