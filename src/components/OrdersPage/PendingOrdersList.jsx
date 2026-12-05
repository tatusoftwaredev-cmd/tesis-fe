import React, { useState } from "react";
import {
  FiCheck,
  FiCheckSquare,
  FiXCircle,
  FiEdit2,
  FiSave,
  FiX,
} from "react-icons/fi";
import {
  receiveSingleOrder,
  receiveOrdersBatch,
  cancelOrder,
  cancelOrdersBatch,
  updatePendingOrder,
} from "../../api/services/ordersServices";

const PendingOrdersList = ({ orders, onRefresh }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterStatus, setFilterStatus] = useState("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [loadingId, setLoadingId] = useState(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editQty, setEditQty] = useState("");

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = filterStatus === "ALL" ? true : o.status === filterStatus;
    if (!matchesStatus) return false;
    if (filterDate && o.order_date !== filterDate) return false;

    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;

    return (
      String(o.product_code || "").toLowerCase().includes(term) ||
      String(o.product_name || "").toLowerCase().includes(term) ||
      String(o.group_name || "").toLowerCase().includes(term) ||
      String(o.supplier_name || "").toLowerCase().includes(term) ||
      String(o.order_date || "").toLowerCase().includes(term)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage);
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllPage = () => {
    const pagePendingIds = paginatedOrders
      .filter((o) => o.status === "PENDING")
      .map((o) => o.id);

    const allSelected =
      pagePendingIds.length > 0 &&
      pagePendingIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pagePendingIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pagePendingIds])));
    }
  };

  const getCurrentNumericQty = (order) => {
    if (order.unit_amount != null) return order.unit_amount;
    if (order.kilo_amount != null) return order.kilo_amount;
    if (order.bundle_amount != null) return order.bundle_amount;
    return 0;
  };

  const formatQuantityDisplay = (order) => {
    if (order.unit_amount != null) return `${order.unit_amount} u.`;
    if (order.kilo_amount != null) return `${order.kilo_amount} kg`;
    if (order.bundle_amount != null) {
      const detail = order.bundle_unit
        ? `x${order.bundle_unit} u.`
        : order.bundle_size
          ? `x${order.bundle_size} kg`
          : "";
      return `${order.bundle_amount} bultos ${detail}`;
    }
    return "-";
  };

  const startEditing = (order) => {
    setEditingOrderId(order.id);
    setEditQty(String(getCurrentNumericQty(order)));
  };

  const cancelEditing = () => {
    setEditingOrderId(null);
    setEditQty("");
  };

  const handleSaveEdit = async (order) => {
    const parsed = parseFloat(editQty);
    if (isNaN(parsed) || parsed <= 0) {
      alert("Ingresa una cantidad válida mayor a 0.");
      return;
    }

    const payload = {};
    if (order.unit_amount != null) payload.unit_amount = parsed;
    else if (order.kilo_amount != null) payload.kilo_amount = parsed;
    else if (order.bundle_amount != null) payload.bundle_amount = parsed;

    setLoadingId(order.id);
    try {
      await updatePendingOrder(order.id, payload);
      setEditingOrderId(null);
      await onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Error al actualizar la cantidad del pedido.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleReceiveOne = async (id) => {
    setLoadingId(id);
    try {
      await receiveSingleOrder(id);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      await onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Error al recibir el pedido.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleReceiveSelected = async () => {
    if (selectedIds.length === 0) return;
    setBatchLoading(true);
    try {
      await receiveOrdersBatch(selectedIds);
      setSelectedIds([]);
      await onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Error al recibir los pedidos seleccionados.");
    } finally {
      setBatchLoading(false);
    }
  };

  const handleCancelOne = async (id) => {
    if (!window.confirm("¿Seguro que deseas cancelar este pedido?")) return;
    setLoadingId(id);
    try {
      await cancelOrder(id);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      await onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Error al cancelar el pedido.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleCancelSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`¿Seguro que deseas cancelar los ${selectedIds.length} pedidos seleccionados?`)) {
      return;
    }
    setBatchLoading(true);
    try {
      await cancelOrdersBatch(selectedIds);
      setSelectedIds([]);
      await onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Error al cancelar los pedidos seleccionados.");
    } finally {
      setBatchLoading(false);
    }
  };
  const pagePendingIds = paginatedOrders
    .filter((o) => o.status === "PENDING")
    .map((o) => o.id);

  return (
    <div className="w-full min-h-[640px] flex flex-col justify-between bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div>
        {/* Barra superior de filtros por estado y acciones masivas */}
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-wrap justify-between items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {["PENDING", "RECEIVED", "CANCELED", "ALL"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setFilterStatus(st);
                  setCurrentPage(1);
                  setSelectedIds([]);
                  setEditingOrderId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filterStatus === st
                    ? "bg-gray-800 text-white"
                    : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-100"
                  }`}
              >
                {st === "PENDING"
                  ? "Pendientes"
                  : st === "RECEIVED"
                    ? "Recibidos"
                    : st === "CANCELED"
                      ? "Cancelados"
                      : "Todos"}
              </button>
            ))}
          </div>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReceiveSelected}
                disabled={batchLoading}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition disabled:opacity-50"
              >
                <FiCheckSquare />
                {batchLoading
                  ? "Procesando..."
                  : `Recibir ${selectedIds.length} seleccionados (+ Stock)`}
              </button>

              <button
                type="button"
                onClick={handleCancelSelected}
                disabled={batchLoading}
                className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition disabled:opacity-50"
              >
                <FiXCircle />
                {batchLoading ? "Procesando..." : `Cancelar ${selectedIds.length} seleccionados`}
              </button>
            </div>
          )}
        </div>

        {/* Buscador multifiltro y selector de fecha */}
        <div className="px-4 py-3 bg-white border-b border-gray-200 flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Buscar por código, producto, grupo, proveedor o fecha..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
              setSelectedIds([]);
            }}
            className="flex-1 min-w-[260px] border border-gray-300 rounded-lg px-3.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="date"
            value={filterDate}
            onChange={(e) => {
              setFilterDate(e.target.value);
              setCurrentPage(1);
              setSelectedIds([]);
            }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {(searchQuery || filterDate) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilterDate("");
                setCurrentPage(1);
                setSelectedIds([]);
              }}
              className="text-xs font-medium text-gray-500 hover:text-gray-800 underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
        {/* Tabla paginada con anchos fijos (table-fixed) */}
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs uppercase border-b border-gray-200">
                {filterStatus === "PENDING" && (
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={
                        pagePendingIds.length > 0 &&
                        pagePendingIds.every((id) => selectedIds.includes(id))
                      }
                      onChange={toggleSelectAllPage}
                    />
                  </th>
                )}
                <th className="py-3 px-4 w-28">Fecha</th>
                <th className="py-3 px-4 w-24">Código</th>
                <th className="py-3 px-4 w-[26%]">Producto</th>
                <th className="py-3 px-4 w-[14%]">Grupo</th>
                <th className="py-3 px-4 w-[15%]">Proveedor</th>
                <th className="py-3 px-4 w-28">Cantidad</th>
                <th className="py-3 px-4 w-28">Estado</th>
                <th className="py-3 px-4 w-36 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={filterStatus === "PENDING" ? 9 : 8} className="py-8 text-center text-gray-400">
                    No se encontraron pedidos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const isEditing = editingOrderId === order.id;
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      {filterStatus === "PENDING" && (
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(order.id)}
                            onChange={() => toggleSelect(order.id)}
                          />
                        </td>
                      )}
                      <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                        {order.order_date}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-500 truncate" title={order.product_code || ""}>
                        {order.product_code || "-"}
                      </td>
                      <td
                        className="py-3 px-4 font-medium text-gray-800 truncate"
                        title={order.product_name || `Producto #${order.product_id}`}
                      >
                        {order.product_name || `Producto #${order.product_id}`}
                        {order.was_corrected && (
                          <span className="ml-2 text-[11px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                            Corregido
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-xs truncate" title={order.group_name || ""}>
                        {order.group_name || "-"}
                      </td>
                      <td
                        className="py-3 px-4 text-gray-600 truncate"
                        title={order.supplier_name || `Proveedor #${order.supplier_id}`}
                      >
                        {order.supplier_name || `Proveedor #${order.supplier_id}`}
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-800">
                        {isEditing ? (
                          <input
                            type="number"
                            step={order.kilo_amount != null ? "0.5" : "1"}
                            min="0.1"
                            value={editQty}
                            onChange={(e) => setEditQty(e.target.value)}
                            className="w-20 border border-blue-400 rounded-md px-2 py-1 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoFocus
                          />
                        ) : (
                          formatQuantityDisplay(order)
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${order.status === "RECEIVED"
                              ? "bg-emerald-100 text-emerald-700"
                              : order.status === "PENDING"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                            }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        {order.status === "PENDING" && (
                          <>
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEdit(order)}
                                  disabled={loadingId === order.id}
                                  className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1.5 rounded-md transition"
                                  title="Guardar cantidad modificada"
                                >
                                  <FiSave />
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEditing}
                                  className="inline-flex items-center gap-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs px-2 py-1.5 rounded-md transition"
                                  title="Cancelar edición"
                                >
                                  <FiX />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditing(order)}
                                  disabled={loadingId === order.id}
                                  className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs px-2 py-1.5 rounded-md transition"
                                  title="Editar cantidad antes de recibir"
                                >
                                  <FiEdit2 />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReceiveOne(order.id)}
                                  disabled={loadingId === order.id}
                                  className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2.5 py-1.5 rounded-md transition"
                                  title="Confirmar recepción y sumar al inventario"
                                >
                                  <FiCheck />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCancelOne(order.id)}
                                  disabled={loadingId === order.id}
                                  className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs px-2 py-1.5 rounded-md transition"
                                  title="Cancelar pedido"
                                >
                                  <FiXCircle />
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Controles de paginación */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
        <span>
          Mostrando {filteredOrders.length === 0 ? 0 : startIndex + 1}–
          {Math.min(startIndex + itemsPerPage, filteredOrders.length)} de{" "}
          <strong>{filteredOrders.length}</strong> pedidos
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
    </div>
  );
};

export default PendingOrdersList;