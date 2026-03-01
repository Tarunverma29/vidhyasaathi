'use client';

import { getSupportedLanguages } from '@/lib/gemini';

export default function LanguageSelector({ value, onChange, className = '' }) {
    const languages = getSupportedLanguages();

    return (
        <div className={`input-group ${className}`}>
            <label htmlFor="language-select">🌐 Language</label>
            <select
                id="language-select"
                className="select"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-label="Select language for response"
            >
                {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                        {lang.name}
                    </option>
                ))}
            </select>
        </div>
    );
}
