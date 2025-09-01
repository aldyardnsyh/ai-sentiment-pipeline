# schemas.py

from pydantic import BaseModel
from datetime import datetime
from typing import List, Dict

# Untuk /data/recent
class SentimentItem(BaseModel):
    content: str
    score: float
    label: str
    created_at: datetime
    # confidence: float  # Hapus atau komen jika tidak ada di DB

# Untuk /sentiment?topic=...
class TopicSentimentItem(BaseModel):
    content: str
    score: float
    label: str
    created_at: datetime
    # confidence: float # Hapus atau komen jika tidak ada di DB

# Untuk /stats/summary
class SummaryResponse(BaseModel):
    summary: Dict[str, int]

# Untuk /trends/hourly
class HourlySentimentTrend(BaseModel):
    timestamp: datetime
    positive: int
    negative: int
    neutral: int

# Untuk /data/keywords/top
class KeywordItem(BaseModel):
    keyword: str
    count: int

# Untuk /comparison/models
class ModelComparisonItem(BaseModel):
    content: str
    vader_score: float
    vader_sentiment: str
    bert_score: float
    bert_sentiment: str
    agreement: bool
    final_sentiment: str
    created_at: datetime