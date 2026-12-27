import axios from "axios";
import API_CONFIG from "../config/apiConfig";

const axiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ================== Catálogos auxiliares ==================
export const getGroups = async () => {
  const res = await axiosInstance.get("/groups/");
  return res.data;
};

export const getSuppliers = async () => {
  const res = await axiosInstance.get("/suppliers/");
  return res.data;
};

export const getProducts = async () => {
  const res = await axiosInstance.get("/products/");
  return res.data;
};

// ================== Gestión de Pedidos ==================
export const getOrders = async () => {
  const res = await axiosInstance.get("/orders/");
  return res.data;
};

export const createOrder = async (orderData) => {
  const res = await axiosInstance.post("/orders", orderData);
  return res.data;
};

// Crea múltiples pedidos confirmados desde las sugerencias de IA
export const createOrdersBatch = async (ordersList) => {
  const promises = ordersList.map((order) => axiosInstance.post("/orders", order));
  const results = await Promise.all(promises);
  return results.map((r) => r.data);
};

export const receiveSingleOrder = async (orderId, receivedData = {}) => {
  const res = await axiosInstance.patch(`/orders/${orderId}/receive`, receivedData);
  return res.data;
};

export const receiveOrdersBatch = async (orderIds) => {
  const res = await axiosInstance.patch("/orders/receive-batch", { order_ids: orderIds });
  return res.data;
};

export const cancelOrder = async (orderId) => {
  const res = await axiosInstance.patch(`/orders/${orderId}/cancel`);
  return res.data;
};

// ================== Inteligencia Artificial ==================
export const getAiOrderSuggestions = async ({
  date = "",
  groupIds = [],
  supplierIds = [],
  coverageDays = "",
} = {}) => {
  const params = new URLSearchParams();
  if (date) params.append("date", date);
  if (groupIds.length > 0) params.append("group_ids", groupIds.join(","));
  if (supplierIds.length > 0) params.append("supplier_ids", supplierIds.join(","));
  if (coverageDays) params.append("coverage_days", coverageDays);

  const queryString = params.toString();
  const url = queryString ? `/orders/ai/suggestions?${queryString}` : "/orders/ai/suggestions/";
  const res = await axiosInstance.get(url);
  return res.data;
};

export const trainAiOrderModel = async (epochs = 100) => {
  const res = await axiosInstance.post("/orders/ai/train", { epochs });
  return res.data;
};

export const updatePendingOrder = async (orderId, payload) => {
  const res = await axiosInstance.patch(`/orders/${orderId}`, payload);
  return res.data;
};

export const cancelOrdersBatch = async (orderIds) => {
  const res = await axiosInstance.post("/orders/cancel-batch", { order_ids: orderIds });
  return res.data;
};