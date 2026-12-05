import React from "react";

const InputA = ({ type = "text", placeholder, value, onChange }) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="mb-4 p-2 border rounded w-full focus:outline-none focus:ring-2 focus:ring-green-500"
    />
  );
};

export default InputA;
