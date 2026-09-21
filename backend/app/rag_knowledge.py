import math
from typing import List, Dict, Any

# Sustainability Knowledge Base Documents
KNOWLEDGE_BASE = [
    {
        "id": "kb_sdg12",
        "title": "SDG 12: Responsible Consumption & Production in Food Systems",
        "content": (
            "Target 12.3 aims to halve per capita global food waste at the retail and consumer levels "
            "and reduce food losses along production and supply chains by 2030. Institutional canteens "
            "can contribute by implementing data-driven demand prediction, progressive batch cooking, "
            "and portion adjustments based on historical consumption patterns."
        ),
        "tags": ["sdg12", "responsible consumption", "food waste reduction", "targets"]
    },
    {
        "id": "kb_sdg13",
        "title": "SDG 13: Climate Action & Food Waste Emissions",
        "content": (
            "Uneaten food wasted in canteens and landfills accounts for 8-10% of global greenhouse gas emissions. "
            "Preventing food waste at the kitchen preparation stage eliminates upstream agricultural, transport, "
            "and storage emissions as well as downstream methane generated during anaerobic decomposition."
        ),
        "tags": ["sdg13", "climate action", "greenhouse gas", "emissions", "carbon footprint"]
    },
    {
        "id": "kb_batch_cooking",
        "title": "Progressive Batch Cooking & Demand Buffer Management",
        "content": (
            "Progressive batch cooking involves preparing 75-80% of expected meal demand prior to service opening "
            "and dynamically cooking remaining quantities in small batches as actual student attendance is verified. "
            "Combining batch cooking with a 3-5% safety buffer minimizes surplus food while preventing kitchen stockouts."
        ),
        "tags": ["batch cooking", "buffer", "preparation", "kitchen operations"]
    },
    {
        "id": "kb_surplus_recovery",
        "title": "Canteen Surplus Food Recovery & Donation Guidelines",
        "content": (
            "Unserved, temperature-controlled surplus meals should be packaged following food safety standards "
            "and routed to verified campus food recovery drives or local community shelters within 2 hours of service conclusion. "
            "Tracking surplus donation volumes maintains accountability without encouraging over-preparation."
        ),
        "tags": ["donation", "surplus", "food recovery", "food safety"]
    },
    {
        "id": "kb_human_oversight",
        "title": "Responsible AI & Human-in-the-Loop Canteen Decision Support",
        "content": (
            "AI demand estimates are decision-support guidelines, not automated cooking commands. "
            "Canteen managers must retain final authority, cross-referencing AI suggestions with real-time morning headcounts, "
            "weather changes, kitchen stock, and special campus events before committing preparation quantities."
        ),
        "tags": ["responsible ai", "human-in-the-loop", "decision support", "oversight"]
    }
]

def search_knowledge_base(query: str, top_k: int = 2) -> List[Dict[str, Any]]:
    """
    Simple keyword + TF-IDF-like similarity retriever for RAG context.
    Returns the most relevant knowledge base documents.
    """
    query_words = set(query.lower().split())
    scored_docs = []

    for doc in KNOWLEDGE_BASE:
        doc_text = (doc["title"] + " " + doc["content"] + " " + " ".join(doc["tags"])).lower()
        doc_words = set(doc_text.split())
        
        # Calculate overlap score
        overlap = len(query_words.intersection(doc_words))
        # Tag bonus
        tag_match = sum(1 for tag in doc["tags"] if tag in query.lower())
        score = overlap + (tag_match * 2)

        if score > 0:
            scored_docs.append((score, doc))

    # Sort descending by score
    scored_docs.sort(key=lambda x: x[0], reverse=True)
    return [doc for score, doc in scored_docs[:top_k]]
