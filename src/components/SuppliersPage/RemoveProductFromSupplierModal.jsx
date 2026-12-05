import React from "react";

const RemoveProductFromSupplierModal = ({ isOpen, onClose, supplier, product, onConfirm }) => {
  if (!isOpen || !supplier || !product) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2 font-calibri">
        <h3 className="text-xl font-bold mb-4 text-first-terracota">Quitar Producto</h3>
        <p className="mb-6 text-black">
          ¿Estás seguro de que deseas quitar el producto{" "}
          <strong>{product.product_name}</strong> del proveedor{" "}
          <strong>{supplier.supplier_name}</strong>?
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
            onClick={() => onConfirm(supplier.id, product.id)}
            className="px-4 py-2 bg-first-terracota text-white rounded border-second-blue border-2 hover:bg-second-terracota"
          >
            Sí, quitar
          </button>
        </div>
      </div>
    </div>
  );
};

export default RemoveProductFromSupplierModal;