# data_routes.py

from fastapi import APIRouter
from common.utils import get_db_connection
from typing import List, Optional, Dict
from api.models.schemas import SentimentItem, HourlySentimentTrend, KeywordItem
from datetime import datetime, timezone, timedelta
from api.models.schemas import ModelComparisonItem

router = APIRouter()

@router.get("/recent", response_model=List[SentimentItem])
def get_recent(limit: int = 5, since: Optional[str] = None):
    conn = get_db_connection()
    cur = conn.cursor()

    # Query yang mengambil final result berdasarkan logika comparison
    # Prioritas: jika ada BERT gunakan BERT, jika tidak ada gunakan VADER
    query = """
        WITH final_results AS (
            SELECT
                r.content,
                r.created_at,
                r.raw_id,
                CASE
                    WHEN bert.sentiment_score IS NOT NULL THEN bert.sentiment_score
                    ELSE COALESCE(vader.sentiment_score, 0.0)
                END as final_score,
                CASE
                    WHEN bert.sentiment_label IS NOT NULL THEN bert.sentiment_label
                    ELSE COALESCE(vader.sentiment_label, 'neutral')
                END as final_label
            FROM raw_data r
            LEFT JOIN analysis_result vader ON r.raw_id = vader.raw_id AND vader.model_used = 'VADER'
            LEFT JOIN analysis_result bert ON r.raw_id = bert.raw_id AND bert.model_used = 'BERT'
            WHERE (vader.raw_id IS NOT NULL OR bert.raw_id IS NOT NULL)
        )
        SELECT content, final_score, final_label, created_at
        FROM final_results
    """
    params = []

    if since:
        query += " WHERE created_at > %s"
        since_dt = datetime.fromisoformat(since)
        if since_dt.tzinfo is None:
            since_dt = since_dt.replace(tzinfo=timezone.utc)
        params.append(since_dt)

    query += " ORDER BY created_at DESC LIMIT %s;"
    params.append(limit)

    cur.execute(query, tuple(params))
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return [
        SentimentItem(content=r[0], score=float(r[1]), label=r[2], created_at=r[3])
        for r in rows
    ]

@router.get("/trends/hourly", response_model=List[HourlySentimentTrend])
def get_hourly_trends(time_range: str = '24h'):
    conn = get_db_connection()
    cur = conn.cursor()

    interval_str = ""
    group_by_unit = "hour"
    series_interval = "1 hour"

    if time_range == '3d':
        interval_str = "72 hours"
    elif time_range == '7d':
        interval_str = "7 days"
        group_by_unit = "day"
        series_interval = "1 day"
    elif time_range == '1m':
        interval_str = "1 month"
        group_by_unit = "day"
        series_interval = "1 day"
    else: # Default to '24h'
        interval_str = "24 hours"

    # Update query untuk menggunakan final result logic
    query = f"""
        WITH series AS (
            SELECT generate_series(
                DATE_TRUNC('{group_by_unit}', NOW() - INTERVAL '{interval_str}'),
                DATE_TRUNC('{group_by_unit}', NOW()),
                INTERVAL '{series_interval}'
            ) AS timestamp_series
        ),
        final_results AS (
            SELECT
                r.raw_id,
                r.created_at,
                CASE
                    WHEN bert.sentiment_label IS NOT NULL THEN bert.sentiment_label
                    ELSE COALESCE(vader.sentiment_label, 'neutral')
                END as final_label
            FROM raw_data r
            LEFT JOIN analysis_result vader ON r.raw_id = vader.raw_id AND vader.model_used = 'VADER'
            LEFT JOIN analysis_result bert ON r.raw_id = bert.raw_id AND bert.model_used = 'BERT'
            WHERE (vader.raw_id IS NOT NULL OR bert.raw_id IS NOT NULL)
        ),
        sentiment_counts AS (
            SELECT
                DATE_TRUNC('{group_by_unit}', fr.created_at) AS time_unit_timestamp,
                SUM(CASE WHEN fr.final_label = 'positive' THEN 1 ELSE 0 END) AS positive_count,
                SUM(CASE WHEN fr.final_label = 'negative' THEN 1 ELSE 0 END) AS negative_count,
                SUM(CASE WHEN fr.final_label = 'neutral' THEN 1 ELSE 0 END) AS neutral_count
            FROM final_results fr
            WHERE fr.created_at >= NOW() - INTERVAL '{interval_str}'
            GROUP BY time_unit_timestamp
        )
        SELECT
            s.timestamp_series,
            COALESCE(sc.positive_count, 0) AS positive_count,
            COALESCE(sc.negative_count, 0) AS negative_count,
            COALESCE(sc.neutral_count, 0) AS neutral_count
        FROM series s
        LEFT JOIN sentiment_counts sc ON s.timestamp_series = sc.time_unit_timestamp
        ORDER BY s.timestamp_series ASC;
    """

    cur.execute(query)
    rows = cur.fetchall()
    cur.close()
    conn.close()

    hourly_data = [
        HourlySentimentTrend(
            timestamp=row[0],
            positive=row[1],
            negative=row[2],
            neutral=row[3]
        )
        for row in rows
    ]
    return hourly_data

@router.get("/keywords/top", response_model=Dict[str, List[KeywordItem]])
def get_top_keywords():
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute("""
        WITH keywords_and_sentiment AS (
            SELECT
                CASE
                    WHEN bert.sentiment_label IS NOT NULL THEN bert.sentiment_label
                    ELSE COALESCE(vader.sentiment_label, 'neutral')
                END AS final_label,
                regexp_split_to_table(LOWER(r.content), '\s+') AS keyword
            FROM raw_data r
            LEFT JOIN analysis_result vader ON r.raw_id = vader.raw_id AND vader.model_used = 'VADER'
            LEFT JOIN analysis_result bert ON r.raw_id = bert.raw_id AND bert.model_used = 'BERT'
            WHERE (vader.raw_id IS NOT NULL OR bert.raw_id IS NOT NULL)
        ),
        ranked_keywords AS (
            SELECT
                final_label,
                keyword,
                COUNT(*) AS count,
                ROW_NUMBER() OVER (PARTITION BY final_label ORDER BY COUNT(*) DESC) AS rn
            FROM keywords_and_sentiment
            WHERE
                LENGTH(keyword) > 2
                AND keyword != ''
                AND keyword NOT IN (
                    'the', 'and', 'for', 'with', 'was', 'were', 'from', 'but', 'what', 'why', 'who', 'how', 'when', 'which', 'that', 'this', 'wall', 'yang', 'about', 'fed', 'ambiq',
                    'to', 'a', 'in', 'is', 'it', 'its', 'of', 'on', 'as', 'at', 'an', 'be', 'by', 'do', 'go', 'so', 'me', 'my', 'you', 'your', 'new', 'may', 'street', 'mengumumkan'
                )
            GROUP BY final_label, keyword
        )
        SELECT final_label, keyword, count
        FROM ranked_keywords
        WHERE rn <= 10
        ORDER BY final_label, count DESC;
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()

    keywords = {
        'positive': [],
        'negative': [],
        'neutral': []
    }

    for row in rows:
        sentiment, keyword, count = row
        if sentiment in keywords:
            keywords[sentiment].append(KeywordItem(keyword=keyword, count=count))

    return keywords

@router.get("/comparison/models", response_model=List[ModelComparisonItem])
def get_model_comparison(time_range: str = '24h', limit: int = 10):
    # Validasi limit untuk mencegah query terlalu besar
    if limit > 1000:
        limit = 1000
    elif limit < 1:
        limit = 10

    conn = get_db_connection()
    cur = conn.cursor()

    # Tentukan interval waktu
    interval_str = ""
    if time_range == '3d':
        interval_str = "3 days"
    elif time_range == '7d':
        interval_str = "7 days"
    elif time_range == '1m':
        interval_str = "1 month"
    else: # Default to '24h'
        interval_str = "1 day"

    query = """
        SELECT
            r.content,
            vader.sentiment_score as vader_score,
            vader.sentiment_label as vader_sentiment,
            bert.sentiment_score as bert_score,
            bert.sentiment_label as bert_sentiment,
            r.created_at
        FROM raw_data r
        LEFT JOIN analysis_result vader ON r.raw_id = vader.raw_id AND vader.model_used = 'VADER'
        LEFT JOIN analysis_result bert ON r.raw_id = bert.raw_id AND bert.model_used = 'BERT'
        WHERE r.created_at >= NOW() - INTERVAL %s
            AND (vader.raw_id IS NOT NULL OR bert.raw_id IS NOT NULL)
        ORDER BY r.created_at DESC
        LIMIT %s;
    """

    cur.execute(query, (interval_str, limit))
    rows = cur.fetchall()
    cur.close()
    conn.close()

    results = []
    for row in rows:
        vader_score = float(row[1]) if row[1] is not None else 0.0
        vader_sentiment = row[2] if row[2] is not None else 'neutral'
        bert_score = float(row[3]) if row[3] is not None else 0.0
        bert_sentiment = row[4] if row[4] is not None else 'neutral'

        agreement = vader_sentiment == bert_sentiment

        # Final sentiment logic: prioritize BERT over VADER
        final_sentiment = bert_sentiment if row[4] is not None else vader_sentiment

        results.append(ModelComparisonItem(
            content=row[0],
            vader_score=vader_score,
            vader_sentiment=vader_sentiment,
            bert_score=bert_score,
            bert_sentiment=bert_sentiment,
            agreement=agreement,
            final_sentiment=final_sentiment,
            created_at=row[5]
        ))

    return results