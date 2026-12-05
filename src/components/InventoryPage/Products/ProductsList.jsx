import React, { useState } from "react";
import { FiEdit, FiTrash, FiSearch } from "react-icons/fi";

const FORMAT_LABELS = {
  UNITS: "Unidades",
  KILOS: "Kilos",
  BUNDLE_UNITS: "Bulto (Unid.)",
  BUNDLE_KILOS: "Bulto (Kg)",
};

const ProductsList = ({ products, groups = [], onEdit, onDelete }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const filteredProducts = products.filter((product) => {
    if (selectedGroupId) {
      const prodGroupId = product.group?.id ?? product.group_id;
      if (String(prodGroupId) !== String(selectedGroupId)) return false;
    }

    if (selectedFormat && product.format !== selectedFormat) {
      return false;
    }

    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;

    const code = String(product.code || "").toLowerCase();
    const name = String(product.product_name || "").toLowerCase();
    const groupName = String(product.group?.group_name || "").toLowerCase();
    const suppliersStr = (product.suppliers || [])
      .map((s) => s.supplier_name || "")
      .join(" ")
      .toLowerCase();

    return (
      code.includes(term) ||
      name.includes(term) ||
      groupName.includes(term) ||
      suppliersStr.includes(term)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);
    return (
    <div className="w-full min-h-[620px] flex flex-col justify-between bg-white rounded-xl shadow-md border border-gray-300 overflow-hidden font-calibri">
      <div>
        {/* Encabezado respetando tus colores */}
        <div className="bg-third-gray px-6 py-3 border-b border-gray-300 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold text-black">Lista de Productos</h2>
          <span className="text-sm font-medium text-gray-800 bg-white/70 px-2.5 py-0.5 rounded-full">
            Total: <strong>{filteredProducts.length}</strong> productos
          </span>
        </div>

        {/* Barra de búsqueda y filtros por grupo y formato */}
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[230px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por código, nombre o proveedor..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
            />
          </div>

          <select
            value={selectedGroupId}
            onChange={(e) => {
              setSelectedGroupId(e.target.value);
              setCurrentPage(1);
            }}
            className="min-w-[180px] border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
          >
            <option value="">Todos los grupos</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.group_name}
              </option>
            ))}
          </select>

          <select
            value={selectedFormat}
            onChange={(e) => {
              setSelectedFormat(e.target.value);
              setCurrentPage(1);
            }}
            className="min-w-[160px] border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
          >
            <option value="">Todos los formatos</option>
            <option value="UNITS">Unidades</option>
            <option value="KILOS">Kilos</option>
            <option value="BUNDLE_UNITS">Bulto (Unid.)</option>
            <option value="BUNDLE_KILOS">Bulto (Kg)</option>
          </select>

          {(searchQuery || selectedGroupId || selectedFormat) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedGroupId("");
                setSelectedFormat("");
                setCurrentPage(1);
              }}
              className="text-xs font-semibold text-gray-600 hover:text-black underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Tabla con anchos fijos (table-fixed) */}
        <div className="overflow-x-auto">
          <table className="w-full table-fixed bg-white text-left border-collapse">
            <thead>
              <tr className="bg-fifth-gray text-black text-base font-semibold border-b border-gray-300">
                <th className="py-3 px-4 w-28">Código</th>
                <th className="py-3 px-4 w-[28%]">Nombre</th>
                <th className="py-3 px-4 w-[18%]">Grupo</th>
                <th className="py-3 px-4 w-[24%]">Proveedor</th>
                <th className="py-3 px-4 w-32 text-center">Formato</th>
                <th className="py-3 px-4 w-24 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-base">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    No se encontraron productos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product, index) => {
                  const groupName = product.group?.group_name || "—";
                  const suppliersText =
                    product.suppliers && product.suppliers.length > 0
                      ? product.suppliers.map((s) => s.supplier_name).join(", ")
                      : "—";

                  return (
                    <tr
                      key={product.id}
                      className={`${
                        index % 2 === 0 ? "bg-gray-50" : "bg-gray-100"
                      } hover:bg-slate-200 transition`}
                    >
                      <td
                        className="py-3 px-4 font-mono text-sm text-gray-700 truncate"
                        title={product.code}
                      >
                        {product.code}
                      </td>
                      <td
                        className="py-3 px-4 font-semibold text-black truncate"
                        title={product.product_name}
                      >
                        {product.product_name}
                      </td>
                      <td
                        className="py-3 px-4 text-gray-700 truncate"
                        title={groupName}
                      >
                        {groupName}
                      </td>
                      <td
                        className="py-3 px-4 text-gray-700 truncate"
                        title={suppliersText}
                      >
                        {suppliersText}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-black border border-second-blue/40">
                          {FORMAT_LABELS[product.format] || product.format}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center space-x-3">
                          <button
                            type="button"
                            className="text-blue-600 hover:text-blue-800 p-1"
                            onClick={() => onEdit(product)}
                            title="Editar producto"
                          >
                            <FiEdit />
                          </button>
                          <button
                            type="button"
                            className="text-red-600 hover:text-red-800 p-1"
                            onClick={() => onDelete(product)}
                            title="Eliminar producto"
                          >
                            <FiTrash />
                          </button>
                        </div>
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
          Mostrando {filteredProducts.length === 0 ? 0 : startIndex + 1}–
          {Math.min(startIndex + itemsPerPage, filteredProducts.length)} de{" "}
          <strong>{filteredProducts.length}</strong> productos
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

export default ProductsList;
