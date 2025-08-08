// FriendRequestModal.jsx
import React, { useState } from "react";

export const FriendRequestModal = ({
  onClose,
  currentUser,
  onFriendRequest,
  fetchFriendList,
}) => {
  const [friendUser, setFriendUser] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!friendUser.trim()) {
      setError("ユーザー名を入力してください");
      return;
    }

    setLoading(true);

    try {
      await onFriendRequest(currentUser, friendUser);
      await fetchFriendList();
      setSuccess(true);

      onClose();
    } catch (error) {
      setError("フレンド申請に失敗しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-96">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">フレンド申請</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <input
                value={friendUser}
                onChange={(e) => setFriendUser(e.target.value)}
                type="text"
                placeholder="ユーザー名を入力してください"
                className="w-full p-2 border rounded"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                <p>フレンド申請が完了しました</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors disabled:bg-blue-300"
            >
              {loading ? "送信中..." : "フレンド申請"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
