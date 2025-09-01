import nltk
from nltk.sentiment.vader import SentimentIntensityAnalyzer

try:
    nltk.data.find('sentiment/vader_lexicon')
except LookupError:
    print("Downloading vader_lexicon...")
    nltk.download('vader_lexicon')

sia = SentimentIntensityAnalyzer()

def analyze_sentiment(text):
    """
    Analisis teks menggunakan VADER
    Output: (score, label)
    """
    scores = sia.polarity_scores(text)
    compound = scores['compound']  # nilai antara -1.0 sampai +1.0

    if compound >= 0.05:
        label = "positive"
    elif compound <= -0.05:
        label = "negative"
    else:
        label = "neutral"

    return compound, label