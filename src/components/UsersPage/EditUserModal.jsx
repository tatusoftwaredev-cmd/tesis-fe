import React, { useState, useEffect } from "react";

const EditUserModal = ({ isOpen, user, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: "",
    phone_number: "",
    role: "EMPL",
    email: "",
    username: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone_number: user.phone_number || "",
        role: user.role || "EMPL",
        email: user.email || "",
        username: user.username || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name.trim(),
      phone_number: formData.phone_number.trim(),
      role: formData.role,
    };

    if (formData.role === "ADMIN") {
      payload.email = formData.email.trim();
    } else {
      payload.username = formData.username.trim();
    }

    try {
      setSubmitting(true);
      await onSubmit(payload);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 font-calibri"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 border-t-4 border-second-blue space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-gray-200 pb-3">
          <h3 className="text-xl font-bold text-gray-800">Editar Usuario</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Modifica los datos de contacto o el rol del usuario.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Teléfono</label>
            <input
              type="text"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Rol</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50 focus:outline-none focus:border-second-blue"
              required
            >
              <option value="ADMIN">ADMIN (Administrador)</option>
              <option value="EMPL">EMPL (Empleado)</option>
            </select>
          </div>

          {formData.role === "ADMIN" ? (
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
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
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-second-blue"
                required
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded bg-second-blue hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
