import React from "react";

const Button = ({ text, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="px-6 py-2 bg-first-terracota border-4 border-solid border-slate-950 text-white font-semibold rounded-lg shadow-md hover:bg-second-terracota transition"
    >
      {text}
    </button>
  );
};

export default Button;
