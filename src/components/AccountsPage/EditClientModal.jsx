import React, { useState, useEffect } from "react";
import Modal from "../Common/Modal";
import Button from "../Common/Button";
import AlertBanner from "../Common/AlertBanner";

const normalizeVatStatus = (status) => {
  const map = {
    "Responsable Inscripto": "RI",
    "Consumidor Final": "CF",
    "Monotributista": "MO",
    "Exento": "EX",
    RI: "RI",
    CF: "CF",
    MO: "MO",
    EX: "EX",
  };
  return map[status] || "RI";
};

const EditClientModal = ({ isOpen, onClose, account, onSubmit }) => {
  const [formData, setFormData] = useState({
    client_name: "",
    phone_number: "",
    client_email: "",
    client_code: "",
    vat_status: "RI",
  });
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && account?.client) {
      setFormData({
        client_name: account.client.client_name || "",
        phone_number: account.client.phone_number || "",
        client_email: account.client.client_email || "",
        client_code: account.client.client_code || "",
        vat_status: normalizeVatStatus(account.client.vat_status),
      });
      setApiError("");
      setIsSubmitting(false);
    }
  }, [isOpen, account]);

  if (!account) return null;

  const handleChange = (e) => {
    setApiError("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setIsSubmitting(true);
    try{
      await onSubmit(account.client.id, formData);
    } catch (err) {
      setApiError(err.message || "Ocurrió un error al procesar la solicitud.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Editar Datos del Cliente">
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <AlertBanner
            type="danger"
            message={apiError}
            floating={false}
            onClose={() => setApiError("")}
          />
        )}
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Nombre / Razón Social *
          </label>
          <input
            type="text"
            name="client_name"
            required
            value={formData.client_name}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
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
              value={formData.client_code}
              onChange={handleChange}
              className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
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
            value={formData.phone_number}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">
            Correo Electrónico
          </label>
          <input
            type="email"
            name="client_email"
            value={formData.client_email}
            onChange={handleChange}
            className="w-full border border-input-border bg-input-bg p-2.5 rounded-lg text-sm text-text-primary focus:outline-none focus:border-input-focus"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-modal-header-border">
          <Button variant="cancel" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="accept">
            Guardar Cambios
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditClientModal;
