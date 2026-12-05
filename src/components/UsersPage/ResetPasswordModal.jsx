import React, { useState } from "react";
import { FiKey, FiCopy, FiCheck, FiMail } from "react-icons/fi";

const ResetPasswordModal = ({ isOpen, user, onClose, onConfirmReset }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resultData, setResultData] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !user) return null;

  const isAdmin = user.role === "ADMIN";

  const handleClose = () => {
    setLoading(false);
    setError("");
    setResultData(null);
    setCopied(false);
    onClose();
  };

  const handleConfirm = async () => {
    setError("");
    try {
      setLoading(true);
      const res = await onConfirmReset(user.id);
      setResultData(res);
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : "No se pudo restablecer la contraseña."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!resultData?.temporary_password) return;
    navigator.clipboard.writeText(resultData.temporary_password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 font-calibri"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 border-t-4 border-amber-500 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-gray-200 pb-3">
          {isAdmin ? (
            <FiMail className="text-xl text-blue-600" />
          ) : (
            <FiKey className="text-xl text-amber-600" />
          )}
          <h3 className="text-xl font-bold text-gray-800">
            {isAdmin
              ? "Enviar Contraseña Temporal por Email"
              : "Reiniciar Contraseña de Empleado"}
          </h3>
        </div>

        {!resultData ? (
          <>
            <p className="text-sm text-gray-600">
              {isAdmin ? (
                <>
                  Se generará una nueva contraseña temporal para el administrador{" "}
                  <span className="font-bold text-gray-900">{user.name}</span> y se
                  enviará al correo{" "}
                  <span className="font-bold text-blue-700">{user.email}</span>.
                </>
              ) : (
                <>
                  Se generará una nueva contraseña temporal para el empleado{" "}
                  <span className="font-bold text-gray-900">{user.name}</span> (
                  <span className="font-semibold">{user.username}</span>). Al iniciar
                  sesión deberá cambiarla obligatoriamente.
                </>
              )}
            </p>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={handleClose}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirm}
                className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? "Procesando..."
                  : isAdmin
                  ? "Generar y Enviar Email"
                  : "Reiniciar Contraseña"}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded p-3.5 text-sm text-emerald-800">
              <p className="font-semibold">{resultData.message}</p>
            </div>

            {resultData.temporary_password && (
              <div className="bg-slate-100 border border-slate-300 rounded p-3.5 space-y-2">
                <p className="text-xs font-bold uppercase text-gray-500">
                  Contraseña Temporal Generada:
                </p>
                <div className="flex items-center justify-between gap-2 bg-white border border-gray-300 rounded px-3 py-2">
                  <span className="font-mono text-lg font-bold tracking-wider text-gray-900">
                    {resultData.temporary_password}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1 rounded bg-second-blue hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <FiCheck /> Copiada
                      </>
                    ) : (
                      <>
                        <FiCopy /> Copiar
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  Entregá esta clave al empleado. Se le pedirá cambiarla al ingresar.
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded bg-second-blue hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordModal;
