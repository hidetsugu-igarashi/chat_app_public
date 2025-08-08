// useChat.js
import { useState, useEffect } from "react";
import axios from "axios";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// チャット関係の処理
export const useChat = (currentUser) => {
  // チャットメッセージの状態管理
  const [messages, setMessages] = useState([]);
  // チャット切替の状態管理
  const [selectedChat, setSelectedChat] = useState(null);
  // チャットメッセージの編集についての状態管理
  const [editingMessage, setEditingMessage] = useState(null);
  //エラーに関する状態管理
  const [error, setError] = useState(null);
  //
  const [loading, setLoading] = useState(false);

  // currentUserが変更されたとき（ログイン/ログアウト時）にチャットデータをクリア
  useEffect(() => {
    setMessages([]);
    setSelectedChat(null);
    setEditingMessage(null);
    setError(null);
  }, [currentUser]);
  // 別のチャットが選択された際にメッセージを更新
  useEffect(() => {
    fetchMessages();
  }, [selectedChat]);

  //チャットメッセージの取得と表示(状態更新)
  const fetchMessages = async () => {
    console.log("fetchMessages");
    console.log(selectedChat);
    if (!selectedChat || !currentUser) return;

    setLoading(true);
    setError(null);
    // フレンドチャットを選択している場合の処理
    try {
      if (selectedChat.type === "friend") {
        const response = await axios.get(
          "http://127.0.0.1:5000/chat/messages",
          {
            params: {
              type: selectedChat.type,
              friend_id: selectedChat.id,
              current_user: currentUser,
            },
          }
        );
        console.log('取得結果')
        console.log(response.data)
        
        // チャットメッセージの状態更新
        setMessages(response.data);
        // グループチャットを選択している場合の処理
      } else if (selectedChat.type === "group") {
        const response = await axios.get(
          "http://127.0.0.1:5000/chat/group_messages",
          {
            params: {
              type: selectedChat.type,
              chat_title: selectedChat.groupTitle,
              current_user: currentUser,
            },
          }
        );
        // チャットメッセージの状態更新
        setMessages(response.data);
      }
      // エラーの状態更新
    } catch (error) {
      console.log('取得エラー');
      console.log('setMessages(null)');
      setMessages([]);
      setError(
        error.response?.data?.message || "メッセージの取得に失敗しました"
      );

    } finally {
      console.log(messages);
      setLoading(false);
    }
  };

  const sendMessage = async (messageData) => {
    // console.log(messageData);〇
    setError(null);
    try {
      if (selectedChat.type === "friend") {
        await axios.post("http://127.0.0.1:5000/chat/add_message", {
          message: messageData.message,
          user_name: currentUser,
          type: selectedChat.type,
          friend_id: selectedChat.id,
          current_user: currentUser,
        });
      } else if (selectedChat.type === "group") {
        await axios.post("http://127.0.0.1:5000/chat/add_group_message", {
          message: messageData.message,
          user_name: currentUser,
          type: selectedChat.type,
          chat_title: selectedChat.groupTitle,
          current_user: currentUser,
        });
      }

      await fetchMessages(); // 最新メッセージを再取得
    } catch (error) {
      setError(
        error.response?.data?.message || "メッセージの送信に失敗しました"
      );
      console.error("メッセージの送信に失敗:", error);
      throw error;
    }
  };

  // chat削除のロジック
  const deleteMessage = async (messageId) => {
    setError(null);

    try {
      await axios.delete(`http://127.0.0.1:5000/chat/messages/${messageId}`);
      await fetchMessages();
    } catch (error) {
      setError(
        error.response?.data?.message || "メッセージの削除に失敗しました"
      );
      console.error("メッセージの削除に失敗:", error);
    }
  };

  // chat削除時の専用アラート
  //                       第1引数　　　　第2引数
  const handleDelete = (messageId, delete_message) => {
    confirmAlert({
      title: "このメッセージを削除しますか？",
      //         第2引数
      message: delete_message,
      buttons: [
        {
          label: "はい",
          //                           第1引数
          onClick: () => deleteMessage(messageId),
        },
        {
          label: "いいえ",
          onClick: () => console.log("キャンセルされました"),
        },
      ],
    });
  };

  const updateMessage = async (messageId, newMessage) => {
    try {
      await axios.put(`http://127.0.0.1:5000/chat/messages/${messageId}`, {
        message: newMessage,
      });

      // メッセージを再取得して更新
      await fetchMessages();
    } catch (error) {
      setError(
        error.response?.data?.message || "メッセージの更新に失敗しました"
      );
      console.error("メッセージの更新に失敗:", error);
    }
  };

  return {
    messages,
    selectedChat,
    setSelectedChat,
    sendMessage,
    updateMessage, // 追加
    editingMessage,
    setEditingMessage,
    error,
    loading,
    handleDelete,
    fetchMessages,
  };
};
