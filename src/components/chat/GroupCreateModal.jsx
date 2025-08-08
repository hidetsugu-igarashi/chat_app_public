import React, { useState, useEffect } from "react";
import axios from "axios";

export const GroupCreateModal = ({
  onClose,
  currentUser,
  onGroupCreate,
  fetchGroupList,
}) => {
  const [friendList, setFriendList] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [error, setError] = useState("");

  
  const handleSubmit = async () => {
    
    try {
    await onGroupCreate(groupName, currentUser, selectedFriends);
    await fetchGroupList();
    onClose();
      
      

    } catch (error) {
      console.error("重複エラー", error.response.data);
      setError("このグループ名はすでに使用されています");
      return;
    }
  };

  useEffect(() => {
    if (!currentUser) {
      console.error("currentUser が未定義です！");
      return;
    }

    const fetchFriends = async () => {
      try {
        const response = await axios.get(
          `http://127.0.0.1:5000/friend/get_friend_list/${currentUser}`
        );
        
        setFriendList(
          response.data.filter((friend) => friend.status === "accepted")
        );
      } catch (error) {
        console.error("フレンドリスト取得エラー:", error);
      }
    };

    fetchFriends();
  }, [currentUser]);

  const handleCheckboxChange = (friendName) => {
    setSelectedFriends((prevSelected) =>
      prevSelected.includes(friendName)
        ? prevSelected.filter((name) => name !== friendName)
        : [...prevSelected, friendName]
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-96">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">グループ作成</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <input
          type="text"
          placeholder="グループ名を入力してください"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          className="w-full p-2 border rounded mb-4"
        />

        <div className="border p-2 h-40 overflow-y-auto">
          {friendList.length > 0 ? (
            friendList.slice(0, 10).map((friend) => (
              // friend.friend_name friendオブジェクトのfriendの名前を抽出
              <label
                key={friend.friend_name}
                className="flex items-center space-x-2 mb-2"
              >
                <input
                  type="checkbox"
                  checked={selectedFriends.includes(friend.friend_name)}
                  onChange={() => handleCheckboxChange(friend.friend_name)}
                  className="form-checkbox"
                />
                <span>{friend.friend_name}</span>
              </label>
            ))
          ) : (
            <p className="text-gray-500">フレンドがいません</p>
          )}
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        <button
          className="w-full bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors mt-4"
          onClick={handleSubmit}
        >
          グループを作成
        </button>
      </div>
    </div>
  );
};
