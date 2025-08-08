// MessageList.jsx

import React, { useEffect, useState } from "react";

export const MessageList = ({
  messages,
  currentUser,
  onUpdateMessage,
  loading,
  error,
  onHandleDelete,
}) => {
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editText, setEditText] = useState("");

  const handleEditClick = (message) => {
    setEditingMessageId(message.id);
    setEditText(message.message);
  };

  const handleKeyDown = (event, messageId) => {
    if (event.key === "Enter" && editText.trim()) {
      onUpdateMessage(messageId, editText);
      setEditingMessageId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-500">メッセージを読み込み中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }
  console.log(messages);
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="max-w-3xl mx-auto">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`mb-4 ${
              message.user_name === currentUser ? "text-right" : "text-left"
            }`}
          >
            <div
              className={`inline-block p-3 rounded-lg relative group ${
                message.user_name === currentUser
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200"
              }`}
            >
              <div className="text-xs opacity-75 mb-1">{message.user_name}</div>

              {/* メッセージの編集状態を確認 */}
              {editingMessageId === message.id ? (
                <textarea
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault(); // Enterキーによる改行を防ぐ
                      handleKeyDown(e, message.id); // フォーム送信処理を実行
                    }
                  }}
                  autoFocus
                  className="bg-white text-black px-2 py-1 rounded"
                />
              ) : (
                <div>
                  {/* <pre>タグは、改行を表現 */}
                  <pre>{message.message}</pre>
                  {message.edit === "TRUE" && (
                    <div>
                      <span className="edit_message">編集済</span>
                    </div>
                  )}
                </div>
              )}

              {message.user_name === currentUser && (
                <div className="absolute top-1/2 right-[-40px] transform -translate-y-1/2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditClick(message)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <i className="fas fa-pen"></i>
                  </button>
                  <button
                    onClick={() => onHandleDelete(message.id, message.message)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {new Date(message.post_time).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
