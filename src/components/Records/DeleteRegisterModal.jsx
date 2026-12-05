import React from "react";

const SHIFT_LABELS = {
  MORNING: "Mañana",
  AFTERNOON: "Tarde",
  SUNDAY: "Domingo",
  HOLIDAY: "Feriado",
};

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatShortDate = (dateStr) => {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  return y && m && d ? `${d}/${m}/${y}` : dateStr;
};

const DeleteRegisterModal = ({ isOpen, onClose, onConfirm, register }) => {
  if (!isOpen || !register) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4 font-calibri">
      <div className="bg-first-white shadow-lg p-6 w-full max-w-md border-second-blue border-2">
        <h3 className="text-xl font-bold mb-3 text-red-700 uppercase">
          Eliminar Planilla de Turno
        </h3>

        <p className="text-base text-gray-800 mb-3">
          ¿Estás seguro de que deseas eliminar esta planilla? Se borrarán sus movimientos y se recalcularán los totales del mes.
        </p>

        <div className="bg-white p-3 rounded border border-gray-300 mb-6 text-sm text-gray-800 space-y-1">
          <p>
            <span className="font-bold">Fecha:</span>{" "}
            {formatShortDate(register.register_date)}
          </p>
          <p>
            <span className="font-bold">Turno:</span>{" "}
            {SHIFT_LABELS[register.shift] || register.shift}
          </p>
          <p>
            <span className="font-bold">Ingresos:</span>{" "}
            <span className="text-blue-700 font-semibold">
              ${formatCurrency(register.total_income)}
            </span>
          </p>
          <p>
            <span className="font-bold">Egresos:</span>{" "}
            <span className="text-red-600 font-semibold">
              ${formatCurrency(register.total_outcome)}
            </span>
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

export default DeleteRegisterModal;
