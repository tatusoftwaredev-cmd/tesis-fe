import React from "react";
import ConfirmModal from "../Common/ConfirmModal";

const formatCurrency = (val) => {
  const num = Number(val || 0);
  return num.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const LiquidateInvoiceAccountModal = ({ isOpen, account, onClose, onConfirm }) => {
  if (!account) return null;

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={() => onConfirm(account.id)}
      title="Liquidar Facturación"
      confirmText="Sí, liquidar"
      cancelText="Cancelar"
      confirmVariant="special"
      message={
        <>
          ¿Estás seguro que deseas liquidar la cuenta de{" "}
          <span className="font-bold text-text-primary">
            {account.client?.client_name}
          </span>{" "}
          por un total de{" "}
          <span className="font-bold text-status-success">
            ${formatCurrency(account.balance)}
          </span>
          ?
          <span className="text-xs text-text-muted mt-2 block">
            * Esto archivará el periodo actual en el historial de facturas cerradas.
          </span>
        </>
      }
    />
  );
};

export default LiquidateInvoiceAccountModal;
