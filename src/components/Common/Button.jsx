import React from "react";

const VARIANT_CLASSES = {
  main: "bg-main-button hover:bg-main-button-hover text-main-button-text",
  accept: "bg-accept-button hover:bg-accept-button-hover text-accept-button-text",
  cancel: "bg-cancel-button hover:bg-cancel-button-hover text-cancel-button-text",
  danger: "bg-danger-button hover:bg-danger-button-hover text-danger-button-text",
  special: "bg-special-button hover:bg-special-button-hover text-special-button-text",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};

const Button = ({
  children,
  variant = "main",
  size = "md",
  type = "button",
  onClick,
  disabled = false,
  icon: Icon,
  className = "",
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.main
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      {children}
    </button>
  );
};

export default Button;
