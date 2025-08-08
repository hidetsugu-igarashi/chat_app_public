// src/hooks/useAuth.js
import { useState } from 'react';
import axios from "axios";

// ログイン確認時の処理
export const login = async (username, password) => {
  try {
    const response = await axios.post("http://localhost:5000/auth/login", {
      username,
      password,
    });
    return response.data; // ログイン成功データを返す
  } catch (error) {
    console.error("Login error:", error.response.data);
    throw error.response.data; // エラーメッセージを呼び出し元に渡す
  }
};

/**
 * 認証関連の状態管理とロジックを提供するカスタムフック
 * @returns {Object} 認証関連の状態と関数
 */
export const useAuth = () => {
  // isAuthenticatedがtrueだったらログイン画面、falseならメイン画面を表示
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [authView, setAuthView] = useState('login');

  const login = (credentials) => {
    console.debug('ログイン試行:', credentials.username);
    if (credentials.username && credentials.password) {
      setCurrentUser(credentials.username);
      setIsAuthenticated(true);
      return { success: true };
    }
    return { success: false, error: 'ログインに失敗しました' };
  };

  const signup = (userData) => {
    console.debug('サインアップ試行:', userData.username);
    if (userData.username && userData.password === userData.confirmPassword) {
      setCurrentUser(userData.username);
      setIsAuthenticated(true);
      return { success: true };
    }
    return { success: false, error: 'サインアップに失敗しました' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser('');
    setAuthView('login');
  };

  return {
    isAuthenticated,
    currentUser,
    login,
    signup,
    logout,
    authView,
    setAuthView
  };
};
