import React, { useState, useEffect } from "react";

const EditProductModal = ({ isOpen, product, groups, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    code: "",
    product_name: "",
    group_id: "",
    format: ""
  });

  useEffect(() => {
    if (product && isOpen) {
      setFormData({
        code: product.code || "",
        product_name: product.product_name || "",
        group_id: product.group?.id || "",
        format: product.format
      });
    }
  }, [product]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let payload = {
      code: formData.code,
      product_name: formData.product_name,
      group_id: formData.group_id,
      format: formData.format
    };

    onSubmit(payload);
  };

  const formatOptions = [
    { label: "Unidades", value: "UNITS" },
    { label: "Kilos", value: "KILOS" },
    { label: "Bulto x Kilos", value: "BUNDLE_KILOS" },
    { label: "Bulto x Unidades", value: "BUNDLE_UNITS" },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80  flex justify-center items-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-black">Editar Producto</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="Codigo"
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          />

          <input
            type="text"
            name="product_name"
            value={formData.product_name}
            onChange={handleChange}
            placeholder="Nombre"
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          />

            {/* Select de formato */}
          <label className="block text-sm font-medium text-black mb-2 font-calibri">
            Formato
          </label>
          <select
            name="format"
            value={formData.format}
            onChange={handleChange}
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
            value={formData.group_id}
            onChange={handleChange}
            className="w-full border px-3 py-2 bg-slate-200 font-calibri2"
            required
          >
            <option value="">Seleccione un grupo...</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.group_name}
              </option>
            ))}
          </select>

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

export default EditProductModal;