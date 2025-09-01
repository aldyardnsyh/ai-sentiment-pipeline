from transformers import pipeline

sentiment_pipeline = pipeline("sentiment-analysis", model="nlptown/bert-base-multilingual-uncased-sentiment")

def analyze_sentiment_bert(text: str):
    result = sentiment_pipeline(text[:512])[0]

    star_rating = int(result["label"].split()[0])
    score = result["score"]

    if star_rating >= 4:
        label = "positive"
        adjusted_score = score
    elif star_rating <= 2:
        label = "negative"
        adjusted_score = -score
    else:
        label = "neutral"
        adjusted_score = 0.0

    return adjusted_score, label