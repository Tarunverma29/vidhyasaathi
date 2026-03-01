'use client';

import { useState, useRef, useCallback } from 'react';
import { FiCamera, FiUpload, FiImage, FiX } from 'react-icons/fi';
import LanguageSelector from '@/components/LanguageSelector';
import TextToSpeech from '@/components/TextToSpeech';
import { analyzeImage } from '@/lib/gemini';

export default function SnapLearnPage() {
    const [image, setImage] = useState(null);
    const [imageData, setImageData] = useState(null);
    const [mimeType, setMimeType] = useState('image/jpeg');
    const [language, setLanguage] = useState('en');
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const processFile = useCallback((file) => {
        if (!file || !file.type.startsWith('image/')) {
            setError('Please upload an image file');
            return;
        }
        setError('');
        setMimeType(file.type);

        const reader = new FileReader();
        reader.onload = (e) => {
            setImage(e.target.result);
            const base64 = e.target.result.split(',')[1];
            setImageData(base64);
        };
        reader.readAsDataURL(file);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        processFile(file);
    }, [processFile]);

    const handleAnalyze = async () => {
        if (!imageData) return;
        setLoading(true);
        setError('');
        setResult('');

        try {
            const response = await analyzeImage(imageData, mimeType, language);
            setResult(response);
        } catch (err) {
            setError(err.message || 'Failed to analyze image. Please check your API key.');
        } finally {
            setLoading(false);
        }
    };

    const clearImage = () => {
        setImage(null);
        setImageData(null);
        setResult('');
        setError('');
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">📸 Snap & Learn</h1>
                <p className="page-subtitle">
                    Upload a photo of any textbook page, whiteboard, or handwritten notes.
                    Get instant, step-by-step explanations in your language.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: image && result ? '1fr 1fr' : '1fr', gap: '24px' }}>
                {/* Upload Section */}
                <div>
                    <div style={{ marginBottom: '16px' }}>
                        <LanguageSelector value={language} onChange={setLanguage} />
                    </div>

                    {!image ? (
                        <div
                            className={`upload-zone ${dragOver ? 'dragover' : ''}`}
                            onClick={() => fileInputRef.current?.click()}
                            onDrop={handleDrop}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            role="button"
                            tabIndex={0}
                            aria-label="Upload image"
                            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                        >
                            <div className="upload-zone-icon"><FiUpload /></div>
                            <div className="upload-zone-title">Drop your image here</div>
                            <div className="upload-zone-subtitle">or click to browse • Supports JPG, PNG, WebP</div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={(e) => processFile(e.target.files[0])}
                                style={{ display: 'none' }}
                                aria-hidden="true"
                            />
                        </div>
                    ) : (
                        <div className="glass-card" style={{ position: 'relative' }}>
                            <button
                                className="btn-icon"
                                onClick={clearImage}
                                style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 2 }}
                                aria-label="Remove image"
                            >
                                <FiX />
                            </button>
                            <div className="upload-preview">
                                <img src={image} alt="Uploaded content" />
                            </div>
                            <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleAnalyze}
                                    disabled={loading}
                                    style={{ flex: 1 }}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                                            Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <FiCamera /> Analyze & Explain
                                        </>
                                    )}
                                </button>
                                <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                                    <FiImage /> Change
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => processFile(e.target.files[0])}
                                    style={{ display: 'none' }}
                                />
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="glass-card" style={{ marginTop: '16px', borderColor: 'rgba(255, 107, 107, 0.3)', color: 'var(--accent-danger)' }}>
                            ⚠️ {error}
                        </div>
                    )}
                </div>

                {/* Results Section */}
                {result && (
                    <div className="glass-card" style={{ maxHeight: '70vh', overflow: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600 }}>📝 Explanation</h3>
                            <TextToSpeech text={result} language={language} />
                        </div>
                        <div className="result-content" style={{ whiteSpace: 'pre-wrap' }}>
                            {result}
                        </div>
                    </div>
                )}

                {loading && !result && (
                    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
                        <div className="spinner" style={{ width: '48px', height: '48px', marginBottom: '16px' }} />
                        <p style={{ color: 'var(--text-secondary)' }}>Analyzing your image with Gemini AI...</p>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: '13px', marginTop: '8px' }}>This usually takes 5-15 seconds</p>
                    </div>
                )}
            </div>
        </div>
    );
}
