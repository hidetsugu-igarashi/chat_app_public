# SQLiteのインポート
import os
import sqlite3 

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))  # プロジェクトのルート
DB_PATH = os.path.join(BASE_DIR, "database/chat_app.db")  # databaseフォルダの中のDB



def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn