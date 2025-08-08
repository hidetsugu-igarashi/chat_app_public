from flask import Flask
from flask_cors import CORS
from routes.auth import auth_bp
from routes.chat import chat_bp
from routes.friend import friend_bp
from routes.group import group_bp

app = Flask(__name__)
CORS(app, support_credentials=True)

# ルートを登録
app.register_blueprint(auth_bp, url_prefix="/auth")
app.register_blueprint(chat_bp, url_prefix="/chat")
app.register_blueprint(friend_bp, url_prefix="/friend")
app.register_blueprint(group_bp, url_prefix="/group")

if __name__ == "__main__":
    app.run(debug=True)
