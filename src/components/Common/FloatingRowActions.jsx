import React from "react";
import { FiSave, FiTrash } from "react-icons/fi";

const FloatingRowActions = ({ onSave, onDelete, disabled }) => {
  return (
    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 flex items-center space-x-2 bg-white border border-gray-200 shadow-md rounded-lg p-1.5 z-20 whitespace-nowrap">
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onSave();
        }}
        className="flex items-center text-green-600 hover:text-green-800 disabled:opacity-50 text-sm font-medium px-2.5 py-1 rounded hover:bg-green-50 transition-colors"
      >
        <FiSave className="text-3xl text-third-blue" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="flex items-center text-red-600 hover:text-red-800 text-sm font-medium px-2.5 py-1 rounded hover:bg-red-50 transition-colors"
      >
        <FiTrash className="text-3xl text-second-terracota" />
      </button>
    </div>
  );
};

export default FloatingRowActions;