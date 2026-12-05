import React, { useState, useEffect } from "react";

const EditSupplierModal = ({ isOpen, onClose, supplier, onSubmit }) => {
  const [formData, setFormData] = useState({
    supplier_name: "",
    supplier_email: "",
    phone_number: "",
  });

  useEffect(() => {
    if (supplier && isOpen) {
      setFormData({
        supplier_name: supplier.supplier_name || "",
        supplier_email: supplier.supplier_email || "",
        phone_number: supplier.phone_number || "",
      });
    }
  }, [supplier, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(supplier.id, formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2 font-calibri">
        <h2 className="text-xl font-bold mb-4 text-black">Editar Proveedor</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="supplier_name"
            placeholder="Nombre"
            value={formData.supplier_name}
            onChange={handleChange}
            className="w-full border px-3 py-2 bg-slate-200 text-black"
            required
          />
          <input
            type="email"
            name="supplier_email"
            placeholder="Correo"
            value={formData.supplier_email}
            onChange={handleChange}
            className="w-full border px-3 py-2 bg-slate-200 text-black"
            required
          />
          <input
            type="text"
            name="phone_number"
            placeholder="Teléfono"
            value={formData.phone_number}
            onChange={handleChange}
            className="w-full border px-3 py-2 bg-slate-200 text-black"
            required
          />
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-second-gray rounded text-white border-second-blue border-2 hover:bg-third-gray"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-third-blue text-white rounded border-second-blue border-2 hover:bg-fourth-blue"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSupplierModal;