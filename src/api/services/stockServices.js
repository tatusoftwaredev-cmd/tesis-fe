import axios from "axios";
import API_CONFIG from "../config/apiConfig";


const token = localStorage.getItem("token");

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {

    "Content-Type": "application/json"
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Obtener stocks por fecha
export const getStocksByDate = async (date) => {
  try {
    console.log(api)
    const res = await api.get(`/stocks/date/${date}`);
    return res.data; // suponiendo que el backend devuelve un array de usuarios
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener stocks";
  }
};

export const createStock = async (stockData) => {
  try {
    const res = await api.post("/stocks/", stockData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al crear stock";
  }
};

export const getStockById = async (id) => {
  try {
    const res = await api.get(`/stocks/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener stock";
  }
};

export const getStockByProductId = async (id) => {
  try {
    const res = await api.get(`/stocks/product/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener stock";
  }
};

export const deleteStock = async (id) => {
  try {
    const res = await api.delete(`/stocks/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener stock";
  }
};

export const updateStock = async (id, stockData) => {
  try {
    const res = await api.put(`/stocks/${id}`, stockData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener stock";
  }
};