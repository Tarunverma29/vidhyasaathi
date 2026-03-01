// Frontend helpers for talking to the VidyaSaathi backend API
// The backend is a FastAPI app running on port 8000 by default.

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

const LANGUAGE_MAP = {
    en: 'English',
    hi: 'Hindi',
    ta: 'Tamil',
    te: 'Telugu',
    bn: 'Bengali',
    mr: 'Marathi',
    kn: 'Kannada',
    ml: 'Malayalam',
    gu: 'Gujarati',
    or: 'Odia',
    pa: 'Punjabi',
};

export function getLanguageName(code) {
    return LANGUAGE_MAP[code] || 'English';
}

export function getSupportedLanguages() {
    return Object.entries(LANGUAGE_MAP).map(([code, name]) => ({ code, name }));
}

async function handleJsonResponse(response, defaultError) {
    if (!response.ok) {
        const msg = defaultError || 'Request failed';
        throw new Error(`${msg} (status ${response.status})`);
    }
    return response.json();
}

/**
 * 1. Snap & Learn — calls FastAPI /snap-learn
 * Accepts the same arguments as before but now sends them to the backend.
 */
export async function analyzeImage(imageBase64, mimeType, language = 'en') {
    if (!imageBase64) {
        throw new Error('No image data provided');
    }

    // Convert base64 (without data URL prefix) to Blob/File so we can send multipart/form-data
    const binary = atob(imageBase64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }

    const type = mimeType || 'image/jpeg';
    const blob = new Blob([bytes], { type });
    const file = new File([blob], 'snap-learn-image', { type });

    const formData = new FormData();
    formData.append('image', file);
    formData.append('language', language || 'en');

    const response = await fetch(`${API_BASE}/snap-learn`, {
        method: 'POST',
        body: formData,
    });

    const data = await handleJsonResponse(response, 'Failed to analyze image');
    return data.explanation || '';
}

export async function generateFlashcards(topic, count = 5, language = 'en') {
    const response = await fetch(`${API_BASE}/flashcards`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            topic,
            count,
            language,
        }),
    });

    const data = await handleJsonResponse(response, 'Failed to generate flashcards');
    const text = data.flashcards;

    if (typeof text !== 'string') {
        return [
            { front: 'Error generating flashcards', back: 'Unexpected server response' },
        ];
    }

    try {
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
    } catch (e) {
        console.error('Failed to parse flashcards from backend:', e);
    }

    return [
        { front: 'Error generating flashcards', back: 'Please try again' },
    ];
}

export async function getAssignmentFeedback(text, assignmentType = 'essay', language = 'en') {
    const response = await fetch(`${API_BASE}/feedback`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            content: text,
            assignment_type: assignmentType,
            subject: '',
            grade_level: 'undergraduate',
            rubric: '',
            language,
        }),
    });

    const data = await handleJsonResponse(response, 'Failed to get assignment feedback');
    return data.feedback || '';
}

/**
 * 2. AI Tutor — calls FastAPI /tutor
 */
export async function chatWithTutor(messages, subject = 'General', language = 'en') {
    const payloadMessages = (messages || []).map((m) => ({
        // Frontend uses roles "user" and "model"; backend expects "user"/"assistant"
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.content,
    }));

    const response = await fetch(`${API_BASE}/tutor`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            messages: payloadMessages,
            language,
            subject,
        }),
    });

    const data = await handleJsonResponse(response, 'Failed to get tutor response');
    return data.reply || '';
}
