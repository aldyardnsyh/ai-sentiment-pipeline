from fastapi import APIRouter, Query
from common.utils import get_db_connection
from api.models.schemas import SummaryResponse

router = APIRouter()

@router.get("/summary", response_model=SummaryResponse)
def get_sentiment_summary(model: str = Query("VADER", description="Model used (VADER or BERT)")):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT a.sentiment_label, COUNT(*)
        FROM analysis_result a
        WHERE a.model_used = %s
        GROUP BY a.sentiment_label;
    """, (model,))
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return SummaryResponse(summary={label: count for (label, count) in rows})

@router.get("/summary/all")
def get_sentiment_summary_all():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT a.model_used, a.sentiment_label, COUNT(*)
        FROM analysis_result a
        GROUP BY a.model_used, a.sentiment_label;
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()

    # Struktur data { "VADER": {...}, "BERT": {...} }
    result = {}
    for model, label, count in rows:
        if model not in result:
            result[model] = {}
        result[model][label] = count

    return result
