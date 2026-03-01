'use client';

import { useState, useRef, useEffect } from 'react';
import { FiSend, FiTrash2, FiBookOpen } from 'react-icons/fi';
import LanguageSelector from '@/components/LanguageSelector';
import VoiceInput from '@/components/VoiceInput';
import TextToSpeech from '@/components/TextToSpeech';
import { chatWithTutor } from '@/lib/gemini';

const subjects = [
    'General', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'Computer Science', 'Economics', 'History', 'English Literature',
    'Engineering', 'Data Science', 'Psychology',
];

export default function TutorPage() {
    const [messages, setMessages] = useState([
        {
            role: 'ai',
            content: 'Namaste! 🙏 I\'m VidyaSaathi, your personal AI tutor.\n\nI can help you with any subject — just ask me a question! You can also:\n\n• 🗣️ Use voice input (click the mic button)\n• 🌐 Choose your preferred language\n• 📚 Select a subject for focused help\n\nWhat would you like to learn today?',
        },
    ]);
    const [input, setInput] = useState('');
    const [language, setLanguage] = useState('en');
    const [subject, setSubject] = useState('General');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text) => {
        const messageText = text || input.trim();
        if (!messageText || loading) return;

        const userMessage = { role: 'user', content: messageText };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        setLoading(true);

        try {
            const geminiMessages = newMessages
                .filter((m) => m.role !== 'ai' || newMessages.indexOf(m) > 0)
                .map((m) => ({
                    role: m.role === 'ai' ? 'model' : 'user',
                    content: m.content,
                }));

            const response = await chatWithTutor(geminiMessages, subject, language);
            setMessages([...newMessages, { role: 'ai', content: response }]);
        } catch (err) {
            setMessages([
                ...newMessages,
                { role: 'ai', content: `❌ Error: ${err.message || 'Failed to get response. Please check your API key.'}` },
            ]);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([
            {
                role: 'ai',
                content: 'Chat cleared! 🧹 What would you like to learn next?',
            },
        ]);
    };

    return (
        <div className="page-container">
            <div className="page-header" style={{ marginBottom: '16px' }}>
                <h1 className="page-title">💬 AI Tutor</h1>
                <p className="page-subtitle">
                    Your patient, multilingual AI tutor. Ask anything — no question is too simple!
                </p>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <LanguageSelector value={language} onChange={setLanguage} />
                <div className="input-group">
                    <label htmlFor="subject-select"><FiBookOpen style={{ display: 'inline', verticalAlign: 'middle' }} /> Subject</label>
                    <select
                        id="subject-select"
                        className="select"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    >
                        {subjects.map((s) => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={clearChat} title="Clear chat">
                    <FiTrash2 /> Clear
                </button>
            </div>

            {/* Chat Area */}
            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="chat-container">
                    {/* Messages */}
                    <div className="chat-messages" style={{ padding: '24px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`chat-message ${msg.role === 'user' ? 'user' : 'ai'}`}>
                                <div className={`chat-avatar ${msg.role === 'user' ? 'user' : 'ai'}`}>
                                    {msg.role === 'user' ? '👤' : '📚'}
                                </div>
                                <div className="chat-bubble">
                                    <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                                    {msg.role === 'ai' && idx > 0 && (
                                        <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                                            <TextToSpeech text={msg.content} language={language} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="chat-message ai">
                                <div className="chat-avatar ai">📚</div>
                                <div className="chat-bubble">
                                    <div className="loading-dots">
                                        <span /><span /><span />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="chat-input-area" style={{ padding: '16px 24px' }}>
                        <div className="chat-input-wrapper">
                            <VoiceInput onResult={(text) => sendMessage(text)} language={language} />
                            <textarea
                                ref={inputRef}
                                className="chat-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask a question... (Shift+Enter for new line)"
                                rows={1}
                                disabled={loading}
                                aria-label="Type your question"
                            />
                            <button
                                className="chat-send-btn"
                                onClick={() => sendMessage()}
                                disabled={!input.trim() || loading}
                                aria-label="Send message"
                            >
                                <FiSend />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
