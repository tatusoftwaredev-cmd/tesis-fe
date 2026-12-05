import React, { useState } from "react";
import { FiEdit, FiTrash, FiKey, FiMail } from "react-icons/fi";

const USERS_PER_PAGE = 8;

const UsersList = ({
  users = [],
  currentUserId,
  onEdit,
  onDelete,
  onResetPassword,
}) => {
  const [page, setPage] = useState(1);

  if (!users || users.length === 0) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 text-center text-gray-500 font-calibri">
        No se encontraron usuarios con los filtros aplicados.
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(users.length / USERS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = users.slice(
    (safePage - 1) * USERS_PER_PAGE,
    safePage * USERS_PER_PAGE
  );

  return (
    <div className="space-y-4 font-calibri">
      <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-200">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-third-gray text-gray-800 text-left text-sm uppercase">
              <th className="py-3 px-4">Nombre</th>
              <th className="py-3 px-4">Correo / Usuario</th>
              <th className="py-3 px-4">Teléfono</th>
              <th className="py-3 px-4 text-center">Rol</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.map((user) => {
              const isAdmin = user.role === "ADMIN";
              const isSelf = currentUserId === user.id;

              return (
                <tr
                  key={user.id}
                  className="border-t border-gray-200 hover:bg-gray-50 transition-colors text-sm"
                >
                  <td className="py-3 px-4 font-bold text-gray-800">
                    <div className="flex items-center gap-2">
                      <span>{user.name}</span>
                      {isSelf && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          Tú
                        </span>
                      )}
                      {user.must_change_password && (
                        <span
                          className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-semibold"
                          title="El usuario debe cambiar su contraseña temporal al ingresar"
                        >
                          Clave temporal
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-gray-700">
                    {isAdmin ? user.email || "-" : user.username || "-"}
                  </td>

                  <td className="py-3 px-4 text-gray-600">
                    {user.phone_number || "-"}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold text-xs ${
                        isAdmin
                          ? "bg-blue-100 text-blue-800"
                          : "bg-slate-200 text-slate-800"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onEdit(user)}
                        className="text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                        title="Editar usuario"
                      >
                        <FiEdit className="text-base" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onResetPassword(user)}
                        className="text-amber-600 hover:text-amber-800 transition-colors cursor-pointer"
                        title={
                          isAdmin
                            ? "Enviar nueva contraseña temporal por email"
                            : "Reiniciar contraseña temporal"
                        }
                      >
                        {isAdmin ? (
                          <FiMail className="text-base" />
                        ) : (
                          <FiKey className="text-base" />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => onDelete(user)}
                        className={`transition-colors ${
                          isSelf
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-red-600 hover:text-red-800 cursor-pointer"
                        }`}
                        title={
                          isSelf
                            ? "No puedes eliminar tu propio usuario"
                            : "Eliminar usuario"
                        }
                      >
                        <FiTrash className="text-base" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-lg shadow-sm border border-gray-200 text-sm">
          <span className="text-gray-600">
            Página <strong className="text-gray-900">{safePage}</strong> de{" "}
            <strong className="text-gray-900">{totalPages}</strong> ({users.length} usuarios)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded border border-gray-300 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded border border-gray-300 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;

