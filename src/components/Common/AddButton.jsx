import React from "react";
import { FiPlus } from "react-icons/fi";

const AddButton = ({ text, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center bg-third-blue border-second-blue border-2 text-white font-calibri px-4 py-2 rounded-lg shadow hover:bg-fourth-blue transition-colors"
    >
      <FiPlus className="mr-2" /> {text}
    </button>
  );
};

export default AddButton;
