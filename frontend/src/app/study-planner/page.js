'use client';

import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiTrash2, FiRotateCcw, FiCheck, FiX, FiBookOpen, FiTarget, FiTrendingUp } from 'react-icons/fi';
import LanguageSelector from '@/components/LanguageSelector';
import { generateFlashcards } from '@/lib/gemini';
import {
    createCard, reviewCard, getCardsForToday, calculateMastery,
    getTopicStats, calculateReadiness, loadCards, saveCards,
} from '@/lib/spacedRepetition';

export default function StudyPlannerPage() {
    const [cards, setCards] = useState([]);
    const [dueCards, setDueCards] = useState([]);
    const [currentCardIdx, setCurrentCardIdx] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [language, setLanguage] = useState('en');
    const [newTopic, setNewTopic] = useState('');
    const [cardCount, setCardCount] = useState(5);
    const [generating, setGenerating] = useState(false);
    const [examDate, setExamDate] = useState('');
    const [activeTab, setActiveTab] = useState('review');

    useEffect(() => {
        const loaded = loadCards();
        setCards(loaded);
        setDueCards(getCardsForToday(loaded));
    }, []);

    const updateCards = useCallback((newCards) => {
        setCards(newCards);
        saveCards(newCards);
        setDueCards(getCardsForToday(newCards));
    }, []);

    const handleGenerateCards = async () => {
        if (!newTopic.trim() || generating) return;
        setGenerating(true);
        try {
            const generated = await generateFlashcards(newTopic, cardCount, language);
            const newCards = generated.map((fc) => createCard(fc.front, fc.back, newTopic.trim()));
            updateCards([...cards, ...newCards]);
            setNewTopic('');
            setActiveTab('review');
        } catch (err) {
            console.error('Failed to generate:', err);
        } finally {
            setGenerating(false);
        }
    };

    const handleReview = (quality) => {
        if (dueCards.length === 0) return;
        const card = dueCards[currentCardIdx];
        const updated = reviewCard(card, quality);
        const newCards = cards.map((c) => (c.id === updated.id ? updated : c));
        updateCards(newCards);
        setFlipped(false);
        if (currentCardIdx < dueCards.length - 1) {
            setCurrentCardIdx(currentCardIdx + 1);
        } else {
            setCurrentCardIdx(0);
        }
    };

    const deleteCard = (id) => {
        updateCards(cards.filter((c) => c.id !== id));
    };

    const mastery = calculateMastery(cards);
    const readiness = calculateReadiness(cards, examDate);
    const topicStats = getTopicStats(cards);

    const circumference = 2 * Math.PI * 60;
    const masteryOffset = circumference - (mastery / 100) * circumference;
    const readinessOffset = circumference - (readiness.score / 100) * circumference;

    const currentDueCard = dueCards[currentCardIdx];

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">📅 Smart Study Planner</h1>
                <p className="page-subtitle">
                    AI-generated flashcards with spaced repetition. Master any topic efficiently.
                </p>
            </div>

            {/* Dashboard Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                {/* Mastery Ring */}
                <div className="glass-card" style={{ textAlign: 'center', padding: '24px' }}>
                    <div className="progress-ring-container" style={{ marginBottom: '12px' }}>
                        <svg className="progress-ring" width="136" height="136" viewBox="0 0 136 136">
                            <defs>
                                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#6c5ce7" />
                                    <stop offset="100%" stopColor="#fd79a8" />
                                </linearGradient>
                            </defs>
                            <circle className="progress-ring-bg" cx="68" cy="68" r="60" strokeWidth="8" />
                            <circle className="progress-ring-fill" cx="68" cy="68" r="60" strokeWidth="8"
                                strokeDasharray={circumference} strokeDashoffset={masteryOffset} />
                        </svg>
                        <span className="progress-ring-text">{mastery}%</span>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>Overall Mastery</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{cards.length} cards total</div>
                </div>

                {/* Readiness Ring */}
                <div className="glass-card" style={{ textAlign: 'center', padding: '24px' }}>
                    <div className="progress-ring-container" style={{ marginBottom: '12px' }}>
                        <svg className="progress-ring" width="136" height="136" viewBox="0 0 136 136">
                            <defs>
                                <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#00cec9" />
                                    <stop offset="100%" stopColor="#55efc4" />
                                </linearGradient>
                            </defs>
                            <circle className="progress-ring-bg" cx="68" cy="68" r="60" strokeWidth="8" />
                            <circle className="progress-ring-fill" cx="68" cy="68" r="60" strokeWidth="8"
                                strokeDasharray={circumference} strokeDashoffset={readinessOffset}
                                style={{ stroke: readiness.color }} />
                        </svg>
                        <span className="progress-ring-text">{readiness.score}%</span>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>Exam Readiness</div>
                    <div style={{ fontSize: '12px', color: readiness.color }}>{readiness.status}</div>
                </div>

                {/* Quick Stats */}
                <div className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiTarget /> Due Today
                            </span>
                            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-warning)' }}>{dueCards.length}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiBookOpen /> Topics
                            </span>
                            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-info)' }}>{Object.keys(topicStats).length}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiTrendingUp /> Total Cards
                            </span>
                            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-success)' }}>{cards.length}</span>
                        </div>
                        <div className="input-group" style={{ marginTop: '4px' }}>
                            <label htmlFor="exam-date">📅 Exam Date</label>
                            <input
                                id="exam-date"
                                type="date"
                                className="input"
                                value={examDate}
                                onChange={(e) => setExamDate(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: '24px' }}>
                <button className={`tab ${activeTab === 'review' ? 'active' : ''}`} onClick={() => setActiveTab('review')}>
                    📝 Review ({dueCards.length})
                </button>
                <button className={`tab ${activeTab === 'generate' ? 'active' : ''}`} onClick={() => setActiveTab('generate')}>
                    ✨ Generate Cards
                </button>
                <button className={`tab ${activeTab === 'topics' ? 'active' : ''}`} onClick={() => setActiveTab('topics')}>
                    📊 Topics
                </button>
                <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>
                    📋 All Cards
                </button>
            </div>

            {/* Review Tab */}
            {activeTab === 'review' && (
                <div>
                    {dueCards.length > 0 && currentDueCard ? (
                        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                            <div style={{ textAlign: 'center', marginBottom: '16px', color: 'var(--text-tertiary)', fontSize: '14px' }}>
                                Card {currentCardIdx + 1} of {dueCards.length} • Topic: {currentDueCard.topic}
                            </div>
                            <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
                                <div className="flashcard-inner">
                                    <div className="flashcard-front">
                                        <div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>QUESTION</div>
                                            {currentDueCard.front}
                                        </div>
                                    </div>
                                    <div className="flashcard-back">
                                        <div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>ANSWER</div>
                                            {currentDueCard.back}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '13px', color: 'var(--text-tertiary)' }}>
                                Click card to flip
                            </div>
                            {flipped && (
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px' }}>
                                    <button className="btn btn-sm" style={{ background: 'rgba(255, 107, 107, 0.2)', color: '#ff6b6b', border: '1px solid rgba(255, 107, 107, 0.3)' }} onClick={() => handleReview(1)}>
                                        <FiX /> Forgot
                                    </button>
                                    <button className="btn btn-sm" style={{ background: 'rgba(253, 203, 110, 0.2)', color: '#fdcb6e', border: '1px solid rgba(253, 203, 110, 0.3)' }} onClick={() => handleReview(3)}>
                                        <FiRotateCcw /> Hard
                                    </button>
                                    <button className="btn btn-sm" style={{ background: 'rgba(116, 185, 255, 0.2)', color: '#74b9ff', border: '1px solid rgba(116, 185, 255, 0.3)' }} onClick={() => handleReview(4)}>
                                        <FiCheck /> Good
                                    </button>
                                    <button className="btn btn-sm" style={{ background: 'rgba(0, 206, 201, 0.2)', color: '#00cec9', border: '1px solid rgba(0, 206, 201, 0.3)' }} onClick={() => handleReview(5)}>
                                        ⚡ Easy
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
                            <h3 style={{ marginBottom: '8px' }}>{cards.length > 0 ? 'All caught up!' : 'No cards yet'}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                {cards.length > 0
                                    ? 'No cards due for review. Come back later or generate more!'
                                    : 'Go to the "Generate Cards" tab to create your first flashcards.'}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Generate Tab */}
            {activeTab === 'generate' && (
                <div className="glass-card" style={{ maxWidth: '600px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>✨ Generate AI Flashcards</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <LanguageSelector value={language} onChange={setLanguage} />
                        <div className="input-group">
                            <label htmlFor="gen-topic">Topic</label>
                            <input
                                id="gen-topic"
                                className="input"
                                value={newTopic}
                                onChange={(e) => setNewTopic(e.target.value)}
                                placeholder="e.g., Newton's Laws of Motion, SQL Joins, Organic Chemistry..."
                                onKeyDown={(e) => e.key === 'Enter' && handleGenerateCards()}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="card-count">Number of Cards</label>
                            <select
                                id="card-count"
                                className="select"
                                value={cardCount}
                                onChange={(e) => setCardCount(parseInt(e.target.value))}
                            >
                                <option value={3}>3 cards</option>
                                <option value={5}>5 cards</option>
                                <option value={10}>10 cards</option>
                            </select>
                        </div>
                        <button className="btn btn-primary" onClick={handleGenerateCards} disabled={!newTopic.trim() || generating}>
                            {generating ? (
                                <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Generating...</>
                            ) : (
                                <><FiPlus /> Generate Flashcards</>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Topics Tab */}
            {activeTab === 'topics' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                    {Object.entries(topicStats).length > 0 ? (
                        Object.entries(topicStats).map(([topic, stats]) => (
                            <div key={topic} className="glass-card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{topic}</h3>
                                    <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>{stats.total} cards</span>
                                </div>
                                <div className="rubric-bar">
                                    <div className="rubric-bar-header">
                                        <span className="rubric-bar-label">Mastered</span>
                                        <span className="rubric-bar-value">{stats.mastered}/{stats.total}</span>
                                    </div>
                                    <div className="rubric-bar-track">
                                        <div className="rubric-bar-fill" style={{ width: `${(stats.mastered / stats.total) * 100}%` }} />
                                    </div>
                                </div>
                                {stats.due > 0 && (
                                    <div style={{ fontSize: '13px', color: 'var(--accent-warning)' }}>⚡ {stats.due} cards due for review</div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
                            <p style={{ color: 'var(--text-secondary)' }}>No topics yet. Generate some flashcards to get started!</p>
                        </div>
                    )}
                </div>
            )}

            {/* All Cards Tab */}
            {activeTab === 'all' && (
                <div style={{ display: 'grid', gap: '8px' }}>
                    {cards.length > 0 ? (
                        cards.map((card) => (
                            <div key={card.id} className="glass-card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>{card.front}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                        {card.topic} • Reps: {card.repetitions} • EF: {card.easeFactor}
                                    </div>
                                </div>
                                <button className="btn-icon" onClick={() => deleteCard(card.id)} title="Delete card" style={{ flexShrink: 0 }}>
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
                            <p style={{ color: 'var(--text-secondary)' }}>No cards yet. Generate some flashcards to get started!</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
