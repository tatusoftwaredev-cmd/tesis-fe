import React, { useState } from "react";
import {
  FiCpu,
  FiCheckCircle,
  FiSun,
  FiCloudRain,
  FiCalendar,
  FiAlertCircle,
  FiEdit3,
  FiTrash2,
} from "react-icons/fi";
import { getAiOrderSuggestions, createOrdersBatch } from "../../api/services/ordersServices";

const AiSuggestionsPanel = ({ groups, suppliers, onOrdersCreated }) => {
  const todayStr = new Date().toISOString().split("T")[0];

  const [targetDate, setTargetDate] = useState(todayStr);
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [selectedSuppliers, setSelectedSuppliers] = useState([]);
  const [coverageDays, setCoverageDays] = useState("");

  const [contextData, setContextData] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [searchTerm, setSearchTerm] = useState("");

  const filteredSuggestions = suggestions.filter((item) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    const code = String(item.product_code || item.code || "").toLowerCase();
    const name = String(item.product_name || "").toLowerCase();
    return code.includes(term) || name.includes(term);
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const totalPages = Math.max(1, Math.ceil(filteredSuggestions.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedSuggestions = filteredSuggestions.slice(startIndex, startIndex + itemsPerPage);


  const toggleSelection = (id, list, setList) => {
    setList((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const getActiveQty = (item) => {
    if (item.format === "UNITS") return item.unit_amount ?? 0;
    if (item.format === "KILOS") return item.kilo_amount ?? 0;
    return item.bundle_amount ?? 0;
  };

  const getFormatLabel = (item) => {
    if (item.format === "UNITS") return "Unidades";
    if (item.format === "KILOS") return "Kilos";
    if (item.format === "BUNDLE_UNITS") return `Bultos (x${item.bundle_unit || "?"} u.)`;
    if (item.format === "BUNDLE_KILOS") return `Bultos (x${item.bundle_size || "?"} kg)`;
    return item.format;
  };

  const handleGenerate = async () => {
    setLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const data = await getAiOrderSuggestions({
        date: targetDate,
        groupIds: selectedGroups,
        supplierIds: selectedSuppliers,
        coverageDays,
      });
      setCurrentPage(1);

      setContextData(data.context || null);
      const enriched = (data.suggestions || []).map((item) => {
        const initialQty = getActiveQty(item);
        return {
          ...item,
          selected: true,
          original_qty: initialQty,
          edited_qty: initialQty,
          supplier_id: item.suggested_supplier_id || (suppliers[0]?.id ?? ""),
        };
      });

      setSuggestions(enriched);
      if (enriched.length === 0) {
        setFeedback({
          type: "info",
          text: data.message || "No se requieren reposiciones para los filtros seleccionados.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.error || "Error al generar sugerencias con la IA.",
      });
    } finally {
      setLoading(false);
    }
  };
    
  const handleQtyChange = (productId, newValue) => {
    const parsed = parseFloat(newValue);
    setSuggestions((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, edited_qty: isNaN(parsed) ? 0 : parsed } : item
      )
    );
  };

  const handleSupplierChange = (productId, newSupplierId) => {
    setSuggestions((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, supplier_id: Number(newSupplierId) } : item
      )
    );
  };

  const handleRemoveRow = (productId) => {
    setSuggestions((prev) => prev.filter((item) => item.product_id !== productId));
  };

  const handleConfirmOrders = async () => {
    const activeItems = suggestions.filter((item) => item.selected && item.edited_qty > 0);
    if (activeItems.length === 0) {
      setFeedback({ type: "error", text: "No hay ítems con cantidad mayor a 0 para confirmar." });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      const payloadList = activeItems.map((item) => {
        const wasCorrected = Number(item.edited_qty) !== Number(item.original_qty);
        return {
          order_date: item.order_date || targetDate,
          product_id: item.product_id,
          supplier_id: Number(item.supplier_id),
          status: "PENDING",
          was_corrected: wasCorrected,
          unit_amount: item.format === "UNITS" ? Number(item.edited_qty) : null,
          kilo_amount: item.format === "KILOS" ? Number(item.edited_qty) : null,
          bundle_amount: item.format.startsWith("BUNDLE") ? Number(item.edited_qty) : null,
          bundle_unit: item.bundle_unit || null,
          bundle_size: item.bundle_size || null,
        };
      });

      await createOrdersBatch(payloadList);
      setFeedback({
        type: "success",
        text: `¡${payloadList.length} pedidos generados en estado PENDIENTE!`,
      });
      setSuggestions([]);
      if (onOrdersCreated) onOrdersCreated();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.error || "Error al guardar los pedidos confirmados.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Panel de Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha del Pedido
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Días de cobertura (Opcional - sobreescribe grupo)
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              placeholder="Ej: 1.5"
              value={coverageDays}
              onChange={(e) => setCoverageDays(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition disabled:opacity-50"
            >
              <FiCpu className="text-lg" />
              {loading ? "Analizando demanda..." : "Generar Sugerencias IA"}
            </button>
          </div>
        </div>

        {/* Selección múltiple de Grupos y Proveedores */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold uppercase text-gray-500">
                Filtrar por Grupos ({selectedGroups.length || "Todos"})
              </span>
              {selectedGroups.length > 0 && (
                <button
                  onClick={() => setSelectedGroups([])}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Limpiar
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-gray-50 rounded-lg border border-gray-200">
              {groups.map((g) => {
                const active = selectedGroups.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleSelection(g.id, selectedGroups, setSelectedGroups)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                      active
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {g.group_name} ({g.max_coverage_days ?? 5}d)
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold uppercase text-gray-500">
                Filtrar por Proveedores ({selectedSuppliers.length || "Todos"})
              </span>
              {selectedSuppliers.length > 0 && (
                <button
                  onClick={() => setSelectedSuppliers([])}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Limpiar
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-gray-50 rounded-lg border border-gray-200">
              {suppliers.map((s) => {
                const active = selectedSuppliers.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSelection(s.id, selectedSuppliers, setSelectedSuppliers)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                      active
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {s.supplier_name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
       {/* Tarjetas de Contexto Climático y Calendario */}
      {contextData && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
            {contextData.weather?.forecast_rain_mm > 5 ? (
              <FiCloudRain className="text-2xl text-blue-500" />
            ) : (
              <FiSun className="text-2xl text-amber-500" />
            )}
            <div>
              <p className="text-xs text-gray-500">Clima Proyectado (Charata)</p>
              <p className="text-sm font-semibold text-gray-800">
                Máx {contextData.weather?.forecast_temp_max}°C · Lluvia{" "}
                {contextData.weather?.forecast_rain_mm} mm
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
            <FiCalendar className="text-2xl text-indigo-500" />
            <div>
              <p className="text-xs text-gray-500">Proximidad Fecha Festiva</p>
              <p className="text-sm font-semibold text-gray-800">
                A {contextData.days_to_special_date} días del próximo evento
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center gap-3">
            <FiAlertCircle
              className={`text-2xl ${
                contextData.is_end_of_month ? "text-orange-500" : "text-emerald-500"
              }`}
            />
            <div>
              <p className="text-xs text-gray-500">Efecto Fin de Mes</p>
              <p className="text-sm font-semibold text-gray-800">
                {contextData.is_end_of_month
                  ? "Activo (Demanda ajustada a la baja)"
                  : "Normal (Mes regular)"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Alertas */}
      {feedback.text && (
        <div
          className={`p-4 rounded-lg text-sm font-medium ${
            feedback.type === "error"
              ? "bg-red-50 text-red-700 border border-red-200"
              : feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-blue-50 text-blue-700 border border-blue-200"
          }`}
        >
          {feedback.text}
        </div>
      )}
      {/* Buscador por codigo y nombre de producto */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <input
          type="text"
          placeholder="Buscar por código o nombre de producto..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full max-w-md border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-xs text-gray-500">
          Mostrando {filteredSuggestions.length} de {suggestions.length} sugerencias
        </span>
      </div>

      {/* Tabla Editable de Sugerencias */}
      {suggestions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-wrap justify-between items-center gap-3">
            <div>
              <h3 className="font-semibold text-gray-800">
                Productos Sugeridos ({suggestions.length})
              </h3>
              <p className="text-xs text-gray-500">
                Si modificas una cantidad, se marcará como corregida para mejorar el próximo entrenamiento.
              </p>
            </div>
            <button
              onClick={handleConfirmOrders}
              disabled={submitting}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition disabled:opacity-50"
            >
              <FiCheckCircle />
              {submitting ? "Guardando..." : "Confirmar y Crear Pedidos"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-xs uppercase border-b border-gray-200">
                  <th className="py-3 px-4 w-28">Código</th>
                    <th className="py-3 px-4 w-[32%]">Producto</th>
                    <th className="py-3 px-4 w-28">Stock Actual</th>
                    <th className="py-3 px-4 w-36">Formato</th>
                    <th className="py-3 px-4 w-[20%]">Proveedor</th>
                    <th className="py-3 px-4 w-32">Cantidad</th>
                    <th className="py-3 px-4 w-16 text-center">Quitar</th>
                </tr>
              </thead>
               <tbody className="divide-y divide-gray-100 text-sm">
                {paginatedSuggestions.map((item) => {
                  const isEdited = Number(item.edited_qty) !== Number(item.original_qty);
                  return (
                    <tr
                      key={item.product_id}
                      className={isEdited ? "bg-amber-50/60" : "hover:bg-gray-50"}
                    >
                      <td className="py-3 px-4 font-mono text-xs text-gray-500">
                        {item.product_code}
                      </td>
                      <td
                          className="py-3 px-4 font-medium text-gray-800 truncate"
                          title={item.product_name}
                      >
                        {item.product_name}
                        {isEdited && (
                          <span className="ml-2 inline-flex items-center gap-1 text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                            <FiEdit3 /> Editado (IA: {item.original_qty})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{item.current_stock}</td>
                      <td className="py-3 px-4 text-gray-600">{getFormatLabel(item)}</td>
                      <td className="py-3 px-4">
                        <select
                          value={item.supplier_id}
                          onChange={(e) => handleSupplierChange(item.product_id, e.target.value)}
                          className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white w-full truncate"
                        >
                          {suppliers.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.supplier_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          step={item.format === "KILOS" ? "0.5" : "1"}
                          min="0"
                          value={item.edited_qty}
                          onChange={(e) => handleQtyChange(item.product_id, e.target.value)}
                          className={`w-24 border rounded-md px-2.5 py-1 text-sm font-semibold ${
                            isEdited
                              ? "border-amber-400 bg-white text-amber-900"
                              : "border-gray-300 text-gray-800"
                          }`}
                        />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(item.product_id)}
                          className="text-gray-400 hover:text-red-600 p-1"
                          title="Excluir del pedido"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredSuggestions.length > 0 && (
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                <span>
                  Mostrando {startIndex + 1}–
                  {Math.min(startIndex + itemsPerPage, filteredSuggestions.length)} de{" "}
                  <strong>{filteredSuggestions.length}</strong> sugerencias
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    className="px-3 py-1.5 rounded border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40"
                  >
                    Anterior
                  </button>
                  <span className="px-2 font-semibold text-gray-800">
                    Página {safePage} de {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage === totalPages}
                    className="px-3 py-1.5 rounded border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiSuggestionsPanel;