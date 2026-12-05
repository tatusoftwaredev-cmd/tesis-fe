import React, { useState, useEffect } from "react";

const EditGroupModal = ({ isOpen, group, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    group_code: "",
    group_name: "",
    group_description: "",
    max_coverage_days: "5",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (group && isOpen) {
      setFormData({
        group_code: group.group_code || "",
        group_name: group.group_name || "",
        group_description: group.group_description || "",
        max_coverage_days:
          group.max_coverage_days != null ? String(group.max_coverage_days) : "5",
      });
      setError("");
    }
  }, [group, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedDays = parseFloat(formData.max_coverage_days);
    if (isNaN(parsedDays) || parsedDays <= 0) {
      setError("Los días de cobertura deben ser mayores a 0.");
      return;
    }

    onSubmit({
      group_code: formData.group_code,
      group_name: formData.group_name,
      group_description: formData.group_description,
      max_coverage_days: parsedDays,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-black">Editar Grupo</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="group_code"
            value={formData.group_code}
            onChange={handleChange}
            placeholder="Código"
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          />

          <input
            type="text"
            name="group_name"
            value={formData.group_name}
            onChange={handleChange}
            placeholder="Nombre"
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 font-calibri">
              Días máx. de cobertura / caducidad
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              name="max_coverage_days"
              value={formData.max_coverage_days}
              onChange={handleChange}
              placeholder="Ej: 5"
              className="w-full border px-3 py-2 bg-slate-200 font-calibri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 font-calibri">
              Descripción
            </label>
            <textarea
              name="group_description"
              value={formData.group_description}
              onChange={handleChange}
              className="w-full h-24 p-2 border bg-slate-200 font-calibri"
              placeholder="Ingrese una descripción..."
            />
          </div>

          {error && <p className="text-red-600 text-sm font-calibri">{error}</p>}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-third-blue text-white rounded font-calibri border-second-blue border-2 hover:bg-fourth-blue"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditGroupModal;