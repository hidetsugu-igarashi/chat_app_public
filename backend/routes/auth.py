#auth.py

# 各種Flask機能のインポート
import hashlib

# SQLiteのインポート
from flask import Blueprint, request, jsonify
from database import get_db_connection

# ルーティング管理
auth_bp = Blueprint("auth", __name__)


# ログイン時の処理
@auth_bp.route("/login", methods=["POST"])
def login():
     # 参照データ
    data = request.json
    username = data.get("user_name")
    password = data.get("user_password")

    #  passwaordのハッシュ化
    hash_pass = hashlib.sha256(password.encode()).hexdigest()

    # 未入力時の処理
    if not username or not password:
        
        return jsonify({"error": "ユーザー名とパスワードを入力してください"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    # user_account テーブルからユーザー情報を取得
    cursor.execute("SELECT * FROM user_account WHERE user_name = ?", (username,))
    user = cursor.fetchone()
    conn.close()
    # user_account テーブルからユーザーが取得できない場合の処理
    if user is None:
        return jsonify({"error": "ユーザーが見つかりません"}), 401

    # 入力されたパスワードとデータベースのパスワードが一致するか確認
    stored_password = user["password"]  # SQLiteのカラム名
    if stored_password != hash_pass:  # ハッシュ化なしで直接比較
        return jsonify({"error": "パスワードが間違っています"}), 401

    return jsonify({"message": "ログイン成功", "username": username}), 200





# アカウント登録時の処理
@auth_bp.route("/signup", methods=["POST"])
def signup():
    
    # 参照データ
    data = request.get_json()
    name = data.get("user_name")
    password = data.get("user_password")
    #  passwaordのハッシュ化
    hash_pass = hashlib.sha256(password.encode()).hexdigest()

    conn = get_db_connection()
    cursor = conn.cursor()


    # user_account テーブルからユーザー情報を取得
    cursor.execute("SELECT * FROM user_account WHERE user_name = ?", (name,))
    existence_user = cursor.fetchone()

    # user_account　テーブルのユーザー名との重複確認
    if existence_user:
        return jsonify({"error": "このユーザー名は、、すでに使用されています"}), 401



    # アカウント登録処理
    cursor.execute("""
        INSERT INTO user_account(user_name,password)
        VALUES (?, ?)
    """, (name,hash_pass))
    conn.commit()
    conn.close()

    return jsonify({"message": "アカウント情報受信"}), 201

