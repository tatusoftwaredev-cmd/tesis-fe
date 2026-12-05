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

const AddMovementToOpenAccountModal = ({ isOpen, onClose, onSubmit, accountId }) => {
  const [formData, setFormData] = useState({
    type: "TICKET",
    movement_date: getTodayDateString(),
    amount: "",
    value: 1,
    description: "",
    number: "",
    open_account_id: accountId,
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
        open_account_id: accountId,
      });
    }
  }, [isOpen, accountId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError("");

    if (name === "type") {
      if (value === "TICKET") {
        setFormData({ ...formData, type: value, value: 1, number: "" });
      } else if (value === "PAGO") {
        setFormData({ ...formData, type: value, value: -1, number: null });
      } else if (value === "AJUSTE") {
        setFormData({ ...formData, type: value, number: null });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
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
    <Modal isOpen={isOpen} onClose={onClose} title="Agregar Movimiento">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <AlertBanner type="danger" message={error} onClose={() => setError("")} />
        )}

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Tipo de movimiento
          </label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
          >
            <option value="TICKET">TICKET (+)</option>
            <option value="PAGO">PAGO (-)</option>
            <option value="AJUSTE">AJUSTE (+/-)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Fecha del movimiento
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
            placeholder={formData.type === "AJUSTE" ? "Ej: +500 o -150.50" : "Ej: 1500.00"}
            value={formData.amount}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        {formData.type === "TICKET" && (
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-1">
              Número de comprobante
            </label>
            <input
              type="text"
              name="number"
              placeholder="N° de Ticket / Factura"
              value={formData.number || ""}
              onChange={handleChange}
              className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Descripción (Opcional)
          </label>
          <input
            type="text"
            name="description"
            placeholder="Detalle del movimiento"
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

export default AddMovementToOpenAccountModal;
