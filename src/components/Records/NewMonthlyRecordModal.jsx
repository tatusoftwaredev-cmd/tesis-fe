import React, { useState, useEffect } from "react";

const NewMonthlyRecordModal = ({ isOpen, onClose, onSubmit, existingRecords = [] }) => {
  const getCurrentYearMonth = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const [selectedMonth, setSelectedMonth] = useState(getCurrentYearMonth());
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedMonth(getCurrentYearMonth());
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!selectedMonth) {
      setError("Por favor, selecciona un mes y un año.");
      return;
    }

    const alreadyExists = existingRecords.some(
      (rec) => rec.date && rec.date.startsWith(selectedMonth)
    );

    if (alreadyExists) {
      setError("Ya existe un período contable abierto para ese mes y año.");
      return;
    }

    onSubmit({ date: `${selectedMonth}-01` });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4 font-calibri">
      <div className="bg-first-white shadow-lg p-6 w-full max-w-md border-second-blue border-2">
        <h3 className="text-xl font-bold mb-4 text-black uppercase">
          Abrir Período Mensual
        </h3>

        {error && (
          <div className="mb-3 p-2 bg-red-100 border border-red-500 text-red-800 text-sm rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-black mb-1">
              Seleccione Mes y Año *
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full border border-gray-400 bg-white p-2 rounded text-black focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray hover:text-black transition cursor-pointer"
            >
              CANCELAR
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded font-calibri border-second-blue border-2 hover:bg-green-700 transition cursor-pointer"
            >
              CREAR
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewMonthlyRecordModal;
