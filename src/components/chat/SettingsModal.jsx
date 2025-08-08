// SettingsModal.jsx

import React from 'react'; 

export const SettingsModal = ({ username, onClose, onLogout }) => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-6 w-96">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">設定</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ユーザー名
              </label>
              <input
                type="text"
                className="w-full p-2 border rounded-lg"
                value={username}
                disabled
              />
            </div>
            <button
              onClick={onLogout}
              className="w-full bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              ログアウト
            </button>
          </div>
        </div>
      </div>
    );
  };