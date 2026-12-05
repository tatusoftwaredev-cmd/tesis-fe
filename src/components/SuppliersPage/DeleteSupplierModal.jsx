import React from "react";

const DeleteSupplierModal = ({ isOpen, onClose, supplier, onConfirm }) => {
  if (!isOpen || !supplier) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2 font-calibri">
        <h3 className="text-xl font-bold mb-4 text-first-terracota">Eliminar Proveedor</h3>
        <p className="mb-6 text-black">
          ¿Estás seguro de que deseas eliminar al proveedor{" "}
          <span className="font-semibold">{supplier.supplier_name}</span>?
        </p>
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-second-gray rounded text-white border-second-blue border-2 hover:bg-third-gray"
          >
            No
          </button>
          <button
            type="button"
            onClick={() => onConfirm(supplier.id)}
            className="px-4 py-2 bg-first-terracota text-white rounded border-second-blue border-2 hover:bg-second-terracota"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteSupplierModal;