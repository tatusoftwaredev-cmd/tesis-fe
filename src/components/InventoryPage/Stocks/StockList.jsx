import React, { useState } from "react";
import { FiSearch, FiPlus, FiEdit, FiTrash, FiCheck, FiX } from "react-icons/fi";

const StockList = ({
  stocks,
  products = [],
  groups = [],
  selectedDate,
  onDateChange,
  onCreate,
  onEdit,
  onDelete,
}) => {
  // Estados de búsqueda y paginación
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Estados para alta inline
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [newAmounts, setNewAmounts] = useState({
    kilo_amount: "",
    unit_amount: "",
    bundle_amount: "",
    bundle_size: "",
    bundle_unit: "",
  });

  // Estados para edición y eliminación inline
  const [editingId, setEditingId] = useState(null);
  const [editAmounts, setEditAmounts] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const selectedProduct = products.find((p) => p.id === Number(selectedProductId)) || null;

  // Filtrar productos en el desplegable de alta rápida si escriben código/nombre
  const filteredProductsForSelect = products.filter((p) => {
    const term = productSearch.toLowerCase().trim();
    if (!term) return true;

    const code = String(p.code || "").toLowerCase();
    const name = String(p.product_name || p.name || "").toLowerCase();
    const groupObj = p.group || groups.find((g) => String(g.id) === String(p.group_id));
    const groupName = String(groupObj?.group_name || groupObj?.name || "").toLowerCase();
    const groupCode = String(groupObj?.group_code || "").toLowerCase();

    return (
      code.includes(term) ||
      name.includes(term) ||
      groupName.includes(term) ||
      groupCode.includes(term)
    );
  });

  // Filtrado de la tabla de existencias
    const filteredStocks = stocks.filter((stock) => {
    const product = stock.product || {};

    if (selectedGroupId) {
      const prodGroupId = product.group?.id ?? product.group_id;
      if (String(prodGroupId) !== String(selectedGroupId)) return false;
    }

    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;

    const code = String(product.code || "").toLowerCase();
    const name = String(product.name || product.product_name || "").toLowerCase();
    const group = String(product.group?.name || product.group?.group_name || "").toLowerCase();
    const suppliersStr = (product.suppliers || [])
      .map((s) => s.name || s.supplier_name || "")
      .join(" ")
      .toLowerCase();

    return (
      code.includes(term) ||
      name.includes(term) ||
      group.includes(term) ||
      suppliersStr.includes(term)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredStocks.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedStocks = filteredStocks.slice(startIndex, startIndex + itemsPerPage);

  // Handlers de Alta Inline
  const handleSelectProduct = (prodId) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === Number(prodId));
    setNewAmounts({
      kilo_amount: "",
      unit_amount: "",
      bundle_amount: "",
      bundle_size: prod?.bundle_size ? String(prod.bundle_size) : "",
      bundle_unit: prod?.bundle_unit ? String(prod.bundle_unit) : "",
    });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const payload = {
      product_id: selectedProduct.id,
      kilo_amount: selectedProduct.format === "KILOS" ? parseFloat(newAmounts.kilo_amount) || null : null,
      unit_amount: selectedProduct.format === "UNITS" ? parseFloat(newAmounts.unit_amount) || null : null,
      bundle_amount: selectedProduct.format.startsWith("BUNDLE") ? parseFloat(newAmounts.bundle_amount) || null : null,
      bundle_size: selectedProduct.format === "BUNDLE_KILOS" ? parseFloat(newAmounts.bundle_size) || null : null,
      bundle_unit: selectedProduct.format === "BUNDLE_UNITS" ? parseFloat(newAmounts.bundle_unit) || null : null,
    };

    await onCreate(payload);
    setSelectedProductId("");
    setProductSearch("");
    setNewAmounts({
      kilo_amount: "",
      unit_amount: "",
      bundle_amount: "",
      bundle_size: "",
      bundle_unit: "",
    });
    setCurrentPage(1);
  };

  // Handlers de Edición Inline
  const startEditing = (stock) => {
    setEditingId(stock.id);
    setConfirmDeleteId(null);
    setEditAmounts({
      kilo_amount: stock.kilo_amount ?? "",
      unit_amount: stock.unit_amount ?? "",
      bundle_amount: stock.bundle_amount ?? "",
      bundle_size: stock.bundle_size ?? "",
      bundle_unit: stock.bundle_unit ?? "",
    });
  };

  const saveEditing = async (stock) => {
    const payload = {};
    if (stock.format === "KILOS") {
      payload.kilo_amount = parseFloat(editAmounts.kilo_amount);
    } else if (stock.format === "UNITS") {
      payload.unit_amount = parseFloat(editAmounts.unit_amount);
    } else if (stock.format === "BUNDLE_KILOS") {
      payload.bundle_amount = parseFloat(editAmounts.bundle_amount);
      payload.bundle_size = parseFloat(editAmounts.bundle_size);
    } else if (stock.format === "BUNDLE_UNITS") {
      payload.bundle_amount = parseFloat(editAmounts.bundle_amount);
      payload.bundle_unit = parseFloat(editAmounts.bundle_unit);
    }

    await onEdit(stock, payload);
    setEditingId(null);
  };
  return (
    <div className="w-full min-h-[620px] flex flex-col justify-between bg-white rounded-xl shadow-md border border-gray-300 overflow-hidden font-calibri">
      <div>
        {/* Encabezado con selector de fecha dinámico */}
        <div className="bg-third-gray px-6 py-3 border-b border-gray-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold text-black">Lista de Existencias</h2>
            <span className="text-sm font-medium text-gray-800 bg-white/70 px-2.5 py-0.5 rounded-full">
              {filteredStocks.length} registros
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-black">Fecha:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                onDateChange(e.target.value);
                setCurrentPage(1);
                setEditingId(null);
              }}
              className="border border-second-blue rounded-lg px-3 py-1.5 bg-white text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
            />
          </div>
        </div>

        {/* Fila de Alta Rápida Inline */}
        <form
          onSubmit={handleCreateSubmit}
          className="px-4 py-3 bg-slate-100 border-b border-gray-300 flex flex-wrap items-center gap-2"
        >
           <input
            type="text"
            placeholder="Buscar producto por código, nombre o grupo..."
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            className="w-64 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
          />

          <select
            value={selectedProductId}
            onChange={(e) => handleSelectProduct(e.target.value)}
            className="flex-1 min-w-[220px] border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
            required
          >
            <option value="">Seleccionar producto para cargar...</option>
            {filteredProductsForSelect.map((p) => {
              const groupObj = p.group || groups.find((g) => String(g.id) === String(p.group_id));
              const groupLabel = groupObj ? ` - ${groupObj.group_name || groupObj.name}` : "";
              return (
                <option key={p.id} value={p.id}>
                  [{p.code}] {p.product_name || p.name}{groupLabel} ({p.format})
                </option>
              );
            })}
          </select>

          {selectedProduct?.format === "KILOS" && (
            <input
              type="number"
              step="0.5"
              min="0"
              placeholder="Kilos"
              value={newAmounts.kilo_amount}
              onChange={(e) => setNewAmounts({ ...newAmounts, kilo_amount: e.target.value })}
              className="w-28 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black"
              required
            />
          )}

          {selectedProduct?.format === "UNITS" && (
            <input
              type="number"
              step="1"
              min="0"
              placeholder="Unidades"
              value={newAmounts.unit_amount}
              onChange={(e) => setNewAmounts({ ...newAmounts, unit_amount: e.target.value })}
              className="w-28 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black"
              required
            />
          )}

          {selectedProduct?.format === "BUNDLE_KILOS" && (
            <>
              <input
                type="number"
                step="1"
                min="0"
                placeholder="Bultos"
                value={newAmounts.bundle_amount}
                onChange={(e) => setNewAmounts({ ...newAmounts, bundle_amount: e.target.value })}
                className="w-24 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black"
                required
              />
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="Kg/bulto"
                value={newAmounts.bundle_size}
                onChange={(e) => setNewAmounts({ ...newAmounts, bundle_size: e.target.value })}
                className="w-24 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black"
                required
              />
            </>
          )}

          {selectedProduct?.format === "BUNDLE_UNITS" && (
            <>
              <input
                type="number"
                step="1"
                min="0"
                placeholder="Bultos"
                value={newAmounts.bundle_amount}
                onChange={(e) => setNewAmounts({ ...newAmounts, bundle_amount: e.target.value })}
                className="w-24 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black"
                required
              />
              <input
                type="number"
                step="1"
                min="0"
                placeholder="Unid/bulto"
                value={newAmounts.bundle_unit}
                onChange={(e) => setNewAmounts({ ...newAmounts, bundle_unit: e.target.value })}
                className="w-28 border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black"
                required
              />
            </>
          )}

          <button
            type="submit"
            disabled={!selectedProduct}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-third-blue text-white rounded-lg text-sm font-semibold border border-second-blue hover:bg-fourth-blue disabled:opacity-40 transition"
          >
            <FiPlus /> Agregar
          </button>
        </form>

         {/* Buscador y filtro por grupo sobre las existencias del día */}
        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar en esta fecha por código, producto o proveedor..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
                setEditingId(null);
              }}
              className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
            />
          </div>

          <select
            value={selectedGroupId}
            onChange={(e) => {
              setSelectedGroupId(e.target.value);
              setCurrentPage(1);
              setEditingId(null);
            }}
            className="min-w-[190px] border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
          >
            <option value="">Todos los grupos</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.group_name}
              </option>
            ))}
          </select>

          {(searchQuery || selectedGroupId) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedGroupId("");
                setCurrentPage(1);
              }}
              className="text-xs font-semibold text-gray-600 hover:text-black underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
        {/* Tabla con proporciones fijas (table-fixed) */}
        <div className="overflow-x-auto">
          <table className="w-full table-fixed bg-white text-left border-collapse">
            <thead>
              <tr className="bg-fifth-gray text-black text-base font-semibold border-b border-gray-300">
                <th className="py-3 px-4 w-28">Código</th>
                <th className="py-3 px-4 w-[26%]">Nombre</th>
                <th className="py-3 px-4 w-[16%]">Grupo</th>
                <th className="py-3 px-4 w-[18%]">Proveedor</th>
                <th className="py-3 px-4 w-60">Cantidad</th>
                <th className="py-3 px-4 w-28 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-base">
              {paginatedStocks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    No hay existencias registradas para la fecha seleccionada.
                  </td>
                </tr>
              ) : (
                paginatedStocks.map((stock, index) => {
                  const product = stock.product || {};
                  const isEditing = editingId === stock.id;
                  const isConfirmingDelete = confirmDeleteId === stock.id;
                  const groupName = product.group ? product.group.name || product.group.group_name : "—";
                  const suppliersText =
                    product.suppliers?.length > 0
                      ? product.suppliers.map((s) => s.name || s.supplier_name).join(", ")
                      : "—";

                  return (
                    <tr
                      key={stock.id}
                      className={`${index % 2 === 0 ? "bg-gray-50" : "bg-gray-100"
                        } hover:bg-slate-200 transition`}
                    >
                      <td className="py-3 px-4 font-mono text-sm text-gray-700 truncate" title={product.code}>
                        {product.code}
                      </td>
                      <td
                        className="py-3 px-4 font-semibold text-black truncate"
                        title={product.name || product.product_name}
                      >
                        {product.name || product.product_name}
                      </td>
                      <td className="py-3 px-4 text-gray-700 truncate" title={groupName}>
                        {groupName}
                      </td>
                      <td className="py-3 px-4 text-gray-700 truncate" title={suppliersText}>
                        {suppliersText}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          {stock.format === "KILOS" && (
                            <>
                              <span className="font-bold">Kilos:</span>
                              {isEditing ? (
                                <input
                                  type="number"
                                  step="0.5"
                                  value={editAmounts.kilo_amount}
                                  onChange={(e) => setEditAmounts({ ...editAmounts, kilo_amount: e.target.value })}
                                  className="border border-second-blue rounded px-2 py-0.5 w-20 bg-white"
                                  autoFocus
                                />
                              ) : (
                                stock.kilo_amount
                              )}
                            </>
                          )}

                          {stock.format === "UNITS" && (
                            <>
                              <span className="font-bold">Unidades:</span>
                              {isEditing ? (
                                <input
                                  type="number"
                                  step="1"
                                  value={editAmounts.unit_amount}
                                  onChange={(e) => setEditAmounts({ ...editAmounts, unit_amount: e.target.value })}
                                  className="border border-second-blue rounded px-2 py-0.5 w-20 bg-white"
                                  autoFocus
                                />
                              ) : (
                                stock.unit_amount
                              )}
                            </>
                          )}

                          {stock.format === "BUNDLE_KILOS" && (
                            <>
                              <span className="font-bold">Bultos:</span>
                              {isEditing ? (
                                <input
                                  type="number"
                                  step="1"
                                  value={editAmounts.bundle_amount}
                                  onChange={(e) => setEditAmounts({ ...editAmounts, bundle_amount: e.target.value })}
                                  className="border border-second-blue rounded px-2 py-0.5 w-16 bg-white"
                                  autoFocus
                                />
                              ) : (
                                stock.bundle_amount
                              )}
                              <span className="font-bold ml-1">Kg:</span>
                              {isEditing ? (
                                <input
                                  type="number"
                                  step="0.5"
                                  value={editAmounts.bundle_size}
                                  onChange={(e) => setEditAmounts({ ...editAmounts, bundle_size: e.target.value })}
                                  className="border border-second-blue rounded px-2 py-0.5 w-16 bg-white"
                                />
                              ) : (
                                stock.bundle_size
                              )}
                            </>
                          )}

                          {stock.format === "BUNDLE_UNITS" && (
                            <>
                              <span className="font-bold">Bultos:</span>
                              {isEditing ? (
                                <input
                                  type="number"
                                  step="1"
                                  value={editAmounts.bundle_amount}
                                  onChange={(e) => setEditAmounts({ ...editAmounts, bundle_amount: e.target.value })}
                                  className="border border-second-blue rounded px-2 py-0.5 w-16 bg-white"
                                  autoFocus
                                />
                              ) : (
                                stock.bundle_amount
                              )}
                              <span className="font-bold ml-1">Unid:</span>
                              {isEditing ? (
                                <input
                                  type="number"
                                  step="1"
                                  value={editAmounts.bundle_unit}
                                  onChange={(e) => setEditAmounts({ ...editAmounts, bundle_unit: e.target.value })}
                                  className="border border-second-blue rounded px-2 py-0.5 w-16 bg-white"
                                />
                              ) : (
                                stock.bundle_unit
                              )}
                            </>
                          )}
                        </div>
                      </td>
                      {/* Acciones inline (Editar / Guardar / Cancelar / Eliminar) */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => saveEditing(stock)}
                              className="p-1.5 rounded bg-third-blue text-white hover:bg-fourth-blue transition"
                              title="Guardar cambios"
                            >
                              <FiCheck />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="p-1.5 rounded bg-second-gray text-white hover:bg-third-gray transition"
                              title="Cancelar edición"
                            >
                              <FiX />
                            </button>
                          </div>
                        ) : isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1 text-xs font-semibold">
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(stock.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                            >
                              Sí
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-gray-300 text-black hover:bg-gray-400"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => startEditing(stock)}
                              className="text-blue-600 hover:text-blue-800 p-1"
                              title="Editar existencia"
                            >
                              <FiEdit />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(stock.id)}
                              className="text-red-600 hover:text-red-800 p-1"
                              title="Eliminar existencia"
                            >
                              <FiTrash />
                            </button>
                          </div>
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
      <div className="px-4 py-3 bg-third-gray/40 border-t border-gray-300 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-800">
        <span>
          Mostrando {filteredStocks.length === 0 ? 0 : startIndex + 1}–
          {Math.min(startIndex + itemsPerPage, filteredStocks.length)} de{" "}
          <strong>{filteredStocks.length}</strong> existencias
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="px-3 py-1 rounded bg-second-gray text-white border border-second-blue hover:bg-third-gray hover:text-black disabled:opacity-40 transition"
          >
            Anterior
          </button>
          <span className="px-2 font-semibold text-black">
            Página {safePage} de {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="px-3 py-1 rounded bg-second-gray text-white border border-second-blue hover:bg-third-gray hover:text-black disabled:opacity-40 transition"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
};

export default StockList;