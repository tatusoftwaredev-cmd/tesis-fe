import React, { useState, useEffect } from "react";
import Modal from "../Common/Modal";
import Button from "../Common/Button";
import AlertBanner from "../Common/AlertBanner";

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const AddMovementToInvoiceAccountModal = ({ isOpen, onClose, onSubmit, accountId }) => {
  const [formData, setFormData] = useState({
    type: "TICKET",
    movement_date: getTodayDateString(),
    amount: "",
    value: 1,
    description: "",
    number: "",
    invoice_account_id: accountId,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setError("");
      setFormData({
        type: "TICKET",
        movement_date: getTodayDateString(),
        amount: "",
        value: 1,
        description: "",
        number: "",
        invoice_account_id: accountId,
      });
    }
  }, [isOpen, accountId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError("");
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const amountStr = formData.amount.toString().trim().replace(",", ".");
    const parsedNum = parseFloat(amountStr.replace("+", ""));

    if (isNaN(parsedNum) || parsedNum === 0) {
      setError("Ingresa un monto válido distinto de 0.");
      return;
    }

    const submissionData = { ...formData };

    if (submissionData.type === "AJUSTE") {
      const isNegative = amountStr.startsWith("-");
      submissionData.value = isNegative ? -1 : 1;
      submissionData.amount = isNegative ? `-${Math.abs(parsedNum)}` : Math.abs(parsedNum);
    } else {
      submissionData.amount = Math.abs(parsedNum);
    }

    onSubmit(submissionData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Ticket de Facturación">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <AlertBanner type="danger" message={error} onClose={() => setError("")} />
        )}

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Fecha del Ticket
          </label>
          <input
            type="date"
            name="movement_date"
            required
            value={formData.movement_date}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Monto *
          </label>
          <input
            type="text"
            name="amount"
            required
            placeholder="Ej: 1500.00"
            value={formData.amount}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Número de Ticket / Comprobante
          </label>
          <input
            type="text"
            name="number"
            placeholder="N° de comprobante"
            value={formData.number}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Descripción (Opcional)
          </label>
          <input
            type="text"
            name="description"
            placeholder="Detalle o concepto"
            value={formData.description}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-modal-header-border">
          <Button variant="cancel" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="accept">
            Registrar
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddMovementToInvoiceAccountModal;
