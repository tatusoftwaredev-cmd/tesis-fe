import React, { useState } from "react";

const DeleteUserModal = ({ isOpen, user, onClose, onConfirm }) => {
  const [deleting, setDeleting] = useState(false);

  if (!isOpen || !user) return null;

  const handleConfirm = async () => {
    try {
      setDeleting(true);
      await onConfirm(user.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 font-calibri"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 border-t-4 border-red-600 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-gray-200 pb-3">
          <h3 className="text-xl font-bold text-red-600">Eliminar Usuario</h3>
          <p className="text-sm text-gray-600 mt-1">
            ¿Estás seguro de que deseas eliminar este usuario? Esta acción no se
            puede deshacer.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded p-3 text-sm space-y-1">
          <p>
            <span className="font-bold">Nombre:</span> {user.name}
          </p>
          <p>
            <span className="font-bold">Rol:</span> {user.role}
          </p>
          <p>
            <span className="font-bold">Acceso:</span>{" "}
            {user.role === "ADMIN" ? user.email : user.username}
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {deleting ? "Eliminando..." : "Eliminar Usuario"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUserModal;
