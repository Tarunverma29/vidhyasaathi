const SEMANTIC_SCHOLAR_API = 'https://api.semanticscholar.org/graph/v1';

/**
 * Search for academic papers
 */
export async function searchPapers(query, limit = 10) {
    try {
        const params = new URLSearchParams({
            query,
            limit: limit.toString(),
            fields: 'title,authors,year,abstract,citationCount,url,externalIds',
        });

        const response = await fetch(`${SEMANTIC_SCHOLAR_API}/paper/search?${params}`);

        if (!response.ok) {
            throw new Error(`Semantic Scholar API error: ${response.status}`);
        }

        const data = await response.json();
        return (data.data || []).map((paper) => ({
            id: paper.paperId,
            title: paper.title,
            authors: (paper.authors || []).map((a) => a.name),
            year: paper.year,
            abstract: paper.abstract || 'No abstract available',
            citationCount: paper.citationCount || 0,
            url: paper.url,
            doi: paper.externalIds?.DOI || null,
        }));
    } catch (error) {
        console.error('Paper search failed:', error);
        return [];
    }
}

/**
 * Format citation in various styles
 */
export function formatCitation(paper, style = 'apa') {
    const authors = paper.authors || [];
    const year = paper.year || 'n.d.';
    const title = paper.title || 'Untitled';

    switch (style) {
        case 'apa': {
            const authorStr = authors.length > 0
                ? authors.length <= 2
                    ? authors.join(' & ')
                    : `${authors[0]} et al.`
                : 'Unknown Author';
            return `${authorStr} (${year}). ${title}.${paper.doi ? ` https://doi.org/${paper.doi}` : ''}`;
        }
        case 'ieee': {
            const authorStr = authors.length > 0
                ? authors.length <= 3
                    ? authors.join(', ')
                    : `${authors[0]} et al.`
                : 'Unknown Author';
            return `${authorStr}, "${title}," ${year}.${paper.doi ? ` DOI: ${paper.doi}` : ''}`;
        }
        case 'mla': {
            const authorStr = authors.length > 0 ? authors[0] : 'Unknown Author';
            const additionalAuthors = authors.length > 1 ? `, et al.` : '.';
            return `${authorStr}${additionalAuthors} "${title}." ${year}.${paper.doi ? ` doi:${paper.doi}` : ''}`;
        }
        default:
            return `${authors.join(', ')} (${year}). ${title}.`;
    }
}

/**
 * Save to research notes (localStorage)
 */
const NOTES_KEY = 'vidyasaathi_research_notes';

export function loadNotes() {
    if (typeof window === 'undefined') return [];
    try {
        const data = localStorage.getItem(NOTES_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

export function saveNote(note) {
    const notes = loadNotes();
    notes.unshift({
        id: Date.now().toString(36),
        ...note,
        created: new Date().toISOString(),
    });
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return notes;
}

export function deleteNote(id) {
    const notes = loadNotes().filter((n) => n.id !== id);
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return notes;
}
