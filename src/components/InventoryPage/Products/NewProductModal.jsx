import React, { useState } from "react";

const NewProductModal = ({ isOpen, onClose, onSubmit, groups }) => {
  const [error, setError] = useState("");
  const [format, setFormat] = useState("");
  const [group_id, setGroup] = useState("");
    
  const handleClose = () => {
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.target);
    const newProduct = {
        code: formData.get("code"),
        product_name: formData.get("product_name"),
        format: formData.get("format"),
        group_id: formData.get("group_id")
    };

    onSubmit(newProduct);
    handleClose();
  };

    const formatOptions = [
    { label: "Unidades", value: "UNITS" },
    { label: "Kilos", value: "KILOS" },
    { label: "Bulto x Kilos", value: "BUNDLE_KILOS" },
    { label: "Bulto x Unidades", value: "BUNDLE_UNITS" },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-black">Nuevo Producto</h3>
        <form onSubmit={handleSubmit} className="space-y-4">

            {/* Codigo */}
            <input
                type="text"
                name="code"
                placeholder="Codigo"
                className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                required
            />

            {/* Nombre */}
            <input
                type="text"
                name="product_name"
                placeholder="Nombre del Producto"
                className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                required
            />

            {/* Select de formato */}
          <label className="block text-sm font-medium text-black mb-2 font-calibri">
            Formato
          </label>
          <select
            name="format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          >
            <option value="">Seleccione un formato...</option>
            {formatOptions.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          {/* Select de grupos */}
          <label className="block text-sm font-medium text-black mb-2 font-calibri">
            Grupo
          </label>
          <select
            name="group_id"
            value={group_id}
            onChange={(e) => setGroup(e.target.value)}
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          >
            <option value="">Seleccione un grupo...</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.group_name}
              </option>
            ))}
          </select>

          {error && <p className="text-red-600 text-sm">{error}</p>}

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

export default NewProductModal;
