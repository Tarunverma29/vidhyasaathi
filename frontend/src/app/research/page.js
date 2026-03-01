'use client';

import { useState } from 'react';
import { FiSearch, FiCopy, FiBookmark, FiExternalLink, FiCheck } from 'react-icons/fi';
import { searchPapers, formatCitation, saveNote, loadNotes, deleteNote } from '@/lib/semanticScholar';

const citationStyles = ['apa', 'ieee', 'mla'];

export default function ResearchPage() {
    const [query, setQuery] = useState('');
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [citations, setCitations] = useState({});
    const [copiedId, setCopiedId] = useState(null);
    const [savedNotes, setSavedNotes] = useState([]);
    const [activeTab, setActiveTab] = useState('search');
    const [citationStyle, setCitationStyle] = useState('apa');
    const [searchDone, setSearchDone] = useState(false);

    const handleSearch = async () => {
        if (!query.trim() || loading) return;
        setLoading(true);
        setSearchDone(false);
        try {
            const results = await searchPapers(query);
            setPapers(results);
            setSearchDone(true);
        } catch (err) {
            console.error('Search failed:', err);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = async (text, id) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch {
            // fallback
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        }
    };

    const handleSavePaper = (paper) => {
        const citation = formatCitation(paper, citationStyle);
        const notes = saveNote({
            title: paper.title,
            citation,
            style: citationStyle,
            authors: paper.authors.join(', '),
            year: paper.year,
        });
        setSavedNotes(notes);
    };

    const handleLoadNotes = () => {
        setSavedNotes(loadNotes());
        setActiveTab('saved');
    };

    const handleDeleteNote = (id) => {
        const notes = deleteNote(id);
        setSavedNotes(notes);
    };

    const allCitations = papers
        .map((p) => formatCitation(p, citationStyle))
        .join('\n\n');

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">🔍 Research Copilot</h1>
                <p className="page-subtitle">
                    Find academic papers, auto-generate citations, and organize your research.
                </p>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: '24px' }}>
                <button className={`tab ${activeTab === 'search' ? 'active' : ''}`} onClick={() => setActiveTab('search')}>
                    🔍 Search Papers
                </button>
                <button className={`tab ${activeTab === 'saved' ? 'active' : ''}`} onClick={handleLoadNotes}>
                    📑 Saved ({savedNotes.length})
                </button>
            </div>

            {activeTab === 'search' && (
                <>
                    {/* Search Bar */}
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                        <div className="input-group" style={{ flex: 1, minWidth: '250px' }}>
                            <label htmlFor="research-search">Search Topic</label>
                            <input
                                id="research-search"
                                className="input"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="e.g., machine learning in healthcare, quantum computing..."
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="citation-style">Citation Style</label>
                            <select
                                id="citation-style"
                                className="select"
                                value={citationStyle}
                                onChange={(e) => setCitationStyle(e.target.value)}
                                style={{ minWidth: '120px' }}
                            >
                                {citationStyles.map((s) => (
                                    <option key={s} value={s}>{s.toUpperCase()}</option>
                                ))}
                            </select>
                        </div>
                        <button className="btn btn-primary" onClick={handleSearch} disabled={!query.trim() || loading}>
                            {loading ? (
                                <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Searching...</>
                            ) : (
                                <><FiSearch /> Search</>
                            )}
                        </button>
                    </div>

                    {/* Results */}
                    {papers.length > 0 && (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                    Found {papers.length} papers
                                </span>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => copyToClipboard(allCitations, 'all')}
                                >
                                    {copiedId === 'all' ? <><FiCheck /> Copied!</> : <><FiCopy /> Copy All Citations</>}
                                </button>
                            </div>

                            <div style={{ display: 'grid', gap: '16px' }}>
                                {papers.map((paper) => (
                                    <div key={paper.id} className="paper-card">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                                            <div style={{ flex: 1 }}>
                                                <h3 className="paper-title">{paper.title}</h3>
                                                <div className="paper-meta">
                                                    {paper.authors.slice(0, 3).join(', ')}
                                                    {paper.authors.length > 3 ? ' et al.' : ''}
                                                    {' • '}{paper.year || 'N/A'}
                                                    {' • '}{paper.citationCount} citations
                                                </div>
                                                <p className="paper-abstract">{paper.abstract}</p>
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                                                <button
                                                    className="btn-icon"
                                                    onClick={() => handleSavePaper(paper)}
                                                    title="Save paper"
                                                >
                                                    <FiBookmark />
                                                </button>
                                                {paper.url && (
                                                    <a
                                                        className="btn-icon"
                                                        href={paper.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="View paper"
                                                    >
                                                        <FiExternalLink />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                        {/* Citation */}
                                        <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                                                    {citationStyle.toUpperCase()} Citation
                                                </span>
                                                <button
                                                    className="btn btn-ghost btn-sm"
                                                    onClick={() => copyToClipboard(formatCitation(paper, citationStyle), paper.id)}
                                                    style={{ padding: '4px 8px' }}
                                                >
                                                    {copiedId === paper.id ? <><FiCheck /> Copied</> : <><FiCopy /> Copy</>}
                                                </button>
                                            </div>
                                            {formatCitation(paper, citationStyle)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {searchDone && papers.length === 0 && (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                            <h3 style={{ marginBottom: '8px' }}>No papers found</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Try different keywords or a broader search term.</p>
                        </div>
                    )}

                    {!searchDone && papers.length === 0 && !loading && (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
                            <h3 style={{ marginBottom: '8px' }}>Search Academic Papers</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Powered by Semantic Scholar. Search for any topic and get auto-generated citations.
                            </p>
                        </div>
                    )}
                </>
            )}

            {/* Saved Tab */}
            {activeTab === 'saved' && (
                <div style={{ display: 'grid', gap: '12px' }}>
                    {savedNotes.length > 0 ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => {
                                        const allSavedCitations = savedNotes.map((n) => n.citation).join('\n\n');
                                        copyToClipboard(allSavedCitations, 'saved-all');
                                    }}
                                >
                                    {copiedId === 'saved-all' ? <><FiCheck /> Copied!</> : <><FiCopy /> Export All</>}
                                </button>
                            </div>
                            {savedNotes.map((note) => (
                                <div key={note.id} className="glass-card" style={{ padding: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ fontWeight: 600, marginBottom: '4px' }}>{note.title}</div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>{note.authors} • {note.year}</div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px' }}>{note.citation}</div>
                                        </div>
                                        <button className="btn-icon" onClick={() => handleDeleteNote(note.id)} title="Delete">
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </>
                    ) : (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📑</div>
                            <h3 style={{ marginBottom: '8px' }}>No saved papers</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Save papers from search results to build your reference list.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
