# group.py

# 各種Flask機能のインポート
from datetime import datetime
from flask import Blueprint, request, jsonify
from database import get_db_connection

# ルーティング管理
group_bp = Blueprint('group', __name__)


# グループを作成ボタンをクリックした際の処理
@group_bp.route("/create", methods=["POST"])
def create_group_api():
    try:
        data = request.json
        
        # 参照データ
        chat_title = data.get("group_name")
        currentUser = data.get("currentUser")
        members = data.get("selected_friends", [])

      


        conn = get_db_connection()
        cursor = conn.cursor()

        # グループ名の重複確認
        cursor.execute("SELECT * FROM group_list WHERE chat_title = ?", (chat_title,))
        existence_group = cursor.fetchone()

        if existence_group:
           
            return jsonify({"error": "このグループ名は、すでに使用されています"}), 401



        # 1 `group_list` に管理者を追加
        
        cursor.execute("""
                INSERT INTO group_list (chat_title, member, role, status, created_at)
                VALUES (?, ?, ?, ?, ?)
            """, (chat_title, currentUser,'admin', "accepted" ,datetime.now()))
        
        # 2 `group_list` にメンバーを追加
        

        for member in members:
            cursor.execute("""
                INSERT INTO group_list (chat_title, member, role, status, created_at)
                VALUES (?, ?, ?, ?, ?)
            """, (chat_title, member,'member', "pending" ,datetime.now()))

        conn.commit()

        return {"success": True, "chat_title": chat_title}

    except Exception as e:
        return {"success": False, "error": str(e)}
    
    finally:
        
        conn.close()
        

# ユーザーのグループリストを取得
@group_bp.route("/getGroupList/<current_user>", methods=["GET"])
def getGroupList(current_user):
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # current_userが所属するグループのみ取得

        cursor.execute("""
            SELECT chat_title , role , status
            FROM group_list
            WHERE member = ?
        """, (current_user,))

        rows = cursor.fetchall()
        result = [dict(row) for row in rows]

       
        return jsonify(result)
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# 承認ボタンをクリックした際の処理
@group_bp.route("/respond_group_request", methods=["POST"])
def respond_group_request():

    try:
        data = request.get_json()
        currentUser = data.get("currentUser")
        chat_title = data.get("chat_title")  
        response = data.get("response")  


        conn = get_db_connection()
        cursor = conn.cursor()
        # ユーザーのstatusを'accepted'に更新
        if response == 'accept':
            cursor.execute("""
                UPDATE group_list 
                SET status = 'accepted' 
                WHERE member = ? AND chat_title = ?
            """, (currentUser,chat_title))
            
            if cursor.rowcount == 0:
                return jsonify({"error": "リクエストの更新に失敗しました"}), 400
                
            message = "グループ申請を承認しました"
        else:#承認が拒否された場合は承認リクエストを削除
            cursor.execute("DELETE FROM group_list WHERE member = ? AND chat_title = ? ", (currentUser,chat_title))
            
            if cursor.rowcount == 0:
                return jsonify({"error": "リクエストの削除に失敗しました"}), 400
                
            message = "グループ申請を拒否しました"
            
        conn.commit()
        return jsonify({"message": message, "success": True}), 200
        
    except Exception as e:
        
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# ゴミ箱のアイコンをクリックした際にgroup_listからグループを削除
@group_bp.route("/delete_group/<path:chat_title>", methods=["DELETE"])
def delete_group(chat_title):
    print("delete_group実行")
    print(chat_title)
    try:
        
        conn = get_db_connection()
        cursor = conn.cursor()
           
        # グループの削除
        cursor.execute("DELETE FROM group_list WHERE chat_title = ?", (chat_title,))

        # 上記のグループのmessageも全て削除
        # ＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝
        
        # メッセージの削除
        cursor.execute("DELETE FROM chat_message WHERE group_title = ?", (chat_title,))


        # ＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝

        conn.commit()
        
        return jsonify({"chat_title": "chatListが削除されました"}), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# ペンのアイコンをクリックした際の処理
@group_bp.route("/update_group/<chat_title>/<new_chat_title>", methods=["PUT"])
def update_chat_title(chat_title,new_chat_title):
    
    try:

        conn = get_db_connection()
        cursor = conn.cursor()

        # グループ名の更新
        cursor.execute(
            "UPDATE group_list SET chat_title = ? WHERE chat_title = ?",
            (new_chat_title, chat_title),
        )
        conn.commit()

        return jsonify({"message": "チャットタイトルが変更されました"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if "conn" in locals():
            conn.close()