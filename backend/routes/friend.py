# 各種Flask機能のインポート
from flask import Blueprint, request, jsonify
from database import get_db_connection 

# 時間に関するライブラリ
from datetime import datetime

# ルーティング管理
friend_bp = Blueprint("friend", __name__)



# フレンド申請ボタンをクリックした際の処理
@friend_bp.route("/friend_request", methods=["POST"])
def add_friend():
    try:
        data = request.get_json()
        # ユーザー名　未入力の場合の処理
        if not data or "friendUser" not in data:
            return jsonify({"error": "フレンド名を入力してください"}), 400

        # 参照データ    
        currentUser = data["currentUser"]
        friendUser = data["friendUser"]

        # 自分に申請した場合の処理
        if currentUser == friendUser:
            return jsonify({"error": "自分自身をフレンドに追加することはできません"}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # 申請先ユーザーの存在確認
        cursor.execute("SELECT user_name FROM user_account WHERE user_name = ?", (friendUser,))
        if not cursor.fetchone():
            return jsonify({"error": "指定されたユーザーが存在しません"}), 404

        # 既存の友達関係を確認（両方向）
        cursor.execute("""
            SELECT id, status FROM friend_list 
            WHERE (user_1 = ? AND user_2 = ?) 
            OR (user_1 = ? AND user_2 = ?)
        """, (currentUser, friendUser, friendUser, currentUser))

        # 既存で友達関係の場合の処理
        existing = cursor.fetchone()
        if existing:
            if dict(existing)['status'] == 'accepted':
                return jsonify({"error": "既にフレンドとして登録されています"}), 400
            else:
                return jsonify({"error": "既にフレンド申請済みです"}), 400
        # friend_listにpendingを追加
        cursor.execute("""
            INSERT INTO friend_list (user_1, user_2, status, created_at)
            VALUES (?, ?, 'pending', ?)
        """, (currentUser, friendUser, datetime.now()))
        
        conn.commit()
        
        return jsonify({
            "message": "フレンド申請が送信されました",
            "id": cursor.lastrowid
        }), 201
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# フレンド申請　承認/拒否ボタンの表示に関する処理
@friend_bp.route("/get_friend_list/<current_user>", methods=["GET"])
def get_friend_list(current_user):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # statusでソートし、申請待ちを上部に表示
        cursor.execute("""
            SELECT 
                id, 
                CASE 
                    WHEN user_1 = ? THEN user_2 
                    ELSE user_1 
                END as friend_name,
                status,
                CASE 
                    WHEN user_2 = ? THEN true 
                    ELSE false 
                END as is_receiver
            FROM friend_list 
            WHERE user_1 = ? OR user_2 = ?
            ORDER BY 
                CASE status
                    WHEN 'pending' THEN 1
                    WHEN 'accepted' THEN 2
                END,
                created_at DESC
        """, (current_user, current_user, current_user, current_user))
        
        friends = [dict(row) for row in cursor.fetchall()]
        return jsonify(friends)

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()


# フレンド申請　承認/拒否に関する処理
@friend_bp.route("/respond_friend_request", methods=["POST"])
def respond_friend_request():
    try:
        # 参照データ
        data = request.get_json()
        request_id = data.get("request_id")
        response = data.get("response")  # 'accept' or 'reject'
        
        
        
        if not request_id or not response:
            return jsonify({"error": "必要なパラメータが不足しています"}), 400
            
        conn = get_db_connection()
        cursor = conn.cursor()

        # 先にフレンド申請の存在を確認
        cursor.execute("SELECT id, status FROM friend_list WHERE id = ?", (request_id,))
        existing = cursor.fetchone()
        
        if not existing:
            return jsonify({"error": "指定されたリクエストが見つかりません"}), 404
        #　ユーザーのstatusを'accepted'に更新
        if response == 'accept':
            cursor.execute("""
                UPDATE friend_list 
                SET status = 'accepted' 
                WHERE id = ? AND status = 'pending'
            """, (request_id,))
            
            if cursor.rowcount == 0:
                return jsonify({"error": "リクエストの更新に失敗しました"}), 400
                
            message = "フレンド申請を承認しました"
        else:# 承認が拒否された場合は承認リクエストを削除
            cursor.execute("DELETE FROM friend_list WHERE id = ? AND status = 'pending'", (request_id,))
            
            if cursor.rowcount == 0:
                return jsonify({"error": "リクエストの削除に失敗しました"}), 400
                
            message = "フレンド申請を拒否しました"
            
        conn.commit()
        return jsonify({"message": message, "success": True}), 200
        
    except Exception as e:
        
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()