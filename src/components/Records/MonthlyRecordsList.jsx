import React, { useState, useRef } from "react";
import {
  FiChevronDown,
  FiChevronUp,
  FiEdit,
  FiTrash,
  FiSave,
  FiX,
} from "react-icons/fi";
import AddButton from "../Common/AddButton";
import NewRegisterModal from "./NewRegisterModal";
import EditMovementModal from "./EditMovementModal";
import DeleteMovementModal from "./DeleteMovementModal";
import DeleteMonthlyRecordModal from "./DeleteMonthlyRecordModal";
import DeleteRegisterModal from "./DeleteRegisterModal";

const SHIFT_LABELS = {
  MORNING: "Mañana",
  AFTERNOON: "Tarde",
  SUNDAY: "Domingo",
  HOLIDAY: "Feriado",
};

const MONTHS_PER_PAGE = 6;
const REGISTERS_PER_PAGE = 8;
const MOVEMENTS_PER_PAGE = 10;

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

const formatShortDate = (dateStr) => {
  if (!dateStr) return "-";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
};

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const MonthlyRecordsList = ({
  records = [],
  onCreateRegister,
  onAddMovement,
  onUpdateMovement,
  onDeleteMovement,
  onDeleteMonthlyRecord,
  onDeleteRegister,
}) => {
  const [expandedRecordId, setExpandedRecordId] = useState(null);
  const [expandedRegisterId, setExpandedRegisterId] = useState(null);

  const [shiftFilterByMonth, setShiftFilterByMonth] = useState({});
  const [monthPage, setMonthPage] = useState(1);
  const [registerPageByMonth, setRegisterPageByMonth] = useState({});
  const [movementPageByRegister, setMovementPageByRegister] = useState({});

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [activeMonth, setActiveMonth] = useState(null);

  const [newMovement, setNewMovement] = useState({
    type: "INGRESO",
    amount: "",
    description: "",
  });
  const amountInputRef = useRef(null);

  const [editingMovementId, setEditingMovementId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    type: "INGRESO",
    amount: "",
    description: "",
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [pendingEditContext, setPendingEditContext] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [pendingDeleteContext, setPendingDeleteContext] = useState(null);

  const [isDeleteMonthModalOpen, setIsDeleteMonthModalOpen] = useState(false);
  const [monthToDelete, setMonthToDelete] = useState(null);

  const [isDeleteRegisterModalOpen, setIsDeleteRegisterModalOpen] = useState(false);
  const [registerDeleteContext, setRegisterDeleteContext] = useState(null);
  const toggleExpandRecord = (recordId) => {
    setExpandedRecordId((prev) => (prev === recordId ? null : recordId));
    setExpandedRegisterId(null);
    setEditingMovementId(null);
  };

  const toggleExpandRegister = (registerId, e) => {
    e.stopPropagation();
    setExpandedRegisterId((prev) => (prev === registerId ? null : registerId));
    setEditingMovementId(null);
    setNewMovement({ type: "INGRESO", amount: "", description: "" });
  };

  const handleOpenRegisterModal = (month, e) => {
    e.stopPropagation();
    setActiveMonth(month);
    setIsRegisterModalOpen(true);
  };

  const handleInputChange = (field, value) => {
    setNewMovement((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveInlineMovement = async (registerId, registerDate) => {
    const parsedAmount = parseFloat(newMovement.amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    const fallbackDate =
      registerDate || new Date().toISOString().split("T")[0];

    await onAddMovement(registerId, {
      type: newMovement.type,
      amount: parsedAmount,
      value: parsedAmount,
      description: newMovement.description.trim(),
      movement_date: fallbackDate,
    });

    setNewMovement((prev) => ({
      type: prev.type,
      amount: "",
      description: "",
    }));
    setMovementPageByRegister((prev) => ({ ...prev, [registerId]: 1 }));

    if (amountInputRef.current) {
      amountInputRef.current.focus();
    }
  };

  const handleKeyDown = (e, registerId, registerDate) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSaveInlineMovement(registerId, registerDate);
    }
  };
  const handleStartEdit = (mov) => {
    setEditingMovementId(mov.id);
    setEditFormData({
      type: mov.type,
      amount: mov.amount,
      description: mov.description || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingMovementId(null);
    setEditFormData({ type: "INGRESO", amount: "", description: "" });
  };

  const handleEditInputChange = (field, value) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRequestSaveEdit = (registerId, originalMov) => {
    const parsedAmount = parseFloat(editFormData.amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    setPendingEditContext({
      registerId,
      originalMovement: originalMov,
      updatedData: {
        type: editFormData.type,
        amount: parsedAmount,
        description: editFormData.description.trim(),
        date: originalMov.date,
      },
    });
    setIsEditModalOpen(true);
  };

  const handleConfirmEdit = async () => {
    if (!pendingEditContext) return;
    const { registerId, originalMovement, updatedData } = pendingEditContext;
    await onUpdateMovement(registerId, originalMovement, updatedData);
    setIsEditModalOpen(false);
    setPendingEditContext(null);
    setEditingMovementId(null);
  };

  const handleEditKeyDown = (e, registerId, mov) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRequestSaveEdit(registerId, mov);
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  const handleRequestDelete = (registerId, movement) => {
    setPendingDeleteContext({ registerId, movement });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteContext) return;
    const { registerId, movement } = pendingDeleteContext;
    await onDeleteMovement(registerId, movement);
    setIsDeleteModalOpen(false);
    setPendingDeleteContext(null);
  };

  const handleRequestDeleteMonth = (month, e) => {
    e.stopPropagation();
    setMonthToDelete(month);
    setIsDeleteMonthModalOpen(true);
  };

  const handleConfirmDeleteMonth = async () => {
    if (!monthToDelete) return;
    await onDeleteMonthlyRecord(monthToDelete.id);
    setIsDeleteMonthModalOpen(false);
    setMonthToDelete(null);
  };

  const handleRequestDeleteRegister = (monthId, register, e) => {
    e.stopPropagation();
    setRegisterDeleteContext({ monthId, register });
    setIsDeleteRegisterModalOpen(true);
  };

  const handleConfirmDeleteRegister = async () => {
    if (!registerDeleteContext) return;
    const { monthId, register } = registerDeleteContext;
    await onDeleteRegister(monthId, register);
    setIsDeleteRegisterModalOpen(false);
    setRegisterDeleteContext(null);
  };
  if (!records || records.length === 0) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm text-center text-gray-500 font-calibri">
        No hay registros mensuales para los filtros seleccionados.
      </div>
    );
  }

  const totalMonthPages = Math.max(
    1,
    Math.ceil(records.length / MONTHS_PER_PAGE)
  );
  const safeMonthPage = Math.min(monthPage, totalMonthPages);
  const paginatedMonths = records.slice(
    (safeMonthPage - 1) * MONTHS_PER_PAGE,
    safeMonthPage * MONTHS_PER_PAGE
  );

  return (
    <div className="space-y-4">
      <table className="w-full border-collapse bg-white shadow-sm rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-third-gray text-left font-calibri text-gray-800">
            <th className="py-3 px-4">Período Mensual</th>
            <th className="py-3 px-4 text-right">Ingresos</th>
            <th className="py-3 px-4 text-right">Egresos</th>
            <th className="py-3 px-4 text-right">Balance Neto</th>
            <th className="py-3 px-4 text-center">Planillas</th>
            <th className="py-3 px-4 text-center w-20">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedMonths.map((month) => {
            const isRecordExpanded = expandedRecordId === month.id;
            const totalIncome = Number(month.total_income || 0);
            const totalOutcome = Number(month.total_outcome || 0);
            const netBalance = totalIncome - totalOutcome;

            const activeShiftFilter = shiftFilterByMonth[month.id] || "ALL";
            const allRegisters = (month.registers || []).filter((reg) => {
              if (activeShiftFilter === "ALL") return true;
              return reg.shift === activeShiftFilter;
            });

            const regPage = registerPageByMonth[month.id] || 1;
            const totalRegPages = Math.max(
              1,
              Math.ceil(allRegisters.length / REGISTERS_PER_PAGE)
            );
            const safeRegPage = Math.min(regPage, totalRegPages);
            const paginatedRegisters = allRegisters.slice(
              (safeRegPage - 1) * REGISTERS_PER_PAGE,
              safeRegPage * REGISTERS_PER_PAGE
            );

            return (
              <React.Fragment key={month.id}>
                <tr
                  onClick={() => toggleExpandRecord(month.id)}
                  className="hover:bg-gray-100 cursor-pointer border-t border-gray-200 font-calibri transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-gray-800 flex items-center gap-2">
                    {isRecordExpanded ? <FiChevronUp /> : <FiChevronDown />}
                    <span>{formatMonthTitle(month.date)}</span>
                  </td>
                  <td className="py-3 px-4 text-right text-blue-700 font-semibold">
                    ${formatCurrency(totalIncome)}
                  </td>
                  <td className="py-3 px-4 text-right text-red-600 font-semibold">
                    ${formatCurrency(totalOutcome)}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-bold ${
                      netBalance >= 0 ? "text-emerald-700" : "text-first-terracota"
                    }`}
                  >
                    ${formatCurrency(netBalance)}
                  </td>
                  <td className="py-3 px-4 text-center text-gray-600">
                    {(month.registers || []).length}
                  </td>
                  <td
                    className="py-3 px-4 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => handleRequestDeleteMonth(month, e)}
                      className="text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                      title="Eliminar Período Mensual"
                    >
                      <FiTrash className="text-base mx-auto" />
                    </button>
                  </td>
                </tr>
                {isRecordExpanded && (
                  <tr>
                    <td colSpan="6" className="bg-gray-50 p-4 border-t border-gray-200">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded border border-gray-200 font-calibri">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-gray-700">
                              Filtrar Turnos:
                            </span>
                            {["ALL", "MORNING", "AFTERNOON", "SUNDAY", "HOLIDAY"].map(
                              (shiftKey) => (
                                <button
                                  key={shiftKey}
                                  type="button"
                                  onClick={() => {
                                    setShiftFilterByMonth((prev) => ({
                                      ...prev,
                                      [month.id]: shiftKey,
                                    }));
                                    setRegisterPageByMonth((prev) => ({
                                      ...prev,
                                      [month.id]: 1,
                                    }));
                                  }}
                                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                                    activeShiftFilter === shiftKey
                                      ? "bg-second-blue text-white"
                                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                  }`}
                                >
                                  {shiftKey === "ALL" ? "Todos" : SHIFT_LABELS[shiftKey]}
                                </button>
                              )
                            )}
                          </div>

                          <div onClick={(e) => e.stopPropagation()}>
                            <AddButton
                              text="Nueva Planilla / Turno"
                              onClick={(e) => handleOpenRegisterModal(month, e)}
                            />
                          </div>
                        </div>

                        {allRegisters.length > 0 ? (
                          <div className="space-y-2">
                            <table className="w-full border-collapse border border-gray-300 text-sm bg-white font-calibri">
                              <thead>
                                <tr className="bg-gray-200 text-gray-800">
                                  <th className="border border-gray-300 px-3 py-2 text-left">
                                    Fecha
                                  </th>
                                  <th className="border border-gray-300 px-3 py-2 text-left">
                                    Turno
                                  </th>
                                  <th className="border border-gray-300 px-3 py-2 text-right">
                                    Ingresos
                                  </th>
                                  <th className="border border-gray-300 px-3 py-2 text-right">
                                    Egresos
                                  </th>
                                  <th className="border border-gray-300 px-3 py-2 text-right">
                                    Neto del Turno
                                  </th>
                                  <th className="border border-gray-300 px-3 py-2 text-center w-20">
                                    Acciones
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedRegisters.map((reg) => {
                                  const isRegExpanded = expandedRegisterId === reg.id;
                                  const regIncome = Number(reg.total_income || 0);
                                  const regOutcome = Number(reg.total_outcome || 0);
                                  const regNet = regIncome - regOutcome;

                                  const allMovements = reg.movements || [];
                                  const movPage = movementPageByRegister[reg.id] || 1;
                                  const totalMovPages = Math.max(
                                    1,
                                    Math.ceil(allMovements.length / MOVEMENTS_PER_PAGE)
                                  );
                                  const safeMovPage = Math.min(movPage, totalMovPages);
                                  const paginatedMovements = allMovements.slice(
                                    (safeMovPage - 1) * MOVEMENTS_PER_PAGE,
                                    safeMovPage * MOVEMENTS_PER_PAGE
                                  );

                                  return (
                                    <React.Fragment key={reg.id}>
                                      <tr
                                        onClick={(e) => toggleExpandRegister(reg.id, e)}
                                        className="hover:bg-blue-50/60 cursor-pointer border-t border-gray-300 transition-colors"
                                      >
                                        <td className="border border-gray-300 px-3 py-2 font-medium flex items-center gap-2">
                                          {isRegExpanded ? <FiChevronUp /> : <FiChevronDown />}
                                          <span>{formatShortDate(reg.register_date)}</span>
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2">
                                          <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 text-xs font-bold">
                                            {SHIFT_LABELS[reg.shift] || reg.shift}
                                          </span>
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2 text-right text-blue-700 font-semibold">
                                          ${formatCurrency(regIncome)}
                                        </td>
                                        <td className="border border-gray-300 px-3 py-2 text-right text-red-600 font-semibold">
                                          ${formatCurrency(regOutcome)}
                                        </td>
                                        <td
                                          className={`border border-gray-300 px-3 py-2 text-right font-bold ${
                                            regNet >= 0
                                              ? "text-emerald-700"
                                              : "text-first-terracota"
                                          }`}
                                        >
                                          ${formatCurrency(regNet)}
                                        </td>
                                        <td
                                          className="border border-gray-300 px-3 py-2 text-center"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <button
                                            type="button"
                                            onClick={(e) =>
                                              handleRequestDeleteRegister(month.id, reg, e)
                                            }
                                            className="text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                                            title="Eliminar Planilla de Turno"
                                          >
                                            <FiTrash className="text-sm mx-auto" />
                                          </button>
                                        </td>
                                      </tr>

                                      {isRegExpanded && (
                                        <tr>
                                          <td colSpan="6" className="bg-slate-50 p-4 border-t border-gray-300">
                                            <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                                              <div className="bg-white p-3 rounded border border-gray-300 shadow-2xs">
                                                <p className="text-xs font-bold uppercase text-gray-500 mb-2">
                                                  Carga Rápida de Movimiento (Turno {SHIFT_LABELS[reg.shift]})
                                                </p>
                                                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                                                  <div className="md:col-span-3">
                                                    <select
                                                      value={newMovement.type}
                                                      onChange={(e) => handleInputChange("type", e.target.value)}
                                                      className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm font-semibold focus:outline-none focus:border-second-blue"
                                                    >
                                                      <option value="INGRESO">INGRESO (+)</option>
                                                      <option value="GASTO">EGRESO (-)</option>
                                                    </select>
                                                  </div>

                                                  <div className="md:col-span-3">
                                                    <input
                                                      ref={amountInputRef}
                                                      type="number"
                                                      step="0.01"
                                                      min="0.01"
                                                      placeholder="Monto ($)"
                                                      value={newMovement.amount}
                                                      onChange={(e) => handleInputChange("amount", e.target.value)}
                                                      onKeyDown={(e) => handleKeyDown(e, reg.id, reg.register_date)}
                                                      className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-second-blue"
                                                    />
                                                  </div>

                                                  <div className="md:col-span-4">
                                                    <input
                                                      type="text"
                                                      placeholder="Concepto / Descripción (Opcional)"
                                                      value={newMovement.description}
                                                      onChange={(e) => handleInputChange("description", e.target.value)}
                                                      onKeyDown={(e) => handleKeyDown(e, reg.id, reg.register_date)}
                                                      className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-second-blue"
                                                    />
                                                  </div>

                                                  <div className="md:col-span-2">
                                                    <button
                                                      type="button"
                                                      onClick={() => handleSaveInlineMovement(reg.id, reg.register_date)}
                                                      className="w-full flex items-center justify-center gap-1 bg-second-blue hover:bg-blue-700 text-white font-semibold py-1.5 px-3 rounded text-sm transition-colors cursor-pointer"
                                                    >
                                                      <FiSave /> Guardar
                                                    </button>
                                                  </div>
                                                </div>
                                              </div>
                                              {allMovements.length > 0 ? (
                                                <div className="space-y-2">
                                                  <table className="w-full border-collapse border border-gray-300 text-xs bg-white">
                                                    <thead>
                                                      <tr className="bg-gray-200 text-gray-700">
                                                        <th className="border border-gray-300 px-2 py-1.5 text-left">Tipo</th>
                                                        <th className="border border-gray-300 px-2 py-1.5 text-right">Monto</th>
                                                        <th className="border border-gray-300 px-2 py-1.5 text-left">Concepto / Descripción</th>
                                                        <th className="border border-gray-300 px-2 py-1.5 text-center w-24">Acciones</th>
                                                      </tr>
                                                    </thead>
                                                    <tbody>
                                                      {paginatedMovements.map((mov) => {
                                                        const isEditing = editingMovementId === mov.id;
                                                        return (
                                                          <tr key={mov.id} className="hover:bg-gray-50">
                                                            {isEditing ? (
                                                              <>
                                                                <td className="border border-gray-300 px-2 py-1">
                                                                  <select
                                                                    value={editFormData.type}
                                                                    onChange={(e) => handleEditInputChange("type", e.target.value)}
                                                                    className="w-full border border-gray-300 rounded px-1.5 py-1 text-xs font-semibold focus:outline-none focus:border-second-blue"
                                                                  >
                                                                    <option value="INGRESO">INGRESO (+)</option>
                                                                    <option value="GASTO">EGRESO (-)</option>
                                                                  </select>
                                                                </td>
                                                                <td className="border border-gray-300 px-2 py-1">
                                                                  <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0.01"
                                                                    value={editFormData.amount}
                                                                    onChange={(e) => handleEditInputChange("amount", e.target.value)}
                                                                    onKeyDown={(e) => handleEditKeyDown(e, reg.id, mov)}
                                                                    className="w-full border border-gray-300 rounded px-1.5 py-1 text-xs text-right focus:outline-none focus:border-second-blue"
                                                                  />
                                                                </td>
                                                                <td className="border border-gray-300 px-2 py-1">
                                                                  <input
                                                                    type="text"
                                                                    value={editFormData.description}
                                                                    onChange={(e) => handleEditInputChange("description", e.target.value)}
                                                                    onKeyDown={(e) => handleEditKeyDown(e, reg.id, mov)}
                                                                    className="w-full border border-gray-300 rounded px-1.5 py-1 text-xs focus:outline-none focus:border-second-blue"
                                                                  />
                                                                </td>
                                                                <td className="border border-gray-300 px-2 py-1 text-center">
                                                                  <div className="flex justify-center items-center gap-2">
                                                                    <button
                                                                      type="button"
                                                                      onClick={() => handleRequestSaveEdit(reg.id, mov)}
                                                                      className="text-emerald-600 hover:text-emerald-800 cursor-pointer"
                                                                      title="Guardar cambios"
                                                                    >
                                                                      <FiSave className="text-sm" />
                                                                    </button>
                                                                    <button
                                                                      type="button"
                                                                      onClick={handleCancelEdit}
                                                                      className="text-gray-500 hover:text-gray-700 cursor-pointer"
                                                                      title="Cancelar edición"
                                                                    >
                                                                      <FiX className="text-sm" />
                                                                    </button>
                                                                  </div>
                                                                </td>
                                                              </>
                                                            ) : (
                                                              <>
                                                                <td className="border border-gray-300 px-2 py-1.5">
                                                                  <span
                                                                    className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                                                                      mov.type === "INGRESO"
                                                                        ? "bg-blue-100 text-blue-800"
                                                                        : "bg-red-100 text-red-800"
                                                                    }`}
                                                                  >
                                                                    {mov.type === "INGRESO" ? "INGRESO" : "EGRESO"}
                                                                  </span>
                                                                </td>
                                                                <td
                                                                  className={`border border-gray-300 px-2 py-1.5 text-right font-semibold ${
                                                                    mov.type === "INGRESO" ? "text-blue-700" : "text-red-600"
                                                                  }`}
                                                                >
                                                                  {mov.type === "INGRESO" ? "+" : "-"}${formatCurrency(mov.amount)}
                                                                </td>
                                                                <td className="border border-gray-300 px-2 py-1.5 text-gray-700">
                                                                  {mov.description || "-"}
                                                                </td>
                                                                <td className="border border-gray-300 px-2 py-1.5 text-center">
                                                                  <div className="flex justify-center items-center gap-2.5">
                                                                    <button
                                                                      type="button"
                                                                      onClick={() => handleStartEdit(mov)}
                                                                      className="text-blue-600 hover:text-blue-800 cursor-pointer"
                                                                      title="Editar movimiento"
                                                                    >
                                                                      <FiEdit className="text-sm" />
                                                                    </button>
                                                                    <button
                                                                      type="button"
                                                                      onClick={() => handleRequestDelete(reg.id, mov)}
                                                                      className="text-red-600 hover:text-red-800 cursor-pointer"
                                                                      title="Eliminar movimiento"
                                                                    >
                                                                      <FiTrash className="text-sm" />
                                                                    </button>
                                                                  </div>
                                                                </td>
                                                              </>
                                                            )}
                                                          </tr>
                                                        );
                                                      })}
                                                    </tbody>
                                                  </table>

                                                  {totalMovPages > 1 && (
                                                    <div className="flex items-center justify-between text-xs text-gray-600 pt-1">
                                                      <span>
                                                        Página {safeMovPage} de {totalMovPages} ({allMovements.length} movimientos)
                                                      </span>
                                                      <div className="flex gap-1">
                                                        <button
                                                          type="button"
                                                          disabled={safeMovPage <= 1}
                                                          onClick={() =>
                                                            setMovementPageByRegister((prev) => ({
                                                              ...prev,
                                                              [reg.id]: safeMovPage - 1,
                                                            }))
                                                          }
                                                          className="px-2 py-0.5 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                                                        >
                                                          Anterior
                                                        </button>
                                                        <button
                                                          type="button"
                                                          disabled={safeMovPage >= totalMovPages}
                                                          onClick={() =>
                                                            setMovementPageByRegister((prev) => ({
                                                              ...prev,
                                                              [reg.id]: safeMovPage + 1,
                                                            }))
                                                          }
                                                          className="px-2 py-0.5 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                                                        >
                                                          Siguiente
                                                        </button>
                                                      </div>
                                                    </div>
                                                  )}
                                                </div>
                                              ) : (
                                                <p className="text-gray-500 italic text-xs">
                                                  No hay movimientos registrados en esta planilla de turno.
                                                </p>
                                              )}
                                            </div>
                                          </td>
                                        </tr>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                            </table>
                            {totalRegPages > 1 && (
                              <div className="flex items-center justify-between text-xs text-gray-700 font-calibri pt-1">
                                <span>
                                  Página {safeRegPage} de {totalRegPages} ({allRegisters.length} planillas)
                                </span>
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    disabled={safeRegPage <= 1}
                                    onClick={() =>
                                      setRegisterPageByMonth((prev) => ({
                                        ...prev,
                                        [month.id]: safeRegPage - 1,
                                      }))
                                    }
                                    className="px-2.5 py-1 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                                  >
                                    Anterior
                                  </button>
                                  <button
                                    type="button"
                                    disabled={safeRegPage >= totalRegPages}
                                    onClick={() =>
                                      setRegisterPageByMonth((prev) => ({
                                        ...prev,
                                        [month.id]: safeRegPage + 1,
                                      }))
                                    }
                                    className="px-2.5 py-1 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                                  >
                                    Siguiente
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-gray-500 italic text-sm font-calibri">
                            No hay planillas de turno registradas para este filtro.
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {totalMonthPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-lg shadow-sm border border-gray-200 text-sm font-calibri">
          <span className="text-gray-600">
            Página <strong className="text-gray-900">{safeMonthPage}</strong> de{" "}
            <strong className="text-gray-900">{totalMonthPages}</strong> ({records.length} períodos)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safeMonthPage <= 1}
              onClick={() => setMonthPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded border border-gray-300 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={safeMonthPage >= totalMonthPages}
              onClick={() => setMonthPage((p) => Math.min(totalMonthPages, p + 1))}
              className="px-3 py-1 rounded border border-gray-300 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {activeMonth && (
        <NewRegisterModal
          isOpen={isRegisterModalOpen}
          onClose={() => {
            setIsRegisterModalOpen(false);
            setActiveMonth(null);
          }}
          onSubmit={(registerData) => onCreateRegister(activeMonth.id, registerData)}
          monthlyRecordDate={activeMonth.date}
          existingRegisters={activeMonth.registers || []}
        />
      )}

      <EditMovementModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setPendingEditContext(null);
        }}
        onConfirm={handleConfirmEdit}
        originalMovement={pendingEditContext?.originalMovement}
        updatedData={pendingEditContext?.updatedData}
      />

      <DeleteMovementModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setPendingDeleteContext(null);
        }}
        onConfirm={handleConfirmDelete}
        movement={pendingDeleteContext?.movement}
      />

      <DeleteMonthlyRecordModal
        isOpen={isDeleteMonthModalOpen}
        onClose={() => {
          setIsDeleteMonthModalOpen(false);
          setMonthToDelete(null);
        }}
        onConfirm={handleConfirmDeleteMonth}
        monthlyRecord={monthToDelete}
      />

      <DeleteRegisterModal
        isOpen={isDeleteRegisterModalOpen}
        onClose={() => {
          setIsDeleteRegisterModalOpen(false);
          setRegisterDeleteContext(null);
        }}
        onConfirm={handleConfirmDeleteRegister}
        register={registerDeleteContext?.register}
      />
    </div>
  );
};

export default MonthlyRecordsList;
