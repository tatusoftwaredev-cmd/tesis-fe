import React from "react";
import { FiCheckCircle, FiAlertCircle, FiAlertTriangle, FiInfo, FiX } from "react-icons/fi";

const VARIANT_CONFIG = {
  success: {
    container: "bg-status-success-bg border-status-success text-status-success",
    icon: FiCheckCircle,
  },
  danger: {
    container: "bg-status-danger-bg border-status-danger text-status-danger",
    icon: FiAlertCircle,
  },
  warning: {
    container: "bg-status-warning-bg border-status-warning text-status-warning",
    icon: FiAlertTriangle,
  },
  info: {
    container: "bg-status-info-bg border-status-info text-status-info",
    icon: FiInfo,
  },
};

const AlertBanner = ({
  type = "info",
  message,
  onClose,
  floating = true, // Por defecto flota arriba a la derecha sin mover el layout
  className = "",
}) => {
  if (!message) return null;

  const config = VARIANT_CONFIG[type] || VARIANT_CONFIG.info;
  const Icon = config.icon;

  const positionClasses = floating
    ? "fixed top-5 right-5 z-50 w-full max-w-md shadow-lg animate-fade-in"
    : "w-full shadow-xs";

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border-l-4 font-calibri text-sm font-semibold ${positionClasses} ${config.container} ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <Icon className="text-lg shrink-0" />
        <span>{message}</span>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded hover:bg-black/10 transition-colors cursor-pointer shrink-0"
          aria-label="Cerrar notificación"
        >
          <FiX className="text-base" />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;

