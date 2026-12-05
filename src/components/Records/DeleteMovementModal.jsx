import React from "react";

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const DeleteMovementModal = ({ isOpen, onClose, onConfirm, movement }) => {
  if (!isOpen || !movement) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4 font-calibri">
      <div className="bg-first-white shadow-lg p-6 w-full max-w-md border-second-blue border-2">
        <h3 className="text-xl font-bold mb-3 text-red-700 uppercase">
          Eliminar Movimiento
        </h3>

        <p className="text-base text-gray-800 mb-3">
          ¿Estás seguro de que deseas eliminar este movimiento? Esta acción recalculará los totales del turno y del mes.
        </p>

        <div className="bg-white p-3 rounded border border-gray-300 mb-6 text-sm text-gray-800 space-y-1">
          <p>
            <span className="font-bold">Tipo:</span>{" "}
            <span className={movement.type === "INGRESO" ? "text-blue-700 font-semibold" : "text-red-600 font-semibold"}>
              {movement.type}
            </span>
          </p>
          <p>
            <span className="font-bold">Detalle:</span>{" "}
            {movement.description || "Sin descripción"}
          </p>
          <p>
            <span className="font-bold">Monto:</span> $
            {formatCurrency(movement.amount)}
          </p>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray hover:text-black transition cursor-pointer"
          >
            CANCELAR
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded font-calibri border-second-blue border-2 hover:bg-red-700 transition cursor-pointer"
          >
            ELIMINAR
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteMovementModal;
