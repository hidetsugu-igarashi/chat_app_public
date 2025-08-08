import React from "react";

export const GroupAddUserModal = () => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-96">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">グループ作成</h3>
        </div>
      </div>
    </div>
  );
};
