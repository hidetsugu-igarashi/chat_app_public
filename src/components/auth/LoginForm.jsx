// src/components/auth/LoginForm.jsx
import React, { useState } from "react";
import axios from "axios";

// ログイン　画面遷移処理
export const LoginForm = ({ onLogin, onSwitchView }) => {
  // ログイン時の入力情報の状態管理
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  // エラーに関する状態管理
  const [error, setError] = useState(null);
  // passwordの表示/非表示状態管理
  const [showPassword, setShowPassword] = useState(false);
  // passwordの表示/非表示処理
  const showPass = () => {
    setShowPassword(!showPassword);
  };
  // ログイン情報確認処理
  const handleSubmit = async (e) => {
    e.preventDefault();
    // formDataが空の場合の処理
    if (!formData.username || !formData.password) {
      setError("ユーザー名とパスワードを入力してください");
      return;
    }
    // 入力情報の存在確認
    try {
      await axios.post("http://localhost:5000/auth/login", {
        user_name: formData.username,
        user_password: formData.password,
      });
      // 画面遷移処理
      onLogin(formData);
    } catch (err) {
      // 各種エラー時のエラーメッセージ
      if (!err.response) {
        setError(
          "サーバーに接続できません。ネットワーク接続を確認してください。"
        );
      } else if (err.response.status === 404) {
        setError("APIのエンドポイントが見つかりません。");
      } else if (err.response.status === 401) {
        setError(err.response.data.error || "認証に失敗しました。");
      } else {
        setError(err.response.data.error || "予期せぬエラーが発生しました。");
      }
    }
  };

  // ログイン画面
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">ログイン</h2>
      {/* 入力情報の送信処理 */}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <input
            type="text"
            placeholder="ユーザー名"
            className="w-full p-2 border rounded input"
            value={formData.username}
            onChange={(e) =>
              // 入力されたユーザーネームの状態管理
              setFormData({ ...formData, username: e.target.value })
            }
          />
        </div>
        <div className="mb-4">
          <input
            type={showPassword ? "text" : "password"}
            // ログインが面倒になるので作りこんでから下記のコメントアウト外す。
            // minlength="8"
            // maxlength="16"
            // pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z0-9]{8,16}$"
            // title="アルファベットの大文字と小文字、数字の全てを含む８～１６文字（記号、スペースは使用不可）"
            // required
            placeholder="パスワード"
            className="p-2 border rounded input"
            value={formData.password}
            onChange={(e) =>
              // 入力されたパスワードの状態管理
              setFormData({ ...formData, password: e.target.value })
            }
          />
          {/* パスワード表示/非表示ボタン */}
          <button 
          onClick={showPass}><i className="fas fa-eye look"></i></button>
        </div>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded mb-2"
        >
          ログイン
        </button>
      </form>
      <p className="mt-4 text-center">
        アカウントをお持ちでない方は
        <button
          // アカウント登録画面に切替
          onClick={onSwitchView}
          className="text-blue-500 hover:underline"
        >
          登録
        </button>
      </p>
    </div>
  );
};
