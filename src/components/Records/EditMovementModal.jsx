import React from "react";

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const EditMovementModal = ({ isOpen, onClose, onConfirm, movementData }) => {
  if (!isOpen || !movementData) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4 font-calibri">
      <div className="bg-first-white shadow-lg p-6 w-full max-w-md border-second-blue border-2">
        <h3 className="text-xl font-bold mb-3 text-black uppercase">
          Confirmar Modificación
        </h3>

        <p className="text-base text-gray-800 mb-3">
          ¿Deseas guardar los cambios realizados en este movimiento?
        </p>

        <div className="bg-white p-3 rounded border border-gray-300 mb-6 text-sm text-gray-800 space-y-1">
          <p>
            <span className="font-bold">Nuevo Tipo:</span>{" "}
            <span className={movementData.type === "INGRESO" ? "text-blue-700 font-semibold" : "text-red-600 font-semibold"}>
              {movementData.type}
            </span>
          </p>
          <p>
            <span className="font-bold">Nuevo Detalle:</span>{" "}
            {movementData.description || "Sin descripción"}
          </p>
          <p>
            <span className="font-bold">Nuevo Monto:</span> $
            {formatCurrency(movementData.amount)}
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
            className="px-4 py-2 bg-green-600 text-white rounded font-calibri border-second-blue border-2 hover:bg-green-700 transition cursor-pointer"
          >
            CONFIRMAR
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditMovementModal;
