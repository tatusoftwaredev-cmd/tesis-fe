import React from "react";
import ConfirmModal from "../Common/ConfirmModal";

const DeleteAccountModal = ({ isOpen, account, onClose, onConfirm }) => {
  if (!account) return null;

  const isOpenAccount = account.accountType === "open";

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={() => onConfirm(account)}
      title={`Eliminar Cuenta ${isOpenAccount ? "Corriente" : "de Facturación"}`}
      confirmText="Sí, eliminar"
      cancelText="Cancelar"
      confirmVariant="danger"
      message={
        <>
          ¿Estás seguro que deseas eliminar la cuenta de{" "}
          <span className="font-bold text-text-primary">
            {account.client?.client_name}
          </span>
          ?
          <span className="text-xs text-text-muted mt-2 block">
            * Esta acción eliminará la cuenta y sus registros asociados.
          </span>
        </>
      }
    />
  );
};

export default DeleteAccountModal;
