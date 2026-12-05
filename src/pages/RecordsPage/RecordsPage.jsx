import React, { useState, useEffect, useMemo } from "react";
import MainLayout from "../../components/Common/MainLayout";
import MonthlyRecordsList from "../../components/Records/MonthlyRecordsList";
import AddButton from "../../components/Common/AddButton";
import NewMonthlyRecordModal from "../../components/Records/NewMonthlyRecordModal";
import {
  getMonthlyRecords,
  createMonthlyRecord,
  deleteMonthlyRecord,
  createRegister,
  deleteRegister,
  createMovementForRegister,
  updateMovementForRegister,
  deleteMovementForRegister,
} from "../../api/services/recordsServices";

const MONTHS = [
  { value: "01", label: "Enero" },
  { value: "02", label: "Febrero" },
  { value: "03", label: "Marzo" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Mayo" },
  { value: "06", label: "Junio" },
  { value: "07", label: "Julio" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const MonthlyRecordsPage = () => {
  const [monthlyRecords, setMonthlyRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [filterMonth, setFilterMonth] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [notification, setNotification] = useState(null);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  useEffect(() => {
    const fetchAllRecords = async () => {
      try {
        setLoading(true);
        const data = await getMonthlyRecords();
        setMonthlyRecords(data);
      } catch (error) {
        showNotification("error", "No se pudieron cargar los registros contables.");
      } finally {
        setLoading(false);
      }
    };
    fetchAllRecords();
  }, []);

  const handleCreateMonthlyRecord = async (recordData) => {
    try {
      const newRecord = await createMonthlyRecord(recordData);

      const recordWithRegisters = {
        ...newRecord,
        total_income: newRecord.total_income || 0.0,
        total_outcome: newRecord.total_outcome || 0.0,
        registers: newRecord.registers || [],
      };

      setMonthlyRecords((prev) => [recordWithRegisters, ...prev]);
      setIsModalOpen(false);
      showNotification("success", "Período mensual abierto correctamente.");
    } catch (error) {
      showNotification("error", "Error al intentar abrir el nuevo período mensual.");
    }
  };

  const handleDeleteMonthlyRecord = async (monthId) => {
    try {
      await deleteMonthlyRecord(monthId);
      setMonthlyRecords((prev) => prev.filter((m) => m.id !== monthId));
      showNotification("success", "Período mensual eliminado correctamente.");
    } catch (error) {
      showNotification("error", "Error al intentar eliminar el período mensual.");
    }
  };

  const handleCreateRegister = async (monthId, registerData) => {
    try {
      const newRegister = await createRegister({
        ...registerData,
        monthly_record_id: monthId,
      });

      setMonthlyRecords((prevRecords) =>
        prevRecords.map((month) =>
          month.id === monthId
            ? { ...month, registers: [newRegister, ...(month.registers || [])] }
            : month
        )
      );
      showNotification("success", "Planilla de turno creada correctamente.");
    } catch (error) {
      showNotification("error", "Error al intentar abrir la planilla de turno.");
    }
  };

  const handleDeleteRegister = async (monthId, registerToDelete) => {
    try {
      await deleteRegister(registerToDelete.id);
      const regIncome = Number(registerToDelete.total_income || 0);
      const regOutcome = Number(registerToDelete.total_outcome || 0);

      setMonthlyRecords((prevRecords) =>
        prevRecords.map((month) => {
          if (month.id !== monthId) return month;
          return {
            ...month,
            total_income: Math.max(0, Number(month.total_income || 0) - regIncome),
            total_outcome: Math.max(0, Number(month.total_outcome || 0) - regOutcome),
            registers: (month.registers || []).filter((r) => r.id !== registerToDelete.id),
          };
        })
      );
      showNotification("success", "Planilla de turno eliminada correctamente.");
    } catch (error) {
      showNotification("error", "Error al intentar eliminar la planilla de turno.");
    }
  };
  const handleAddMovementToRegister = async (registerId, movementData) => {
    try {
      const newMovement = await createMovementForRegister(registerId, movementData);
      const amount = parseFloat(movementData.amount);

      setMonthlyRecords((prevRecords) =>
        prevRecords.map((month) => {
          const hasRegister = month.registers?.some((reg) => reg.id === registerId);
          if (!hasRegister) return month;

          return {
            ...month,
            total_income:
              movementData.type === "INGRESO"
                ? (month.total_income || 0) + amount
                : month.total_income,
            total_outcome:
              movementData.type === "GASTO"
                ? (month.total_outcome || 0) + amount
                : month.total_outcome,
            registers: month.registers.map((reg) => {
              if (reg.id !== registerId) return reg;

              return {
                ...reg,
                total_income:
                  movementData.type === "INGRESO"
                    ? (reg.total_income || 0) + amount
                    : reg.total_income,
                total_outcome:
                  movementData.type === "GASTO"
                    ? (reg.total_outcome || 0) + amount
                    : reg.total_outcome,
                movements: [newMovement, ...(reg.movements || [])],
              };
            }),
          };
        })
      );
      showNotification("success", "Movimiento registrado.");
    } catch (error) {
      showNotification("error", "Error al intentar guardar el movimiento.");
    }
  };

  const handleUpdateMovementInRegister = async (registerId, oldMovement, updatedData) => {
    try {
      const savedMovement = await updateMovementForRegister(oldMovement.id, updatedData);
      const oldAmount = parseFloat(oldMovement.amount);
      const newAmount = parseFloat(savedMovement.amount);

      setMonthlyRecords((prevRecords) =>
        prevRecords.map((month) => {
          const hasRegister = month.registers?.some((reg) => reg.id === registerId);
          if (!hasRegister) return month;

          let newMonthIncome = month.total_income || 0;
          let newMonthOutcome = month.total_outcome || 0;

          if (oldMovement.type === "INGRESO") newMonthIncome -= oldAmount;
          if (oldMovement.type === "GASTO") newMonthOutcome -= oldAmount;
          if (savedMovement.type === "INGRESO") newMonthIncome += newAmount;
          if (savedMovement.type === "GASTO") newMonthOutcome += newAmount;

          return {
            ...month,
            total_income: newMonthIncome,
            total_outcome: newMonthOutcome,
            registers: month.registers.map((reg) => {
              if (reg.id !== registerId) return reg;

              let newRegIncome = reg.total_income || 0;
              let newRegOutcome = reg.total_outcome || 0;

              if (oldMovement.type === "INGRESO") newRegIncome -= oldAmount;
              if (oldMovement.type === "GASTO") newRegOutcome -= oldAmount;
              if (savedMovement.type === "INGRESO") newRegIncome += newAmount;
              if (savedMovement.type === "GASTO") newRegOutcome += newAmount;

              return {
                ...reg,
                total_income: newRegIncome,
                total_outcome: newRegOutcome,
                movements: reg.movements.map((m) =>
                  m.id === oldMovement.id ? savedMovement : m
                ),
              };
            }),
          };
        })
      );
      showNotification("success", "Movimiento actualizado correctamente.");
    } catch (error) {
      showNotification("error", "Error al intentar modificar el movimiento.");
    }
  };

  const handleDeleteMovementFromRegister = async (registerId, movementToDelete) => {
    try {
      await deleteMovementForRegister(movementToDelete.id);
      const amount = parseFloat(movementToDelete.amount);

      setMonthlyRecords((prevRecords) =>
        prevRecords.map((month) => {
          const hasRegister = month.registers?.some((reg) => reg.id === registerId);
          if (!hasRegister) return month;

          return {
            ...month,
            total_income:
              movementToDelete.type === "INGRESO"
                ? (month.total_income || 0) - amount
                : month.total_income,
            total_outcome:
              movementToDelete.type === "GASTO"
                ? (month.total_outcome || 0) - amount
                : month.total_outcome,
            registers: month.registers.map((reg) => {
              if (reg.id !== registerId) return reg;

              return {
                ...reg,
                total_income:
                  movementToDelete.type === "INGRESO"
                    ? (reg.total_income || 0) - amount
                    : reg.total_income,
                total_outcome:
                  movementToDelete.type === "GASTO"
                    ? (reg.total_outcome || 0) - amount
                    : reg.total_outcome,
                movements: reg.movements.filter((m) => m.id !== movementToDelete.id),
              };
            }),
          };
        })
      );
      showNotification("success", "Movimiento eliminado correctamente.");
    } catch (error) {
      showNotification("error", "Error al intentar eliminar el movimiento.");
    }
  };
  const availableYears = useMemo(() => {
    const yearsSet = new Set();
    monthlyRecords.forEach((rec) => {
      if (rec.date) yearsSet.add(rec.date.slice(0, 4));
    });
    return Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  }, [monthlyRecords]);

  const filteredRecords = useMemo(() => {
    return monthlyRecords.filter((rec) => {
      if (!rec.date) return false;
      const [recYear, recMonth] = rec.date.split("-");
      const matchesYear = !filterYear || recYear === filterYear;
      const matchesMonth = !filterMonth || recMonth === filterMonth;
      return matchesYear && matchesMonth;
    });
  }, [monthlyRecords, filterMonth, filterYear]);

  const generalSummary = useMemo(() => {
    const income = monthlyRecords.reduce((acc, m) => acc + Number(m.total_income || 0), 0);
    const outcome = monthlyRecords.reduce((acc, m) => acc + Number(m.total_outcome || 0), 0);
    return {
      count: monthlyRecords.length,
      income,
      outcome,
      net: income - outcome,
    };
  }, [monthlyRecords]);

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex justify-center items-center">
          <p className="text-xl font-calibri animate-pulse">Cargando registros contables...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
        {notification && (
          <div
            className={`p-3 rounded border font-calibri font-semibold text-sm flex justify-between items-center ${
              notification.type === "success"
                ? "bg-green-100 border-green-500 text-green-900"
                : "bg-red-100 border-red-500 text-red-900"
            }`}
          >
            <span>{notification.message}</span>
            <button type="button" onClick={() => setNotification(null)} className="font-bold px-2 cursor-pointer">
              ✕
            </button>
          </div>
        )}

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 font-calibri">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-600 mb-3">
            Recuento General Histórico ({generalSummary.count} {generalSummary.count === 1 ? "período" : "períodos"})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50/60 p-3 rounded border border-blue-100">
              <p className="text-xs uppercase font-bold text-gray-500">Ingresos Totales</p>
              <p className="text-2xl font-bold text-blue-700 mt-1">${formatCurrency(generalSummary.income)}</p>
            </div>
            <div className="bg-red-50/60 p-3 rounded border border-red-100">
              <p className="text-xs uppercase font-bold text-gray-500">Egresos Totales</p>
              <p className="text-2xl font-bold text-red-600 mt-1">${formatCurrency(generalSummary.outcome)}</p>
            </div>
            <div className="bg-emerald-50/60 p-3 rounded border border-emerald-100">
              <p className="text-xs uppercase font-bold text-gray-500">Balance Neto General</p>
              <p className={`text-2xl font-bold mt-1 ${generalSummary.net >= 0 ? "text-emerald-700" : "text-first-terracota"}`}>
                ${formatCurrency(generalSummary.net)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 font-calibri">
            <label className="text-sm font-bold text-gray-700 uppercase">Filtrar:</label>

            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white shadow-2xs focus:outline-none focus:border-second-blue"
            >
              <option value="">Todos los meses</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>

            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white shadow-2xs focus:outline-none focus:border-second-blue"
            >
              <option value="">Todos los años</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            {(filterMonth || filterYear) && (
              <button
                type="button"
                onClick={() => {
                  setFilterMonth("");
                  setFilterYear("");
                }}
                className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-sm transition-colors cursor-pointer"
              >
                Limpiar Filtros
              </button>
            )}
          </div>

          <AddButton text="Nuevo Período" onClick={() => setIsModalOpen(true)} />
        </div>

        <MonthlyRecordsList
          records={filteredRecords}
          onDeleteMonthlyRecord={handleDeleteMonthlyRecord}
          onCreateRegister={handleCreateRegister}
          onDeleteRegister={handleDeleteRegister}
          onAddMovement={handleAddMovementToRegister}
          onUpdateMovement={handleUpdateMovementInRegister}
          onDeleteMovement={handleDeleteMovementFromRegister}
          onNotify={showNotification}
        />

        <NewMonthlyRecordModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateMonthlyRecord}
          existingRecords={monthlyRecords}
        />
      </div>
    </MainLayout>
  );
};

export default MonthlyRecordsPage;
