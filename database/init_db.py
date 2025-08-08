import sqlite3
from datetime import datetime

# データベースファイルのパス
db_file = "chat_app.db"

# データベース接続
conn = sqlite3.connect(db_file)
cursor = conn.cursor()

# ユーザーアカウントテーブル
create_user_account_table = """
CREATE TABLE IF NOT EXISTS user_account (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);
"""

# フレンドリストテーブル
create_friend_list_table = """
CREATE TABLE IF NOT EXISTS friend_list (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_1 TEXT NOT NULL,
    user_2 TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""


# グループメンバーテーブル
create_group_list_table = """
CREATE TABLE IF NOT EXISTS group_list (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_title TEXT NOT NULL,
    member TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

# チャットメッセージテーブル
create_chat_message_table = """
CREATE TABLE IF NOT EXISTS chat_message (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    friend_id INTEGER,
    group_title TEXT,
    chat_message TEXT NOT NULL,
    user_name TEXT NOT NULL,
    edit TEXT NOT NULL,
    post_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (friend_id) REFERENCES friend_list(id) ON DELETE CASCADE
);
"""

# テーブルを作成
cursor.execute(create_user_account_table)
cursor.execute(create_friend_list_table)
cursor.execute(create_group_list_table)
cursor.execute(create_chat_message_table)

# コミットと接続終了
conn.commit()
conn.close()

# データベースファイルの場所を表示
print(f"Database file created at: {db_file}")
