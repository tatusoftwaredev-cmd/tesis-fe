import React, { useState } from "react";
import {
  FiEdit,
  FiTrash,
  FiPlusCircle,
  FiMinusCircle,
  FiSearch,
  FiChevronRight,
  FiChevronDown,
} from "react-icons/fi";

const SuppliersList = ({
  suppliers,
  onEdit,
  onDelete,
  onAddProduct,
  onRemoveProduct,
}) => {
  const [expandedId, setExpandedId] = useState(null);
  const [productSearch, setProductSearch] = useState("");
  const [productPage, setProductPage] = useState(1);
  const productsPerPage = 6; // 3 filas x 2 columnas

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
    setProductSearch("");
    setProductPage(1);
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const filteredSuppliers = suppliers.filter((supplier) => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;

    const idStr = String(supplier.id || "").toLowerCase();
    const name = String(supplier.supplier_name || "").toLowerCase();
    const email = String(supplier.supplier_email || "").toLowerCase();
    const phone = String(supplier.phone_number || "").toLowerCase();
    const productsStr = (supplier.products || [])
      .map((p) => `${p.code || ""} ${p.product_name || ""}`)
      .join(" ")
      .toLowerCase();

    return (
      idStr.includes(term) ||
      name.includes(term) ||
      email.includes(term) ||
      phone.includes(term) ||
      productsStr.includes(term)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedSuppliers = filteredSuppliers.slice(startIndex, startIndex + itemsPerPage);
    return (
    <div className="w-full min-h-[620px] flex flex-col justify-between bg-white rounded-xl shadow-md border border-gray-300 overflow-hidden font-calibri">
      <div>
        {/* Encabezado respetando tus colores */}
        <div className="bg-third-gray px-6 py-3 border-b border-gray-300 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold text-black">Lista de Proveedores</h2>
          <span className="text-sm font-medium text-gray-800 bg-white/70 px-2.5 py-0.5 rounded-full">
            Total: <strong>{filteredSuppliers.length}</strong> proveedores
          </span>
        </div>

        {/* Buscador por proveedor o producto asociado */}
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por nombre, correo, teléfono o producto asociado..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
                setExpandedId(null);
              }}
              className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
            />
          </div>

          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
              className="text-xs font-semibold text-gray-600 hover:text-black underline"
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Tabla con proporciones fijas (table-fixed) */}
        <div className="overflow-x-auto">
          <table className="w-full table-fixed bg-white text-left border-collapse">
            <thead>
              <tr className="bg-fifth-gray text-black text-base font-semibold border-b border-gray-300">
                <th className="py-3 px-4 w-24">Código</th>
                <th className="py-3 px-4 w-[28%]">Nombre</th>
                <th className="py-3 px-4 w-[24%]">Correo</th>
                <th className="py-3 px-4 w-[16%]">Teléfono</th>
                <th className="py-3 px-4 w-28 text-center">Productos</th>
                <th className="py-3 px-4 w-28 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-base">
              {paginatedSuppliers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    No se encontraron proveedores con ese criterio.
                  </td>
                </tr>
              ) : (
                paginatedSuppliers.map((supplier, index) => {
                  const isExpanded = expandedId === supplier.id;
                  const productCount = supplier.products?.length || 0;

                  return (
                    <React.Fragment key={supplier.id}>
                      <tr
                        className={`cursor-pointer transition ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-gray-100"
                        } hover:bg-slate-200`}
                        onClick={() => toggleExpand(supplier.id)}
                      >
                        <td className="py-3 px-4 font-mono text-sm text-gray-700">
                          <div className="flex items-center gap-1.5">
                            {isExpanded ? (
                              <FiChevronDown className="text-second-blue shrink-0" />
                            ) : (
                              <FiChevronRight className="text-gray-500 shrink-0" />
                            )}
                            <span>{supplier.id}</span>
                          </div>
                        </td>
                        <td
                          className="py-3 px-4 font-semibold text-black truncate"
                          title={supplier.supplier_name}
                        >
                          {supplier.supplier_name}
                        </td>
                        <td
                          className="py-3 px-4 text-gray-700 truncate"
                          title={supplier.supplier_email}
                        >
                          {supplier.supplier_email || "—"}
                        </td>
                        <td
                          className="py-3 px-4 text-gray-700 truncate"
                          title={supplier.phone_number}
                        >
                          {supplier.phone_number || "—"}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-black border border-second-blue/40">
                            {productCount} {productCount === 1 ? "prod." : "prods."}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center space-x-3">
                            <button
                              type="button"
                              className="text-blue-600 hover:text-blue-800 p-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEdit(supplier);
                              }}
                              title="Editar proveedor"
                            >
                              <FiEdit />
                            </button>
                            <button
                              type="button"
                              className="text-red-600 hover:text-red-800 p-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(supplier);
                              }}
                              title="Eliminar proveedor"
                            >
                              <FiTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {/* Fila expandida con catálogo de productos asociados */}
                        {/* Fila expandida con buscador y paginación interna de productos */}
                      {isExpanded && (() => {
                        const filteredAssigned = (supplier.products || []).filter((p) => {
                          const term = productSearch.toLowerCase().trim();
                          if (!term) return true;
                          return (
                            String(p.code || "").toLowerCase().includes(term) ||
                            String(p.product_name || "").toLowerCase().includes(term)
                          );
                        });

                        const totalProdPages = Math.max(
                          1,
                          Math.ceil(filteredAssigned.length / productsPerPage)
                        );
                        const safeProdPage = Math.min(productPage, totalProdPages);
                        const prodStart = (safeProdPage - 1) * productsPerPage;
                        const paginatedAssigned = filteredAssigned.slice(
                          prodStart,
                          prodStart + productsPerPage
                        );

                        return (
                          <tr className="bg-slate-50 border-b border-gray-300">
                            <td colSpan="6" className="px-6 py-4">
                              <div className="flex flex-col gap-3">
                                {/* Cabecera del acordeón con buscador interno y botón Agregar */}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="font-bold text-base text-black">
                                    Productos asociados a {supplier.supplier_name} ({filteredAssigned.length}):
                                  </h4>

                                  <div className="flex flex-wrap items-center gap-2">
                                    {productCount > 0 && (
                                      <input
                                        type="text"
                                        placeholder="Filtrar producto..."
                                        value={productSearch}
                                        onChange={(e) => {
                                          setProductSearch(e.target.value);
                                          setProductPage(1);
                                        }}
                                        className="border border-gray-300 rounded px-2.5 py-1 bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-second-blue"
                                      />
                                    )}
                                    <button
                                      type="button"
                                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-third-blue text-white rounded text-sm font-semibold border border-second-blue hover:bg-fourth-blue transition"
                                      onClick={() => onAddProduct(supplier)}
                                    >
                                      <FiPlusCircle /> Agregar producto
                                    </button>
                                  </div>
                                </div>

                                {/* Grilla paginada (máx. 6 productos = 3 filas de 2 columnas) */}
                                {paginatedAssigned.length > 0 ? (
                                  <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                      {paginatedAssigned.map((p) => (
                                        <div
                                          key={p.id}
                                          className="flex items-center justify-between bg-white px-3 py-2 rounded border border-gray-200 text-sm"
                                        >
                                          <span className="truncate pr-2 text-black">
                                            <strong className="font-mono text-gray-600">
                                              [{p.code}]
                                            </strong>{" "}
                                            {p.product_name}{" "}
                                            <span className="text-xs text-gray-500">
                                              ({p.format})
                                            </span>
                                          </span>
                                          <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-semibold shrink-0"
                                            onClick={() => onRemoveProduct(supplier, p)}
                                          >
                                            <FiMinusCircle /> Quitar
                                          </button>
                                        </div>
                                      ))}
                                    </div>

                                    {/* Mini paginador interno (solo se muestra si supera 1 página) */}
                                    {totalProdPages > 1 && (
                                      <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-xs text-gray-700">
                                        <span>
                                          Mostrando {prodStart + 1}–
                                          {Math.min(prodStart + productsPerPage, filteredAssigned.length)} de{" "}
                                          <strong>{filteredAssigned.length}</strong> productos
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                                            disabled={safeProdPage === 1}
                                            className="px-2.5 py-1 rounded bg-second-gray text-white hover:bg-third-gray hover:text-black disabled:opacity-40 transition"
                                          >
                                            Anterior
                                          </button>
                                          <span className="font-semibold text-black px-1">
                                            {safeProdPage} / {totalProdPages}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setProductPage((p) => Math.min(totalProdPages, p + 1))
                                            }
                                            disabled={safeProdPage === totalProdPages}
                                            className="px-2.5 py-1 rounded bg-second-gray text-white hover:bg-third-gray hover:text-black disabled:opacity-40 transition"
                                          >
                                            Siguiente
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <p className="text-sm text-gray-500 italic">
                                    {productCount === 0
                                      ? "Este proveedor aún no tiene productos asociados."
                                      : "Ningún producto coincide con ese filtro."}
                                  </p>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })()}
                    </React.Fragment>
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
          Mostrando {filteredSuppliers.length === 0 ? 0 : startIndex + 1}–
          {Math.min(startIndex + itemsPerPage, filteredSuppliers.length)} de{" "}
          <strong>{filteredSuppliers.length}</strong> proveedores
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

export default SuppliersList;
