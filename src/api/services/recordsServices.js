import axios from "axios";
import API_CONFIG from "../config/apiConfig";

const axiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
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

// Obtener todo el árbol contable (Meses -> Turnos -> Movimientos)
export const getMonthlyRecords = async () => {
  const response = await axiosInstance.get("/accounting/monthly-records");
  return response.data;
};

// Buscar período mensual por YYYY-MM
export const searchMonthlyRecordByDate = async (yearMonth) => {
  const response = await axiosInstance.get("/accounting/monthly-records/search", {
    params: { date: yearMonth },
  });
  return response.data;
};

// Crear un nuevo período mensual
export const createMonthlyRecord = async (recordData) => {
  const response = await axiosInstance.post("/accounting/monthly-records", recordData);
  return response.data;
};

// Crear una planilla de turno diario (Register) dentro de un mes
export const createRegister = async (registerData) => {
  const response = await axiosInstance.post("/accounting/registers", registerData);
  return response.data;
};

// Registrar un movimiento de caja (INGRESO / GASTO) dentro de un turno
export const createMovementForRegister = async (registerId, movementData) => {
  const response = await axiosInstance.post(`/registers/${registerId}/movements`, movementData);
  return response.data;
};

// Actualizar un movimiento existente en un registro diario
export const updateMovementForRegister = async (movementId, movementData) => {
  const response = await axiosInstance.put(`/accounts/movements/${movementId}`, movementData);
  return response.data;
};

// Eliminar un movimiento de un registro diario
export const deleteMovementForRegister = async (movementId) => {
  const response = await axiosInstance.delete(`/accounts/movements/${movementId}`);
  return response.data;
};

// Eliminar un período mensual completo
export const deleteMonthlyRecord = async (monthlyId) => {
  const response = await axiosInstance.delete(`/accounting/monthly-records/${monthlyId}`);
  return response.data;
};

// Eliminar una planilla de turno diario (Register)
export const deleteRegister = async (registerId) => {
  const response = await axiosInstance.delete(`/accounting/registers/${registerId}`);
  return response.data;
};
