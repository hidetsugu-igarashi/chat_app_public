# chat.py

# 各種Flask機能のインポート
from flask import Blueprint, request, jsonify
from database import get_db_connection


# 時間に関するライブラリ
from datetime import datetime

# ルーティング管理
chat_bp = Blueprint("chat", __name__)


# フレンドチャット
@chat_bp.route("/messages", methods=["GET"])
def get_messages():
    try:
        # 参照データ
        chat_type = request.args.get('type')
        friend_id = request.args.get('friend_id')  
        current_user = request.args.get('current_user')
        

        # パラメータの検証
        if not chat_type:
            return jsonify({"error": "type パラメータが必要です"}), 400
        if not current_user:
            return jsonify({"error": "current_user パラメータが必要です"}), 400

        # friend_id　文字列から数値に変換
        friend_id = int(friend_id)  
        conn = get_db_connection()
        cursor = conn.cursor()

        # アクセス権のチェック
        cursor.execute("""
            SELECT COUNT(*) as count 
            FROM friend_list 
            WHERE id = ? 
            AND status = 'accepted'
            AND (user_1 = ? OR user_2 = ?)
        """, (friend_id, current_user, current_user))

        result = cursor.fetchone()
        if not result['count'] > 0:
            return jsonify({"error": "アクセス権限がありません"}), 403

        # メッセージ取得
        cursor.execute("""
            SELECT id, user_name, chat_message, edit, post_time 
            FROM chat_message 
            WHERE type = ? AND friend_id = ?
        """, (chat_type, friend_id))
        
        rows = cursor.fetchall()
        messages = [{
            "id": row["id"],
            "user_name": row["user_name"],
            "message": row["chat_message"],
            "edit": row["edit"],
            "post_time": row["post_time"]
        } for row in rows]
        print(messages[0]['message'])
        return jsonify(messages)
        
    except Exception as e:
        return jsonify({"error": f"エラーが発生しました: {str(e)}"}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# グループチャット
@chat_bp.route("/group_messages", methods=["GET"])
def get_group_messages():
    try:
        # 参照データ
        chat_type = request.args.get('type')            
        chat_title = request.args.get('chat_title') 
        current_user = request.args.get('current_user')
        

        # パラメータの検証
        if not chat_type:
            return jsonify({"error": "type パラメータが必要です"}), 400
        if not current_user:
            return jsonify({"error": "current_user パラメータが必要です"}), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        

        # メッセージ取得
        cursor.execute("""
            SELECT *
            FROM chat_message 
            WHERE type = ? AND group_title = ?
        """, (chat_type, chat_title))
        
        rows = cursor.fetchall()
        messages = [{
            "id": row["id"],
            "user_name": row["user_name"],
            "message": row["chat_message"],
            "edit": row["edit"],
            "post_time": row["post_time"]
        } for row in rows]
        
        return jsonify(messages)
        
    except Exception as e:
        return jsonify({"error": f"エラーが発生しました: {str(e)}"}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# フレンドチャット　メッセージの受け取り
@chat_bp.route("/add_message", methods=["POST"])
def add_message():
    try:
        # 参照データ
        data = request.get_json()
        # メッセージが空の場合の処理
        if not data or "message" not in data:
            return jsonify({"error": "メッセージが必要です"}), 400
            
        # 参照データ
        message = data["message"]
        user_name = data["user_name"]
        chat_type = data.get("type", "friend")
        friend_id = data.get("friend_id", 1)
        print(message)

        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # メッセージの挿入
        cursor.execute("""
            INSERT INTO chat_message (type, friend_id, chat_message, user_name, edit, post_time)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (chat_type, friend_id, message, user_name, 'FALSE' ,datetime.now()))
        
        conn.commit()
        
        return jsonify({
            "message": "メッセージが追加されました",
            "id": cursor.lastrowid
        }), 201
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()


# グループチャット　メッセージの受け取り
@chat_bp.route("/add_group_message", methods=["POST"])
def add_group_message():
    try:
        # 参照データ
        data = request.get_json()
        
        if not data or "message" not in data:
            return jsonify({"error": "メッセージが必要です"}), 400
            
        # 参照データ
        message = data["message"]
        user_name = data["user_name"]
        chat_type = data.get("type", "group")
        chat_title = data.get("chat_title")

        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # メッセージの挿入
        cursor.execute("""
            INSERT INTO chat_message (type, group_title, chat_message, user_name, edit, post_time)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (chat_type, chat_title, message, user_name, 'FALSE' ,datetime.now()))
        
        conn.commit()
        
        return jsonify({
            "message": "メッセージが追加されました",
            "id": cursor.lastrowid
        }), 201
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# チャットアクセス権限のチェック
@chat_bp.route("/check_access/<int:chat_id>", methods=["GET"])
def check_chat_access(chat_id):
    try:
        current_user = request.args.get('current_user')
        if not current_user:
            return jsonify({"error": "ユーザーが指定されていません"}), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        # friend_listテーブルでチャットの権限をチェック
        cursor.execute("""
            SELECT COUNT(*) as count 
            FROM friend_list 
            WHERE id = ? 
            AND status = 'accepted'
            AND (user_1 = ? OR user_2 = ?)
        """, (chat_id, current_user, current_user))

        result = cursor.fetchone()
        has_access = result['count'] > 0

        return jsonify({
            "hasAccess": has_access
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# メッセージの削除
@chat_bp.route("/messages/<int:message_id>", methods=["DELETE"])
def delete_message(message_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # メッセージの存在確認
        cursor.execute("SELECT id FROM chat_message WHERE id = ?", (message_id,))
        if not cursor.fetchone():
            return jsonify({"error": "メッセージが見つかりません"}), 404
            
        # メッセージの削除
        cursor.execute("DELETE FROM chat_message WHERE id = ?", (message_id,))
        conn.commit()
        
        return jsonify({"message": "メッセージが削除されました"}), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# メッセージの編集
@chat_bp.route("/messages/<int:message_id>", methods=["PUT"])
def update_message(message_id):
    try:
        # 参照データ
        data = request.get_json()
        new_message = data.get("message")

        # 更新するメッセージが空の場合の処理
        if not new_message:
            return jsonify({"error": "更新するメッセージが必要です"}), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        # メッセージの存在確認
        cursor.execute("SELECT id FROM chat_message WHERE id = ?", (message_id,))
        if not cursor.fetchone():
            return jsonify({"error": "メッセージが見つかりません"}), 404

        # メッセージの更新
        cursor.execute(
            "UPDATE chat_message SET chat_message = ?, edit = ?, post_time = ? WHERE id = ?",
            (new_message, 'TRUE' ,datetime.now(), message_id),
        )
        conn.commit()

        return jsonify({"message": "メッセージが更新されました"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if "conn" in locals():
            conn.close()
