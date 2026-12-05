import React from "react";

const BADGE_VARIANTS = {
  success: "bg-status-success-bg text-status-success border-status-success/25",
  danger: "bg-status-danger-bg text-status-danger border-status-danger/25",
  warning: "bg-status-warning-bg text-status-warning border-status-warning/25",
  info: "bg-status-info-bg text-status-info border-status-info/25",
  neutral: "bg-surface-subtle text-text-secondary border-surface-border",
};

const Badge = ({ children, variant = "info", className = "" }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.info
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
