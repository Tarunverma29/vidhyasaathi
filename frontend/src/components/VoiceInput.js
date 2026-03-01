'use client';

import { useState, useEffect, useCallback } from 'react';
import { FiMic, FiMicOff } from 'react-icons/fi';

export default function VoiceInput({ onResult, language = 'en', className = '' }) {
    const [isListening, setIsListening] = useState(false);
    const [supported, setSupported] = useState(false);

    useEffect(() => {
        setSupported(
            typeof window !== 'undefined' &&
            ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
        );
    }, []);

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

    const toggleListening = useCallback(() => {
        if (!supported) return;

        if (isListening) {
            setIsListening(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = langMap[language] || 'en-IN';
        recognition.interimResults = false;
        recognition.continuous = false;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (onResult) onResult(transcript);
            setIsListening(false);
        };

        recognition.onerror = () => {
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
        setIsListening(true);
    }, [supported, isListening, language, onResult]);

    if (!supported) return null;

    return (
        <button
            className={`btn-icon ${isListening ? 'active' : ''} ${className}`}
            onClick={toggleListening}
            title={isListening ? 'Stop listening' : 'Voice input'}
            aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            style={isListening ? { animation: 'pulse-dot 1s infinite' } : {}}
        >
            {isListening ? <FiMicOff /> : <FiMic />}
        </button>
    );
}
