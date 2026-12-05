import React from "react";

const DeleteStockModal = ({ isOpen, stock, onClose, onConfirm }) => {
  if (!isOpen || !stock) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-first-terracota">
          Eliminar Existencia
        </h3>
        <p className="mb-6 font-calibri">
          ¿Estás seguro que deseas eliminar la existencia del producto{" "}
          <span className="font-semibold">{stock.product?.name}</span>?
        </p>
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray"
          >
            NO
          </button>
          <button
            type="button"
            onClick={() => onConfirm(stock.id)}
            className="px-4 py-2 bg-first-terracota text-white rounded font-calibri border-second-blue border-2 hover:bg-second-terracota"
          >
            Sí
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteStockModal;
