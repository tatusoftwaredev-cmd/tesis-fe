import React, { useState } from "react";

const AddProductToSupplierModal = ({ isOpen, onClose, supplier, products, onSubmit }) => {
  const [selectedProductId, setSelectedProductId] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedProductId) return;
    onSubmit(supplier.id, selectedProductId);
    setSelectedProductId("");
  };

  if (!isOpen || !supplier) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96">
        <h2 className="text-xl font-semibold mb-4">
          Agregar producto a {supplier.supplier_name}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="border p-2 rounded"
            required
          >
            <option value="">Selecciona un producto</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} - {p.product_name}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Agregar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductToSupplierModal;
