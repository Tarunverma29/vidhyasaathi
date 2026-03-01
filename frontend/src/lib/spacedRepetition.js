// SM-2 Spaced Repetition Algorithm
// Based on SuperMemo-2 algorithm by Piotr Wozniak

export function createCard(front, back, topic = 'General') {
    return {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        front,
        back,
        topic,
        repetitions: 0,
        easeFactor: 2.5,
        interval: 0,
        nextReview: new Date().toISOString(),
        lastReview: null,
        created: new Date().toISOString(),
    };
}

/**
 * Calculate next review based on SM-2 algorithm
 * @param {Object} card - The flashcard object
 * @param {number} quality - Rating 0-5 (0=complete blackout, 5=perfect response)
 * @returns {Object} Updated card
 */
export function reviewCard(card, quality) {
    let { repetitions, easeFactor, interval } = card;

    if (quality >= 3) {
        // Correct response
        if (repetitions === 0) {
            interval = 1;
        } else if (repetitions === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * easeFactor);
        }
        repetitions += 1;
    } else {
        // Incorrect response — reset
        repetitions = 0;
        interval = 1;
    }

    // Update ease factor
    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    return {
        ...card,
        repetitions,
        easeFactor: Math.round(easeFactor * 100) / 100,
        interval,
        nextReview: nextReview.toISOString(),
        lastReview: new Date().toISOString(),
    };
}

/**
 * Get cards due for review today
 */
export function getCardsForToday(cards) {
    const now = new Date();
    return cards.filter((card) => new Date(card.nextReview) <= now);
}

/**
 * Calculate mastery percentage for a set of cards
 */
export function calculateMastery(cards) {
    if (cards.length === 0) return 0;
    const avgEase = cards.reduce((sum, c) => sum + c.easeFactor, 0) / cards.length;
    const avgReps = cards.reduce((sum, c) => sum + c.repetitions, 0) / cards.length;
    const mastery = Math.min(100, Math.round(((avgEase - 1.3) / 1.2) * 40 + Math.min(avgReps / 5, 1) * 60));
    return Math.max(0, mastery);
}

/**
 * Get topic-wise statistics
 */
export function getTopicStats(cards) {
    const topics = {};
    cards.forEach((card) => {
        if (!topics[card.topic]) {
            topics[card.topic] = { total: 0, mastered: 0, due: 0, cards: [] };
        }
        topics[card.topic].total += 1;
        topics[card.topic].cards.push(card);
        if (card.repetitions >= 3 && card.easeFactor > 2.0) {
            topics[card.topic].mastered += 1;
        }
        if (new Date(card.nextReview) <= new Date()) {
            topics[card.topic].due += 1;
        }
    });
    return topics;
}

/**
 * Calculate exam readiness score
 */
export function calculateReadiness(cards, examDate) {
    if (cards.length === 0) return { score: 0, status: 'No cards yet', color: 'var(--accent-danger)' };

    const mastery = calculateMastery(cards);
    const dueCards = getCardsForToday(cards);
    const dueRatio = 1 - dueCards.length / cards.length;

    let timeScore = 1;
    if (examDate) {
        const daysLeft = Math.max(0, (new Date(examDate) - new Date()) / (1000 * 60 * 60 * 24));
        timeScore = daysLeft > 14 ? 1 : daysLeft > 7 ? 0.8 : daysLeft > 3 ? 0.5 : 0.3;
    }

    const score = Math.round(mastery * 0.5 + dueRatio * 100 * 0.3 + timeScore * 100 * 0.2);

    let status, color;
    if (score >= 80) {
        status = 'Excellent! Keep it up!';
        color = 'var(--accent-success)';
    } else if (score >= 60) {
        status = 'Good progress, review weak areas';
        color = 'var(--accent-info)';
    } else if (score >= 40) {
        status = 'Needs more practice';
        color = 'var(--accent-warning)';
    } else {
        status = 'Focus on studying!';
        color = 'var(--accent-danger)';
    }

    return { score: Math.min(100, score), status, color };
}

// LocalStorage helpers
const STORAGE_KEY = 'vidyasaathi_cards';

export function loadCards() {
    if (typeof window === 'undefined') return [];
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

export function saveCards(cards) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}
