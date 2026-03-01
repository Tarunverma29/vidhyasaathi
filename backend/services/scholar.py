"""
Semantic Scholar API — free, no key required
"""
import httpx

BASE = "https://api.semanticscholar.org/graph/v1"
FIELDS = "title,abstract,year,authors,citationCount,url,venue,openAccessPdf"


async def search_papers(query: str, limit: int = 10) -> list:
    """Search for research papers"""
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(
            f"{BASE}/paper/search",
            params={"query": query, "limit": limit, "fields": FIELDS}
        )
        if resp.status_code != 200:
            return []
        data = resp.json()
        papers = []
        for p in data.get("data", []):
            papers.append({
                "id": p.get("paperId", ""),
                "title": p.get("title", ""),
                "abstract": p.get("abstract", "No abstract available"),
                "year": p.get("year", ""),
                "authors": [a["name"] for a in p.get("authors", [])],
                "citations": p.get("citationCount", 0),
                "url": p.get("url", ""),
                "venue": p.get("venue", ""),
                "pdf": p.get("openAccessPdf", {}).get("url", "") if p.get("openAccessPdf") else ""
            })
        return papers


def generate_citation(paper: dict, style: str = "apa") -> str:
    """Generate citation in APA, IEEE, or MLA format"""
    authors = paper.get("authors", [])
    title = paper.get("title", "")
    year = paper.get("year", "n.d.")
    venue = paper.get("venue", "")
    url = paper.get("url", "")

    if style == "apa":
        author_str = ", ".join(authors[:3])
        if len(authors) > 3:
            author_str += ", et al."
        return f"{author_str} ({year}). {title}. {venue}. {url}"

    elif style == "ieee":
        author_str = " and ".join(authors[:3])
        if len(authors) > 3:
            author_str += " et al."
        return f'{author_str}, "{title}," {venue}, {year}. [Online]. Available: {url}'

    elif style == "mla":
        author_str = authors[0] if authors else "Unknown"
        return f'{author_str}. "{title}." {venue}, {year}. Web.'

    return f"{authors} ({year}). {title}."
