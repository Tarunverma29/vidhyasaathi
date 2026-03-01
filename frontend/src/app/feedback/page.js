'use client';

import { useState } from 'react';
import { FiSend, FiFileText } from 'react-icons/fi';
import LanguageSelector from '@/components/LanguageSelector';
import TextToSpeech from '@/components/TextToSpeech';
import { getAssignmentFeedback } from '@/lib/gemini';

const assignmentTypes = [
    { value: 'essay', label: '📝 Essay / Report', icon: '📝' },
    { value: 'code', label: '💻 Code', icon: '💻' },
    { value: 'lab_report', label: '🔬 Lab Report', icon: '🔬' },
    { value: 'presentation', label: '📊 Presentation Notes', icon: '📊' },
];

export default function FeedbackPage() {
    const [text, setText] = useState('');
    const [assignmentType, setAssignmentType] = useState('essay');
    const [language, setLanguage] = useState('en');
    const [feedback, setFeedback] = useState('');
    const [scores, setScores] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!text.trim() || loading) return;
        setLoading(true);
        setError('');
        setFeedback('');
        setScores(null);

        try {
            const response = await getAssignmentFeedback(text, assignmentType, language);

            // Try to extract scores JSON
            const scoreMatch = response.match(/SCORES_JSON:\s*({[\s\S]*?})/);
            if (scoreMatch) {
                try {
                    const parsedScores = JSON.parse(scoreMatch[1]);
                    setScores(parsedScores);
                } catch {
                    // Scores parsing failed, that's ok
                }
            }

            // Remove the JSON part from display
            const cleanFeedback = response.replace(/SCORES_JSON:\s*{[\s\S]*?}/, '').trim();
            setFeedback(cleanFeedback);
        } catch (err) {
            setError(err.message || 'Failed to get feedback. Please check your API key.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">📝 Assignment Feedback</h1>
                <p className="page-subtitle">
                    Get rubric-aware, constructive feedback on your essays, code, lab reports, and presentations.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: feedback ? '1fr 1fr' : '1fr', gap: '24px' }}>
                {/* Input Section */}
                <div>
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <LanguageSelector value={language} onChange={setLanguage} />
                        <div className="input-group">
                            <label htmlFor="assignment-type"><FiFileText style={{ display: 'inline', verticalAlign: 'middle' }} /> Type</label>
                            <select
                                id="assignment-type"
                                className="select"
                                value={assignmentType}
                                onChange={(e) => setAssignmentType(e.target.value)}
                            >
                                {assignmentTypes.map((t) => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Assignment type pills */}
                    <div className="topic-pills" style={{ marginBottom: '16px' }}>
                        {assignmentTypes.map((t) => (
                            <button
                                key={t.value}
                                className={`topic-pill ${assignmentType === t.value ? 'active' : ''}`}
                                onClick={() => setAssignmentType(t.value)}
                            >
                                {t.icon} {t.label.split(' ').slice(1).join(' ')}
                            </button>
                        ))}
                    </div>

                    <div className="glass-card">
                        <textarea
                            className="input textarea"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={
                                assignmentType === 'code'
                                    ? 'Paste your code here...\n\nExample:\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)'
                                    : 'Paste your assignment content here...\n\nThe AI will analyze it against standard academic rubrics and provide detailed, constructive feedback.'
                            }
                            style={{ minHeight: '300px', fontFamily: assignmentType === 'code' ? 'monospace' : 'inherit' }}
                            aria-label="Assignment content"
                        />
                        <div style={{ marginTop: '16px', display: 'flex', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
                                {text.length} characters • {text.split(/\s+/).filter(Boolean).length} words
                            </span>
                            <button
                                className="btn btn-primary"
                                onClick={handleSubmit}
                                disabled={!text.trim() || loading}
                            >
                                {loading ? (
                                    <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Analyzing...</>
                                ) : (
                                    <><FiSend /> Get Feedback</>
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="glass-card" style={{ marginTop: '16px', borderColor: 'rgba(255, 107, 107, 0.3)', color: 'var(--accent-danger)' }}>
                            ⚠️ {error}
                        </div>
                    )}
                </div>

                {/* Results Section */}
                {(feedback || loading) && (
                    <div>
                        {/* Rubric Scores */}
                        {scores && scores.criteria && (
                            <div className="glass-card" style={{ marginBottom: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <h3 style={{ fontSize: '18px', fontWeight: 600 }}>📊 Rubric Scores</h3>
                                    <div style={{
                                        padding: '6px 16px',
                                        borderRadius: 'var(--radius-full)',
                                        background: scores.total >= 70 ? 'rgba(0, 206, 201, 0.15)' : scores.total >= 50 ? 'rgba(253, 203, 110, 0.15)' : 'rgba(255, 107, 107, 0.15)',
                                        color: scores.total >= 70 ? 'var(--accent-success)' : scores.total >= 50 ? 'var(--accent-warning)' : 'var(--accent-danger)',
                                        fontWeight: 700,
                                        fontSize: '16px',
                                    }}>
                                        {scores.total}/100
                                    </div>
                                </div>
                                {scores.criteria.map((criterion, idx) => (
                                    <div key={idx} className="rubric-bar">
                                        <div className="rubric-bar-header">
                                            <span className="rubric-bar-label">{criterion.name}</span>
                                            <span className="rubric-bar-value">{criterion.score}/{criterion.max}</span>
                                        </div>
                                        <div className="rubric-bar-track">
                                            <div
                                                className="rubric-bar-fill"
                                                style={{ width: `${(criterion.score / criterion.max) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Detailed Feedback */}
                        {feedback && (
                            <div className="glass-card" style={{ maxHeight: '60vh', overflow: 'auto' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <h3 style={{ fontSize: '18px', fontWeight: 600 }}>💡 Detailed Feedback</h3>
                                    <TextToSpeech text={feedback} language={language} />
                                </div>
                                <div className="result-content" style={{ whiteSpace: 'pre-wrap' }}>
                                    {feedback}
                                </div>
                            </div>
                        )}

                        {loading && !feedback && (
                            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
                                <div className="spinner" style={{ width: '48px', height: '48px', marginBottom: '16px' }} />
                                <p style={{ color: 'var(--text-secondary)' }}>Analyzing your {assignmentType} with Gemini AI...</p>
                                <p style={{ color: 'var(--text-tertiary)', fontSize: '13px', marginTop: '8px' }}>Evaluating against academic rubrics</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
