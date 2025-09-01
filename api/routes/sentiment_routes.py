from fastapi import APIRouter, Query
from common.utils import get_db_connection
from typing import List
from api.models.schemas import TopicSentimentItem

router = APIRouter()

@router.get("/", response_model=List[TopicSentimentItem])
def get_sentiment_by_topic(topic: str = Query(..., description="Topic name")):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT r.content, a.sentiment_score, a.sentiment_label, r.created_at
        FROM raw_data r
        JOIN analysis_result a ON r.raw_id = a.raw_id
        JOIN topics t ON r.topic_id = t.topic_id
        WHERE t.name = %s
        ORDER BY r.created_at DESC
        LIMIT 20;
    """, (topic,))
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return [
        TopicSentimentItem(content=r[0], score=float(r[1]), label=r[2], created_at=r[3])
        for r in rows
    ]
