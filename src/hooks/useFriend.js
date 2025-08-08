// useFriend.js
import axios from "axios";
import { useState } from "react";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

export const useFriend = () => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const friendRequest = async (current_user, friend_user) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await axios.post("http://127.0.0.1:5000/friend/friend_request", {
        currentUser: current_user,
        friendUser: friend_user,
      });
      setSuccess(true);
      // ポップアップの表示
      
      confirmAlert({
        message: `【${friend_user}】にフレンド申請完了`,
        buttons: [{ label: "OK" }], // クリックするとポップアップが自動で閉じる
      });
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "フレンド申請に失敗しました";
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getFriendList = async (current_user) => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:5000/friend/get_friend_list/${current_user}`
      );
     
      return response.data;
    } catch (error) {
      console.error("フレンドリスト取得に失敗:", error);
      throw error;
    }
  };

  const respondToFriendRequest = async (requestId, response) => {
    setLoading(true);
    setError(null);
    try {
      const result = await axios.post(
        "http://127.0.0.1:5000/friend/respond_friend_request",
        {
          request_id: requestId,
          response: response,
        }
      );

    

      if (result.data.success) {
        setSuccess(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error(
        "フレンド申請への返答に失敗:",
        error.response?.data || error
      );
      const errorMessage =
        error.response?.data?.error || "フレンド申請の処理に失敗しました";
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    friendRequest,
    getFriendList,
    respondToFriendRequest,
    error,
    loading,
    success,
  };
};

// デフォルトエクスポートを追加
export default useFriend;
