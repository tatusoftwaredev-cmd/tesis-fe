import React, { useState, useEffect } from "react";

const NewRegisterModal = ({ isOpen, onClose, onSubmit, monthDate }) => {
  const [registerDate, setRegisterDate] = useState("");
  const [shift, setShift] = useState("MORNING");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setError("");
      setShift("MORNING");

      const todayStr = new Date().toISOString().split("T");
      if (monthDate && todayStr.startsWith(monthDate.slice(0, 7))) {
        setRegisterDate(todayStr);
      } else if (monthDate) {
        setRegisterDate(`${monthDate.slice(0, 7)}-01`);
      } else {
        setRegisterDate(todayStr);
      }
    }
  }, [isOpen, monthDate]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!registerDate || !shift) {
      setError("Por favor, completa todos los campos obligatorios.");
      return;
    }

    onSubmit({
      register_date: registerDate,
      shift,
      total_income: 0.0,
      total_outcome: 0.0,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4 font-calibri">
      <div className="bg-first-white shadow-lg p-6 w-full max-w-md border-second-blue border-2">
        <h3 className="text-xl font-bold mb-4 text-black uppercase">
          Nueva Planilla / Turno
        </h3>

        {error && (
          <div className="mb-3 p-2 bg-red-100 border border-red-500 text-red-800 text-sm rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-black mb-1">
              Fecha del Registro *
            </label>
            <input
              type="date"
              value={registerDate}
              onChange={(e) => setRegisterDate(e.target.value)}
              className="w-full border border-gray-400 bg-white p-2 rounded text-black focus:outline-none focus:border-second-blue"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-black mb-1">
              Turno / Jornada *
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full border border-gray-400 bg-white p-2 rounded text-black focus:outline-none focus:border-second-blue"
              required
            >
              <option value="MORNING">Mañana</option>
              <option value="AFTERNOON">Tarde</option>
              <option value="SUNDAY">Domingo</option>
              <option value="HOLIDAY">Feriado</option>
            </select>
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

export default NewRegisterModal;
