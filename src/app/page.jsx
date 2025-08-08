// page.jsx

// 各種コンポーネント
"use client";
import React, { useState } from "react";
import { LoginForm } from "../components/auth/LoginForm";
import { SignupForm } from "../components/auth/SignupForm";
import { ChatSidebar } from "../components/chat/ChatSidebar";
import { MessageList } from "../components/chat/MessageList";
import { MessageInput } from "../components/chat/MessageInput";
import { SettingsModal } from "../components/chat/SettingsModal";
import { FriendRequestModal } from "../components/chat/FriendRequestModal";
import { GroupCreateModal } from "../components/chat/GroupCreateModal";
import { GroupAddUserModal } from "../components/chat/GroupAddUserModal";
import { useAuth } from "../hooks/useAuth";
import { useChat } from "../hooks/useChat";
import { useFriend } from "../hooks/useFriend";
import { useGroup } from "../hooks/useGroup";

// メインコンポーネント
function MainComponent() {
  //認証関係
  const {
    isAuthenticated,
    currentUser,
    login,
    signup,
    logout,
    authView,
    setAuthView,
  } = useAuth();
  //チャット関係
  const {
    messages,
    selectedChat,
    setSelectedChat,
    sendMessage,
    updateMessage,
    handleDelete,
    fetchMessages,
  } = useChat(currentUser);
  //フレンド関係
  const { friendRequest, getFriendList, respondToFriendRequest } = useFriend();
  //グループ関係
  const {
    groupCreate,
    getGroupList,
    respondToGroupRequest,
    deleteGroupChat,
    updateChatTitle,
  } = useGroup();
  // 設定の状態管理
  const [showSettings, setShowSettings] = useState(false);
  // フレンド申請モーダルの状態管理
  const [showFriendRequest, setShowFriendRequest] = useState(false);
  // グループ作成モーダルの状態管理
  const [showGroupCreate, setShowGroupCreate] = useState(false);

  // グループリストの状態管理
  const [groupList, setGroupList] = useState([]);
  // グループリストの取得
  const fetchGroupList = async () => {
    const updatedGroupList = await getGroupList(currentUser);
    // グループリストの状態管理更新
    setGroupList(updatedGroupList);
  };
  // フレンドリストの状態管理
  const [friendList, setFriendList] = useState([]);

  // フレンドリストの取得
  const fetchFriendList = async () => {
    const friends = await getFriendList(currentUser);
    // フレンドリストの状態管理更新
    setFriendList(friends);
  };

  // isAuthenticatedがtrueならログイン画面を表示
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
          {authView === "login" ? (
            <LoginForm
              onLogin={login}
              // アカウント登録画面に切替
              onSwitchView={() => setAuthView("signup")}
            />
          ) : (
            <SignupForm
              onSignup={signup}
              // ログイン画面に切替
              onSwitchView={() => setAuthView("login")}
            />
          )}
        </div>
      </div>
    );
  }
  // isAuthenticatedがfalseならメイン画面を表示
  return (
    <div className="flex h-screen bg-gray-100">
      {/*サイドバー関係*/}
      <ChatSidebar
        respondToFriendRequest={respondToFriendRequest}
        respondToGroupRequest={respondToGroupRequest}
        getFriendList={getFriendList}
        currentUser={currentUser}
        selectedChat={selectedChat}
        onSelectChat={setSelectedChat}
        onShowSettings={() => setShowSettings(true)}
        getGroupList={getGroupList}
        deleteGroupChat={deleteGroupChat}
        updateChatTitle={updateChatTitle}
        fetchGroupList={fetchGroupList} // グループリストの更新関数を渡す
        groupList={groupList} // グループリストを渡す
        fetchFriendList={fetchFriendList} // フレンドリストの更新関数を渡す
        friendList={friendList} // フレンドリストを渡す
        fetchMessages={fetchMessages} //チャットメッセージの取得と表示(状態更新)
      />
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFriendRequest(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              フレンド申請
            </button>
            <button
              onClick={() => setShowGroupCreate(true)}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              グループ作成
            </button>
            <div className="text-sm text-gray-500">
              {currentUser}としてログイン中
            </div>
            <button
              onClick={logout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              ログアウト
            </button>
          </div>
        </div>

        {/*チャット画面  */}
        <MessageList
          messages={messages}
          currentUser={currentUser}
          onUpdateMessage={updateMessage}
          onHandleDelete={handleDelete}
        />

        {/* チャット入力 */}
        <MessageInput onSendMessage={sendMessage} />
      </div>
      {showSettings && (
        // 設定モーダル
        <SettingsModal
          username={currentUser}
          onClose={() => setShowSettings(false)}
          onLogout={logout}
        />
      )}
      {/* フレンド申請モーダル */}
      {showFriendRequest && (
        <FriendRequestModal
          onFriendRequest={friendRequest}
          currentUser={currentUser}
          onClose={() => setShowFriendRequest(false)}
          fetchFriendList={fetchFriendList}
        />
      )}
      {/* グループ作成モーダル */}
      {showGroupCreate && (
        <GroupCreateModal
          onClose={() => setShowGroupCreate(false)}
          currentUser={currentUser}
          onGroupCreate={groupCreate}
          fetchGroupList={fetchGroupList}
        />
      )}
      {/*＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝編集中！＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝ */}
      {/* グループのユーザー追加モーダル */}
      {false && <GroupAddUserModal />}
      {/*＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝編集中！＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝＝ */}
    </div>
  );
}

export default MainComponent;
