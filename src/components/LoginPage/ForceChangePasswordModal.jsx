import React, { useState } from "react";
import { changePassword } from "../../api/services/authService";

const ForceChangePasswordModal = ({
  isOpen,
  tempPassword,
  userName,
  onSuccess,
  onCancel,
}) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (newPassword === tempPassword) {
      setError("La nueva contraseña debe ser diferente a la temporal.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setLoading(true);
      await changePassword(tempPassword, newPassword);
      setNewPassword("");
      setConfirmPassword("");
      onSuccess();
    } catch (err) {
      setError(typeof err === "string" ? err : "No se pudo actualizar la contraseña.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 font-calibri">
      <div className="bg-first-white w-full max-w-md p-6 border-2 border-second-blue shadow-xl rounded-lg space-y-4">
        <div className="border-b border-gray-200 pb-3">
          <h3 className="text-xl font-bold text-gray-900">
            Cambio Obligatorio de Contraseña
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Hola <span className="font-semibold">{userName}</span>, ingresaste con una
            contraseña temporal. Por seguridad, debes definir tu nueva contraseña para
            continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Nueva contraseña
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full border border-gray-300 rounded bg-slate-100 px-3 py-2 text-sm focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Confirmar nueva contraseña
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite tu nueva contraseña"
              className="w-full border border-gray-300 rounded bg-slate-100 px-3 py-2 text-sm focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-first-terracota hover:bg-second-terracota text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {loading ? "Guardando..." : "Guardar y Entrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForceChangePasswordModal;
