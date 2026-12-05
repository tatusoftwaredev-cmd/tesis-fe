import React, { useState, useEffect } from "react";
import { updateProfile, changePassword } from "../../api/services/authService";

const UserProfileModal = ({
  isOpen,
  initialTab = "profile",
  user,
  onClose,
  onUserUpdated,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [identifier, setIdentifier] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    setActiveTab(initialTab);
    setError("");
    setSuccessMsg("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    if (user) {
      setName(user.name || "");
      setPhoneNumber(user.phone_number || "");
      setIdentifier(
        user.role === "ADMIN" ? user.email || "" : user.username || ""
      );
    }
  }, [isOpen, initialTab, user]);

  if (!isOpen || !user) return null;

  const isAdmin = user.role === "ADMIN";

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const payload = {
      name: name.trim(),
      phone_number: phoneNumber.trim(),
      ...(isAdmin ? { email: identifier.trim() } : { username: identifier.trim() }),
    };

    try {
      setLoading(true);
      const res = await updateProfile(payload);
      if (res.user && onUserUpdated) {
        onUserUpdated(res.user);
      }
      setSuccessMsg("Tus datos se actualizaron correctamente.");
    } catch (err) {
      setError(typeof err === "string" ? err : "No se pudo actualizar el perfil.");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (newPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }

    try {
      setLoading(true);
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMsg("Tu contraseña se actualizó correctamente.");
    } catch (err) {
      setError(typeof err === "string" ? err : "No se pudo cambiar la contraseña.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 font-calibri"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 border-t-4 border-second-blue space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Mi Cuenta</h3>
            <p className="text-xs text-gray-500">
              Rol actual: <span className="font-bold">{user.role}</span>
            </p>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-lg text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setActiveTab("profile");
                setError("");
                setSuccessMsg("");
              }}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === "profile"
                  ? "bg-white text-second-blue shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Mis Datos
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("password");
                setError("");
                setSuccessMsg("");
              }}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === "password"
                  ? "bg-white text-second-blue shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Contraseña
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </p>
        )}

        {successMsg && (
          <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-3 py-2 font-semibold">
            {successMsg}
          </p>
        )}

        {activeTab === "profile" ? (
          <form onSubmit={handleSaveProfile} className="space-y-3 text-sm">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Nombre completo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {isAdmin ? "Correo electrónico" : "Nombre de usuario"}
              </label>
              <input
                type={isAdmin ? "email" : "text"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Teléfono
              </label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded bg-second-blue hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? "Guardando..." : "Guardar Cambios"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSavePassword} className="space-y-3 text-sm">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Contraseña actual
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Nueva contraseña
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Confirmar nueva contraseña
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? "Actualizando..." : "Actualizar Contraseña"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default UserProfileModal;
