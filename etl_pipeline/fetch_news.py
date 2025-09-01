import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import requests
import psycopg2
from datetime import datetime, timedelta
import time
import pytz
from common.utils import get_db_connection

API_KEY = "YOUR_API_KEY"  # Ganti dengan API key kamu

# Daftar kata kunci berdasarkan topik
TOPIC_QUERIES = {
    1: {  # Crypto
        "name": "Crypto",
        "keywords": ["bitcoin", "cryptocurrency", "blockchain", "ethereum", "defi"]
    },
    2: {  # AI
        "name": "AI",
        "keywords": ["artificial intelligence", "machine learning", "AI technology", "deep learning", "neural network"]
    },
    3: {  # Finance
        "name": "Finance",
        "keywords": ["saham", "pasar saham", "ekonomi", "keuangan", "stock market", "finance", "economy", "bull market", "bear market"]
    },
    4: {  # Forex
        "name": "Forex",
        "keywords": ["forex", "foreign exchange", "currency trading", "exchange rate", "forex market"]
    },
    5: {  # Investasi
        "name": "Investasi",
        "keywords": ["investasi", "investment", "portfolio", "dividend", "IPO", "merger", "acquisition"]
    }
}

def get_last_fetched_time(topic_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT MAX(created_at) FROM raw_data WHERE topic_id = %s", (topic_id,))
        max_time = cur.fetchone()[0]
        cur.close()
        conn.close()
        # Ensure max_time is timezone-aware (UTC)
        if max_time:
            if max_time.tzinfo is None:
                max_time = max_time.replace(tzinfo=pytz.UTC)
            return max_time
        return None
    except Exception as e:
        print(f"Error getting last fetched time for topic_id {topic_id}: {e}")
        return None

def fetch_news_for_query(query, topic_id, page_size=5):
    # Dapatkan waktu terakhir dari database untuk topic ini
    last_fetched = get_last_fetched_time(topic_id)
    if last_fetched:
        # Gunakan last_fetched sebagai from_date, kurangi 5 menit untuk overlap
        from_date = (last_fetched - timedelta(minutes=5)).isoformat()
    else:
        # Fallback ke 1 jam terakhir jika belum ada data, pastikan UTC
        from_date = (datetime.utcnow().replace(tzinfo=pytz.UTC) - timedelta(hours=1)).isoformat()

    url = f"https://newsapi.org/v2/everything?q={query}&from={from_date}&sortBy=publishedAt&pageSize={page_size}&apiKey={API_KEY}"
    try:
        res = requests.get(url)
        res.raise_for_status()  # Memeriksa apakah request berhasil
        data = res.json()

        if data.get("status") != "ok":
            raise ValueError(f"API error: {data.get('message', 'Unknown error')}")

        if not data.get("articles"):
            print(f"Tidak ada artikel ditemukan untuk query '{query}' (topic_id: {topic_id}, {TOPIC_QUERIES[topic_id]['name']})")
            return

        conn = get_db_connection()
        cur = conn.cursor()

        inserted_count = 0
        skipped_count = 0
        for article in data["articles"]:
            content = article["title"][:100]  # Potong ke max 100 karakter
            author = (article.get("author", "unknown"))[:100]  # Potong author
            created_at = datetime.fromisoformat(article["publishedAt"].replace("Z", "+00:00"))
            external_id = article["url"][:100]  # Potong URL

            # Cek apakah external_id sudah ada untuk menghindari duplikat
            cur.execute("SELECT 1 FROM raw_data WHERE external_id = %s", (external_id,))
            if cur.fetchone():
                skipped_count += 1
                continue  # Skip jika sudah ada

            # Cek apakah created_at lebih baru dari last_fetched
            if last_fetched and created_at <= last_fetched:
                skipped_count += 1
                continue

            try:
                cur.execute("""
                    INSERT INTO raw_data (source_id, topic_id, external_id, content, author, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (2, topic_id, external_id, content, author, created_at))
                inserted_count += 1
            except psycopg2.Error as e:
                print(f"Failed to insert article for query '{query}' (topic_id: {topic_id}): {e}")
                continue

        conn.commit()
        print(f"{inserted_count} artikel baru dari query '{query}' (topic_id: {topic_id}, {TOPIC_QUERIES[topic_id]['name']}) berhasil disimpan. {skipped_count} artikel dilewati (duplikat atau lama).")

    except requests.RequestException as e:
        print(f"Error saat mengambil data dari API untuk query '{query}' (topic_id: {topic_id}): {e}")
    except psycopg2.Error as e:
        print(f"Database error untuk query '{query}' (topic_id: {topic_id}): {e}")
    except Exception as e:
        print(f"Error untuk query '{query}' (topic_id: {topic_id}): {e}")
    finally:
        if 'cur' in locals():
            cur.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    topic_ids = list(TOPIC_QUERIES.keys())  # List topic_id: [1, 2, 3, 4, 5]
    while True:
        for topic_id in topic_ids:
            topic = TOPIC_QUERIES[topic_id]
            print(f"Memproses topik: {topic['name']} (topic_id: {topic_id}) pada {datetime.now(pytz.UTC).strftime('%Y-%m-%d %H:%M:%S %Z')}")
            for query in topic["keywords"]:
                fetch_news_for_query(query, topic_id)
            print(f"Selesai memproses topik: {topic['name']}. Menunggu 5 detik sebelum topik berikutnya...")
            time.sleep(30)