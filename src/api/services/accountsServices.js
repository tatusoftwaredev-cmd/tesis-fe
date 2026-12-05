import axios from "axios";
import API_CONFIG from "../config/apiConfig";

// Configuración base de axios
const axiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para incluir el token JWT
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ================== Open Accounts ==================
export const getOpenAccounts = async () => {
  const res = await axiosInstance.get("/clients/openAccount");
  return res.data;
};

export const getOpenAccountByClient = async (clientId) => {
  const res = await axiosInstance.get(`/clients/${clientId}/openAccount`);
  return res.data;
};

export const createOpenAccount = async (data) => {
  const res = await axiosInstance.post("/clients/openAccount", data);
  return res.data;
};

export const updateOpenAccount = async (clientId, data) => {
  const res = await axiosInstance.put(`/clients/${clientId}/openAccount`, data);
  return res.data;
};

export const deleteOpenAccount = async (clientId) => {
  const res = await axiosInstance.delete(`/clients/${clientId}/openAccount`);
  return res.data;
};

// ================== Invoice Accounts ==================
// 💡 Corregidas las dobles barras '//' que tenías en esta sección
export const getInvoiceAccounts = async () => {
  const res = await axiosInstance.get("/clients/invoiceAccount"); 
  return res.data;
};

export const getInvoiceAccountByClient = async (clientId) => {
  const res = await axiosInstance.get(`/clients/${clientId}/invoiceAccount`); 
  return res.data;
};

export const createInvoiceAccount = async (data) => {
  const res = await axiosInstance.post("/clients/invoiceAccount", data);
  return res.data;
};

export const updateInvoiceAccount = async (clientId, data) => {
  const res = await axiosInstance.put(`/clients/${clientId}/invoiceAccount`, data);
  return res.data;
};

export const deleteInvoiceAccount = async (clientId) => {
  const res = await axiosInstance.delete(`/clients/${clientId}/invoiceAccount`);
  return res.data;
};

// ================== Movements Management ==================

// Crear movimiento en cuenta corriente (Corrientes)
export const createMovementForOpenAccount = async (accountId, movementData) => {
  try {
    let body = {
      type: movementData.type,
      movement_date: movementData.movement_date,
      amount: movementData.amount,
      description: movementData.description,
      number: movementData.type === "TICKET" ? movementData.number : null,
      open_account_id: accountId,
    };

    if (movementData.type === "TICKET") {
      body.value = 1;
    } else if (movementData.type === "PAGO") {
      body.value = -1;
    } else if (movementData.type === "AJUSTE") {
      const amountStr = movementData.amount.toString().trim();
      body.value = amountStr.startsWith("-") ? -1 : 1;
      body.amount = parseFloat(amountStr.replace("+", "").replace("-", ""));
    }

    // 💡 Usamos rutas relativas aprovechando el baseURL de axiosInstance
    const response = await axiosInstance.post(`/accounts/openAccount/${accountId}/movements`, body);
    return response.data;
  } catch (error) {
    console.error("Error al crear movimiento en cuenta corriente:", error);
    throw error;
  }
};

// 🌟 NUEVO: Crear movimiento en cuenta de facturación (Facturación)
export const createMovementForInvoiceAccount = async (accountId, movementData) => {
  try {
    // Al ser cuenta de facturación, la lógica es directa ya que el nuevo modal específico 
    // solo envía Tickets y siempre suman (value: 1)
    let body = {
      type: "TICKET",
      movement_date: movementData.movement_date,
      amount: movementData.amount,
      value: 1,
      description: movementData.description,
      number: movementData.number,
      invoice_account_id: accountId
    };

    const response = await axiosInstance.post(`/accounts/invoiceAccount/${accountId}/movements`, body);
    return response.data;
  } catch (error) {
    console.error("Error al crear movimiento en cuenta de facturación:", error);
    throw error;
  }

  
};

// Liquidar y generar la factura (bill) de una cuenta de facturación
export const liquidateInvoiceAccount = async (accountId) => {
  try {
    const response = await axiosInstance.post(`/accounts/invoiceAccount/${accountId}/liquidate`);
    return response.data; // Retorna: { id, balance: 0.0, movements: [], bills: [...] }
  } catch (error) {
    console.error("Error al liquidar cuenta de facturación:", error);
    throw error;
  }
};

export const updateClient = async (clientId, data) => {
  const res = await axiosInstance.put(`/clients/${clientId}`, data);
  return res.data;
};

