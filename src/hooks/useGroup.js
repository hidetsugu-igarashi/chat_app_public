// useGroup.js

import axios from "axios";
import { useState } from "react";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

export const useGroup = () => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // グループを作成
  const groupCreate = async (group_name, currentUser, selected_friends) => {
   
    setLoading(true);
    setError(null);
    setSuccess(false);

    
    try {
     
      await axios.post("http://127.0.0.1:5000/group/create", {
        group_name: group_name,
        currentUser: currentUser,
        selected_friends: selected_friends,
      });
      setSuccess(true);
      // ポップアップの表示
      confirmAlert({
        message: `グループ【${group_name}】が作成されました`,
        buttons: [{ label: "OK" }], // クリックするとポップアップが自動で閉じる
      });
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "グループ作成を失敗しました";
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getGroupList = async (current_user) => {
    
    try {
      
      const response = await axios.get(
        `http://127.0.0.1:5000/group/getGroupList/${current_user}`
      );

     

      return response.data;
    } catch (error) {
      console.error("グループリスト取得に失敗:", error);
      throw error;
    }
  };

  const respondToGroupRequest = async (currentUser, chat_title, response) => {
    
    setLoading(true);
    setError(null);

    try {
     
      const result = await axios.post(
        "http://127.0.0.1:5000/group/respond_group_request",
        {
          currentUser: currentUser,
          chat_title: chat_title,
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
        "グループ申請への返答に失敗:",
        error.response?.data || error
      );
      const errorMessage =
        error.response?.data?.error || "グループ申請の処理に失敗しました";
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteGroupChat = async (chat_title) => {
    setError(null);
    
    // chat_titleが特殊文字を含む場合、pythonに正しく渡せないので、
    // 【encodeURIComponent】でエンコードしてから渡す
    const encodedTitle = encodeURIComponent(chat_title); 
    console.log(encodedTitle);
    try {
      await axios.delete(
        `http://127.0.0.1:5000/group/delete_group/${encodedTitle}`
      );
      return true;
    } catch (error) {
      setError(
        error.response?.data?.chat_title || "GroupChatの削除に失敗しました"
      );
      console.error("GroupChatの削除に失敗:", error);
    }
  };

  const updateChatTitle = async (chat_title, new_chat_title) => {
 
    try {
      await axios.put(
        `http://127.0.0.1:5000/group/update_group/${chat_title}/${new_chat_title}`,
        {
          message: new_chat_title,
        }
      );
    } catch (error) {
      setError(
        error.response?.data?.message || "メッセージの更新に失敗しました"
      );
      console.error("メッセージの更新に失敗:", error);
    }
  };

  return {
    groupCreate,
    getGroupList,
    respondToGroupRequest,
    deleteGroupChat,
    updateChatTitle,
  };
};

// デフォルトエクスポートを追加
export default useGroup;
