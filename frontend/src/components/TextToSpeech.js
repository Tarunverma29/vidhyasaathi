'use client';

import { useState, useCallback } from 'react';
import { FiVolume2, FiVolumeX } from 'react-icons/fi';

export default function TextToSpeech({ text, language = 'en', className = '' }) {
    const [isSpeaking, setIsSpeaking] = useState(false);

    const langMap = {
        en: 'en-IN',
        hi: 'hi-IN',
        ta: 'ta-IN',
        te: 'te-IN',
        bn: 'bn-IN',
        mr: 'mr-IN',
        kn: 'kn-IN',
        ml: 'ml-IN',
        gu: 'gu-IN',
        or: 'or-IN',
        pa: 'pa-IN',
    };

    const toggleSpeech = useCallback(() => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        // Clean markdown and formatting
        const cleanText = text
            .replace(/[#*_`~]/g, '')
            .replace(/\[.*?\]\(.*?\)/g, '')
            .replace(/\n{2,}/g, '. ')
            .replace(/\n/g, ' ')
            .slice(0, 5000);

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = langMap[language] || 'en-IN';
        utterance.rate = 0.9;
        utterance.pitch = 1;

        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
    }, [text, language, isSpeaking]);

    if (typeof window !== 'undefined' && !window.speechSynthesis) return null;

    return (
        <button
            className={`btn-icon ${isSpeaking ? 'active' : ''} ${className}`}
            onClick={toggleSpeech}
            title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
            aria-label={isSpeaking ? 'Stop reading' : 'Read aloud'}
        >
            {isSpeaking ? <FiVolumeX /> : <FiVolume2 />}
        </button>
    );
}
