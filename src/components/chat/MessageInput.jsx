// MessageInput.jsx

import React, { useState } from "react";

export const MessageInput = ({ onSendMessage, editingMessage }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;
    // console.log(newMessage);〇

    setSending(true);
    setError(null);
    try {
      await onSendMessage({
        message: newMessage,
      });
      setNewMessage("");
      // console.log(newMessage);〇
    } catch (error) {
      setError("メッセージの送信に失敗しました。もう一度お試しください。");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white border-t p-4">
      {error && (
        <div className="max-w-3xl mx-auto mb-2 text-red-500 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-2">
        <textarea
          type="text"
          placeholder={
            editingMessage ? "メッセージを編集..." : "メッセージを入力..."
          }
          className="flex-1 p-2 border rounded-lg focus:outline-none focus:border-blue-500"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          disabled={sending}
          // EnterでhandleSubmitを実行、Shift+Enterで改行
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault(); // Enterキーによる改行を防ぐ
              handleSubmit(e); // フォーム送信処理を実行
            }
          }}
        />
        <button
          type="submit"
          className={`px-6 py-2 rounded-lg transition-colors ${
            sending
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-500 hover:bg-blue-600 text-white"
          }`}
          disabled={sending}
        >
          {sending ? "送信中..." : editingMessage ? "更新" : "送信"}
        </button>
      </form>
    </div>
  );
};
