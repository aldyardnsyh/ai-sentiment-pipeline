import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import psycopg2
import time
from datetime import datetime
import pytz
from common.utils import get_db_connection
from bert_model import analyze_sentiment_bert

def run_bert_sentiment(limit=20, interval=10):
    while True:
        try:
            conn = get_db_connection()
            cur = conn.cursor()

            # Ambil data yang belum dianalisis oleh BERT
            cur.execute("""
                SELECT raw_id, content FROM raw_data
                WHERE raw_id NOT IN (
                    SELECT raw_id FROM analysis_result WHERE model_used = 'BERT'
                )
                ORDER BY created_at DESC
                LIMIT %s;
            """, (limit,))
            rows = cur.fetchall()

            if not rows:
                print(f"Tidak ada data baru untuk dianalisis dengan BERT pada {datetime.now(pytz.UTC).strftime('%Y-%m-%d %H:%M:%S %Z')}")
            else:
                processed_count = 0
                for raw_id, content in rows:
                    try:
                        score, label = analyze_sentiment_bert(content)
                        cur.execute("""
                            INSERT INTO analysis_result (raw_id, model_used, sentiment_score, sentiment_label)
                            VALUES (%s, %s, %s, %s)
                        """, (raw_id, "BERT", score, label))
                        processed_count += 1
                    except Exception as e:
                        print(f"Error analyzing raw_id {raw_id} with BERT: {e}")
                        continue

                conn.commit()
                print(f"{processed_count} data berhasil dianalisis dengan BERT pada {datetime.now(pytz.UTC).strftime('%Y-%m-%d %H:%M:%S %Z')}")

        except psycopg2.Error as e:
            print(f"Database error pada {datetime.now(pytz.UTC).strftime('%Y-%m-%d %H:%M:%S %Z')}: {e}")
        except Exception as e:
            print(f"Error pada {datetime.now(pytz.UTC).strftime('%Y-%m-%d %H:%M:%S %Z')}: {e}")
        finally:
            if 'cur' in locals():
                cur.close()
            if 'conn' in locals():
                conn.close()

        # Tunggu sebelum memeriksa data baru
        print(f"Menunggu {interval} detik sebelum memeriksa data baru...")
        time.sleep(interval)

if __name__ == "__main__":
    run_bert_sentiment(limit=20, interval=10)