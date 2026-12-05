import React, { useState, useEffect } from "react";
import Modal from "../Common/Modal";
import Button from "../Common/Button";

const INITIAL_STATE = {
  client_name: "",
  phone_number: "",
  client_email: "",
  client_code: "",
  vat_status: "RI",
  balance: 0.0,
};

const NewOpenAccountModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState(INITIAL_STATE);

  useEffect(() => {
    if (isOpen) {
      setFormData(INITIAL_STATE);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nueva Cuenta Corriente">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Nombre / Razón Social *
          </label>
          <input
            type="text"
            name="client_name"
            required
            placeholder="Ej: Juan Pérez"
            value={formData.client_name}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-1">
              CUIT / Código
            </label>
            <input
              type="text"
              name="client_code"
              placeholder="Ej: 20-12345678-9"
              value={formData.client_code}
              onChange={handleChange}
              className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-1">
              Condición IVA
            </label>
            <select
              name="vat_status"
              value={formData.vat_status}
              onChange={handleChange}
              className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
            >
              <option value="RI">Responsable Inscripto</option>
              <option value="CF">Consumidor Final</option>
              <option value="MO">Monotributista</option>
              <option value="EX">Exento</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Teléfono
          </label>
          <input
            type="text"
            name="phone_number"
            placeholder="Ej: 3731-123456"
            value={formData.phone_number}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Correo Electrónico
          </label>
          <input
            type="email"
            name="client_email"
            placeholder="cliente@correo.com"
            value={formData.client_email}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-modal-header-border">
          <Button variant="cancel" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="accept">
            Crear Cuenta
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default NewOpenAccountModal;
