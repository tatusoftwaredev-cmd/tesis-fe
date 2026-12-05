import React, { useState } from "react";
import { FiEdit, FiTrash, FiSearch } from "react-icons/fi";

const GroupsList = ({ groups, onEdit, onDelete }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const filteredGroups = groups.filter((group) => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;

    const code = String(group.group_code || "").toLowerCase();
    const name = String(group.group_name || "").toLowerCase();
    return code.includes(term) || name.includes(term);
  });

  const totalPages = Math.max(1, Math.ceil(filteredGroups.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedGroups = filteredGroups.slice(startIndex, startIndex + itemsPerPage);
  return (
    <div className="w-full max-w-5xl bg-white rounded-xl shadow-md border border-gray-300 overflow-hidden font-calibri">
      {/* Encabezado principal respetando tus colores */}
      <div className="bg-third-gray px-6 py-3 border-b border-gray-300 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold text-black">Lista de Grupos</h2>
        <span className="text-sm font-medium text-gray-800">
          Total: <strong>{filteredGroups.length}</strong> grupos
        </span>
      </div>

      {/* Buscador por código o nombre */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Buscar grupo por código o nombre..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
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
              <th className="py-3 px-4 w-28">Código</th>
              <th className="py-3 px-4 w-[28%]">Nombre</th>
              <th className="py-3 px-4 w-[36%]">Descripción</th>
              <th className="py-3 px-4 w-36 text-center">Cobertura / Cad.</th>
              <th className="py-3 px-4 w-24 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-base">
            {paginatedGroups.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-gray-500">
                  No se encontraron grupos con ese criterio.
                </td>
              </tr>
            ) : (
              paginatedGroups.map((group, index) => (
                <tr
                  key={group.id}
                  className={`${
                    index % 2 === 0 ? "bg-gray-50" : "bg-gray-100"
                  } hover:bg-slate-200 transition`}
                >
                  <td
                    className="py-3 px-4 font-mono text-sm text-gray-700 truncate"
                    title={group.group_code}
                  >
                    {group.group_code}
                  </td>
                  <td
                    className="py-3 px-4 font-semibold text-black truncate"
                    title={group.group_name}
                  >
                    {group.group_name}
                  </td>
                  <td
                    className="py-3 px-4 text-gray-700 truncate"
                    title={group.group_description || "-"}
                  >
                    {group.group_description || "-"}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-black border border-second-blue/40">
                      {group.max_coverage_days ?? 5} días
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center space-x-3">
                      <button
                        type="button"
                        className="text-blue-600 hover:text-blue-800 p-1"
                        onClick={() => onEdit(group)}
                        title="Editar grupo"
                      >
                        <FiEdit />
                      </button>
                      <button
                        type="button"
                        className="text-red-600 hover:text-red-800 p-1"
                        onClick={() => onDelete(group)}
                        title="Eliminar grupo"
                      >
                        <FiTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Controles de paginación */}
      <div className="px-4 py-3 bg-third-gray/40 border-t border-gray-300 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-800">
        <span>
          Mostrando {filteredGroups.length === 0 ? 0 : startIndex + 1}–
          {Math.min(startIndex + itemsPerPage, filteredGroups.length)} de{" "}
          <strong>{filteredGroups.length}</strong> grupos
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

export default GroupsList;