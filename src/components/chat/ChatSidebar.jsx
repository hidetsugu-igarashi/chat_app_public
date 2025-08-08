// ChatSidebar.jsx
import React, { useEffect, useState } from "react";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

export const ChatSidebar = ({
  respondToFriendRequest,
  respondToGroupRequest,
  selectedChat,
  onSelectChat,
  onShowSettings,
  currentUser,
  deleteGroupChat,
  updateChatTitle,
  fetchGroupList,
  groupList,
  fetchFriendList,
  friendList,
  fetchMessages,
}) => {
  const [Type, setType] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editModeTitle, setEditModeTitle] = useState("");

  // 表示させたい【フレンド or グループ】の状態管理をコントロール
  const activeType = (type) => {
    if (type === "friend") {
      fetchFriendList();
      setType("friend");
    } else {
      fetchGroupList();
      setType("group");
    }
  };

  const handleUpdateChatTitle = async (chat_title, new_chat_title) => {
    try {
      setLoading(true);

      // 1⃣データベースのchat_titleを更新する
      await updateChatTitle(chat_title, new_chat_title);

      // 2⃣↑で更新したデータベースを取得し、画面に反映する
      await fetchGroupList();
    } catch (error) {
      console.error("メッセージ:", error);
      setError("メッセージ");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (chat_title) => {
    setEditModeTitle(chat_title);
    setEditTitle(chat_title);
  };

  const handlEditCancel = async () => {
    setEditModeTitle("");
    await fetchGroupList();
  };

  // Chatを選択してChat内容を取得し、表示
  const handleSelectChat = (friendData) => {
    if (friendData.status === "accepted") {
      onSelectChat({
        id: friendData.id,
        type: "friend",
        friendName: friendData.friend_name,
      });
    }
  };

  const handleSelectGroupChat = (groupData) => {
    if (groupData.status === "accepted") {
      onSelectChat({
        type: "group",
        groupTitle: groupData.chat_title,
      });
    }
  };

  const handleKeyDown = (event, chat_title, new_chat_title) => {
    if (event.key === "Enter" && editTitle.trim()) {
      handleUpdateChatTitle(chat_title, new_chat_title);
      setEditModeTitle(false);
    }
  };

  const handleFriendResponse = async (requestId, response) => {
    try {
      const success = await respondToFriendRequest(requestId, response);
      if (success) {
        // 成功時のみフレンドリストを更新
        await fetchFriendList();
      }
    } catch (error) {
      console.error("フレンド申請の処理でエラー:", error);
      setError(
        error.response?.data?.error || "フレンド申請の処理に失敗しました"
      );
    }
  };

  const handleGroupResponse = async (currentUser, chat_title, response) => {
    try {
      const success = await respondToGroupRequest(
        currentUser,
        chat_title,
        response
      );
      if (success) {
        // 成功時のみグループリストを更新
        await fetchGroupList();
      }
    } catch (error) {
      console.error("グループ申請の処理でエラー:", error);
      setError(
        error.response?.data?.error || "グループ申請の処理に失敗しました"
      );
    }
  };

  // 削除用アラート
  const handleDelete = (chat_title) => {
    console.log(chat_title);
    confirmAlert({
      title: "このグループを削除しますか？",
      //         第2引数
      message: chat_title,
      buttons: [
        {
          label: "はい",
          //                           第1引数
          onClick: () => handleGroupDelete(chat_title),
        },
        {
          label: "いいえ",
          onClick: () => console.log("キャンセルされました"),
        },
      ],
    });
  };

  // 削除＆状態更新
  const handleGroupDelete = async (chat_title) => {
    try {
      const success = await deleteGroupChat(chat_title);
      if (success) {
        // 選択しているchatの状態の更新
        onSelectChat(null);

        // 成功時のみグループリストを更新(状態の更新)
        await fetchGroupList();

        //チャットメッセージの取得と表示(状態更新)
        await fetchMessages();
      }
    } catch (error) {
      console.error("グループ削除の処理でエラー:", error);
      setError(
        error.response?.data?.error || "グループ削除の処理に失敗しました"
      );
    }
  };

  // 最初に自動で実行　フレンドリストを自動で取得
  useEffect(() => {
    activeType("friend");
  }, []);

  return (
    <div className="w-64 bg-white border-r flex flex-col">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-bold text-lg">チャット</h2>
        <button
          onClick={onShowSettings}
          className="text-gray-600 hover:text-gray-900"
        >
          <i className="fas fa-cog"></i>
        </button>
      </div>
      <div className="flex border-b">
        <button
          onClick={() => activeType("friend")}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
        >
          フレンド
        </button>

        <button
          onClick={() => activeType("group")}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-800 transition-colors"
        >
          グループ
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500">読み込み中...</div>
        ) : error ? (
          <div className="p-4 text-center text-red-500">{error}</div>
        ) : friendList.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            フレンドがいません
          </div>
        ) : Type === "friend" ? (
          <div>
            {friendList.map((friend) => (
              <div
                key={friend.id}
                className={`p-3 border-b ${
                  friend.status === "pending"
                    ? "bg-yellow-50"
                    : "cursor-pointer hover:bg-gray-100"
                } ${
                  selectedChat?.id === friend.id
                    ? "bg-green-100 friend_list"
                    : ""
                }`}
                onClick={() =>
                  friend.status === "accepted" && handleSelectChat(friend)
                }
              >
                <div className="font-medium">{friend.friend_name}</div>
                {friend.status === "pending" && friend.is_receiver ? (
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFriendResponse(friend.id, "accept");
                      }}
                      className="bg-green-500 text-white px-2 py-1 rounded text-sm hover:bg-green-600"
                    >
                      承認
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFriendResponse(friend.id, "reject");
                      }}
                      className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                    >
                      拒否
                    </button>
                  </div>
                ) : friend.status === "pending" ? (
                  <div className="text-sm text-yellow-600">承認待ち</div>
                ) : (
                  <div></div>
                )}
              </div>
            ))}
          </div>
        ) : (
          // グループリストの表示
          <div>
            {groupList.map((group) => (
              <div
                key={group.chat_title}
                className={`p-3 border-b ${
                  group.status === "pending"
                    ? "bg-yellow-50"
                    : "cursor-pointer hover:bg-gray-100"
                } ${
                  selectedChat?.groupTitle === group.chat_title
                    ? "bg-green-100 group_list"
                    : ""
                }`}
                onClick={() =>
                  group.status === "accepted" && handleSelectGroupChat(group)
                }
              >
                {editModeTitle === group.chat_title ? (
                  <div>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) =>
                        handleKeyDown(e, group.chat_title, editTitle)
                      }
                      className="bg-white text-black px-2 py-1 rounded"
                    />
                    <button
                      onClick={handlEditCancel}
                      // デザインいい感じのにする
                      className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                    >
                      キャンセル
                    </button>
                  </div>
                ) : (
                  <span>{group.chat_title}</span>
                )}

                {group.role === "admin" ? (
                  <div className="p-1">
                    <button
                      onClick={() => handleEditClick(group.chat_title)}
                      className="text-gray-500 hover:text-gray-700 margin-right_10"
                    >
                      <i className="fas fa-pen p-1"></i>
                    </button>
                    <button
                      onClick={() => handleDelete(group.chat_title)}
                      className="text-red-500 hover:text-red-700 margin-right_10"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                    {/* ！！！！！！！！！！！編集中！！！！！！！！！！！！！！！！！！ */}
                    <button
                      onClick={() => 編集中}
                      className="text-gray-500 hover:text-gray-700 margin-right_10"
                    >
                      <i className="fas fa-user-plus"></i>
                    </button>

                    {/* ！！！！！！！！！！！編集中！！！！！！！！！！！！！！！！！！ */}
                  </div>
                ) : group.status === "pending" ? (
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() =>
                        handleGroupResponse(
                          currentUser,
                          group.chat_title,
                          "accept"
                        )
                      }
                      className="bg-green-500 text-white px-2 py-1 rounded text-sm hover:bg-green-600"
                    >
                      承認
                    </button>
                    <button
                      onClick={() =>
                        handleGroupResponse(
                          currentUser,
                          group.chat_title,
                          "reject"
                        )
                      }
                      className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                    >
                      拒否
                    </button>
                  </div>
                ) : (
                  <div></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
