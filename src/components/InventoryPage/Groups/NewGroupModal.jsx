import React, { useState } from "react";

const NewGroupModal = ({ isOpen, onClose, onSubmit }) => {
  const [group_description, setDescription] = useState("");
  const [maxCoverageDays, setMaxCoverageDays] = useState("5");
  const [error, setError] = useState("");

  const handleClose = () => {
    setDescription("");
    setMaxCoverageDays("5");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const parsedDays = parseFloat(maxCoverageDays);
    if (isNaN(parsedDays) || parsedDays <= 0) {
      setError("Los días de cobertura deben ser mayores a 0.");
      return;
    }

    const formData = new FormData(e.target);
    const newGroup = {
      group_code: formData.get("group_code"),
      group_name: formData.get("group_name"),
      group_description: group_description.trim() === "" ? "-" : group_description,
      max_coverage_days: parsedDays,
    };

    onSubmit(newGroup);
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-black">Nuevo Grupo</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="group_code"
            placeholder="Código"
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          />

          <input
            type="text"
            name="group_name"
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
              value={maxCoverageDays}
              onChange={(e) => setMaxCoverageDays(e.target.value)}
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
              value={group_description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-24 p-2 border bg-slate-200 font-calibri"
              placeholder="Ingrese una descripción..."
            />
          </div>

          {error && <p className="text-red-600 text-sm font-calibri">{error}</p>}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-third-blue text-white rounded font-calibri border-second-blue border-2 hover:bg-fourth-blue"
            >
              Crear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewGroupModal;

