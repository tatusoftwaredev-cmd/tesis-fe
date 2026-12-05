import React, { useState } from "react";

const NewUserModal = ({ isOpen, onClose, onSubmit }) => {
  const [role, setRole] = useState("EMPL");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setRole("EMPL");
    setName("");
    setPhoneNumber("");
    setEmail("");
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const newUser = {
      name: name.trim(),
      role,
      password,
      phone_number: phoneNumber.trim(),
      ...(role === "ADMIN"
        ? { email: email.trim() }
        : { username: username.trim() }),
    };

    try {
      setSubmitting(true);
      await onSubmit(newUser);
      handleClose();
    } catch (err) {
      setError(typeof err === "string" ? err : "No se pudo crear el usuario.");
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 font-calibri"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 border-t-4 border-second-blue space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-gray-200 pb-3">
          <h3 className="text-xl font-bold text-gray-800">Nuevo Usuario</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Completa los datos para registrar un administrador o empleado.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 focus:outline-none focus:border-second-blue"
              required
            >
              <option value="EMPL">EMPL (Empleado)</option>
              <option value="ADMIN">ADMIN (Administrador)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Juan Pérez"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Teléfono</label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Ej. 3624000000"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          {role === "ADMIN" ? (
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ejemplo.com"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>
          ) : (
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Nombre de usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. jperez"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Contraseña inicial
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Confirmar contraseña
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={handleClose}
              className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded bg-second-blue hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Creando..." : "Crear Usuario"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewUserModal;
