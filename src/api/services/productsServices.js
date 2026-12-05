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

// Obtener todos los usuarios
export const getProducts = async () => {
  try {
    console.log(api)
    const res = await api.get("/products/");
    return res.data; // suponiendo que el backend devuelve un array de usuarios
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener productos";
  }
};

export const createProduct = async (productData) => {
  try {
    const res = await api.post("/products/", productData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al crear producto";
  }
};

export const updateProduct = async (id, productData) => {
  try {
    const res = await api.put(`/products/${id}`, productData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al actualizar producto";
  }
};

export const deleteProduct = async (id) => {
  try {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al eliminar producto";
  }
};