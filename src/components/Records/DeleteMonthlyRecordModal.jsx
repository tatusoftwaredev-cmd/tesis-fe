import React, { useState } from "react";

const formatMonthTitle = (dateStr) => {
  if (!dateStr) return "Sin fecha";
  const [year, month] = dateStr.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  const formatted = date.toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const DeleteMonthlyRecordModal = ({
  isOpen,
  onClose,
  onConfirm,
  monthlyRecord,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !monthlyRecord) return null;

  const registersCount = (monthlyRecord.registers || []).length;
  const totalIncome = Number(monthlyRecord.total_income || 0);
  const totalOutcome = Number(monthlyRecord.total_outcome || 0);

  const handleConfirm = async () => {
    try {
      setIsDeleting(true);
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-calibri"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-gray-200 pb-3">
          <h2 className="text-xl font-bold text-red-600">
            Eliminar Período Mensual
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            ¿Estás seguro de que deseas eliminar este período mensual? Esta acción
            eliminará también todas sus planillas de turno y movimientos asociados.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded p-3.5 space-y-1.5 text-sm">
          <p className="text-gray-800">
            <span className="font-bold">Período:</span>{" "}
            {formatMonthTitle(monthlyRecord.date)}
          </p>
          <p className="text-gray-800">
            <span className="font-bold">Planillas incluidas:</span>{" "}
            {registersCount}
          </p>
          <p className="text-blue-700">
            <span className="font-bold">Ingresos totales:</span> $
            {formatCurrency(totalIncome)}
          </p>
          <p className="text-red-600">
            <span className="font-bold">Egresos totales:</span> $
            {formatCurrency(totalOutcome)}
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? "Eliminando..." : "Eliminar Período"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteMonthlyRecordModal;
