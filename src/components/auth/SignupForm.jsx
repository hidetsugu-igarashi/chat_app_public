// src/components/auth/SignupForm.jsx
import React, { useState } from "react";
import axios from "axios";

// アカウント登録　画面遷移処理
export const SignupForm = ({ onSignup, onSwitchView }) => {
  // アカウント登録時の入力情報の管理
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  // エラーに関する状態管理
  const [error, setError] = useState(null);
  // passwordの表示/非表示状態管理
  const [showPassword, setShowPassword] = useState(false);
  // passwordの表示/非表示処理
  const showPass = () => {
    setShowPassword(!showPassword);
  };

  // アカウント登録情報確認処理
  const handleSubmit = async (e) => {
    e.preventDefault();
    // パスワードと確認用パスワードが一致しない場合の処理
    if (formData.password !== formData.confirmPassword) {
      setError("パスワードが一致しません");
      return;
    }
    // 入力に空があった場合の処理
    if (!formData.username || !formData.password) {
      setError("すべての項目を入力してください");
      return;
    }

    //入力情報の確認処理
    try {
      await axios.post("http://127.0.0.1:5000/auth/signup", {
        user_name: formData.username,
        user_password: formData.password,
      });

      // ログイン機能
      onSignup(formData);
    } catch (error) {
      console.error("重複エラー", error.response.data);
      setError("このユーザー名はすでに使用されています");
      return;
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">アカウント登録</h2>
      {/* 入力情報の送信処理 */}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <input
            type="text"
            name="username"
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
            name="password"
            minlength="8"
            maxlength="16"
            pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z0-9]{8,16}$"
            title="アルファベットの大文字と小文字、数字の全てを含む８～１６文字（記号、スペースは使用不可）"
            required
            placeholder="パスワード"
            className="p-2 border rounded input"
            value={formData.password}
            onChange={(e) =>
              // 入力されたパスワードの状態管理
              setFormData({ ...formData, password: e.target.value })
            }
          />
          {/* パスワード表示/非表示ボタン */}
          <button onClick={showPass}><i className="fas fa-eye look"></i></button>
          
        </div>
        <div className="mb-4">
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            minlength="8"
            maxlength="16"
            pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z0-9]{8,16}$"
            title="アルファベットの大文字と小文字、数字の全てを含む８～１６文字（記号、スペースは使用不可）"
            required
            placeholder="パスワード（確認）"
            className="p-2 border rounded input"
            value={formData.confirmPassword}
            onChange={(e) =>
              // 入力された確認用パスワードの状態管理
              setFormData({
                ...formData,
                confirmPassword: e.target.value,
              })
            }
          />
          {/* パスワード表示/非表示ボタン */}
          <button onClick={showPass}><i className="fas fa-eye look"></i></button>
        </div>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded"
        >
          登録
        </button>
      </form>
      <p className="mt-4 text-center">
        すでにアカウントをお持ちの方は
        <button
          // ログイン画面に切替
          onClick={onSwitchView}
          className="text-blue-500 hover:underline"
        >
          ログイン
        </button>
      </p>
    </div>
  );
};
