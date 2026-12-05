import React from "react";

const DeleteGroupModal = ({ isOpen, group, onClose, onConfirm }) => {
  if (!isOpen || !group) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-first-terracota">Eliminar Grupo</h3>
        <p className="mb-6 font-calibri">
          ¿Estás seguro que deseas eliminar al grupo{" "}
          <span className="font-semibold">{group.group_name}</span>?
        </p>
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray"
          >
            NO
          </button>
          <button
            type="button"
            onClick={() => onConfirm(group.id)}
            className="px-4 py-2 bg-first-terracota text-white rounded font-calibri border-second-blue border-2 hover:bg-second-terracota"
          >
            Sí
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteGroupModal;
