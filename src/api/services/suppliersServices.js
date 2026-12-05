import axios from "axios";
import API_CONFIG from "../config/apiConfig";

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para token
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

// Obtener todos los suppliers
export const getSuppliers = async () => {
  try {
    const res = await api.get("/suppliers/");
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener proveedores";
  }
};

// Obtener supplier por ID
export const getSupplierById = async (id) => {
  try {
    const res = await api.get(`/suppliers/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener proveedor";
  }
};

// Crear supplier
export const createSupplier = async (supplierData) => {
  try {
    const res = await api.post("/suppliers/", supplierData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al crear proveedor";
  }
};

// Actualizar supplier
export const updateSupplier = async (id, supplierData) => {
  try {
    const res = await api.put(`/suppliers/${id}`, supplierData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al actualizar proveedor";
  }
};

// Eliminar supplier
export const deleteSupplier = async (id) => {
  try {
    const res = await api.delete(`/suppliers/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al eliminar proveedor";
  }
};

// Asociar producto a supplier
export const addProductToSupplier = async (supplierId, productId) => {
  try {
    const res = await api.post(`/suppliers/${supplierId}/${productId}/add`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al asociar producto al proveedor";
  }
};

export const removeProductFromSupplier = async (supplierId, productId) => {
  try {
    const res = await api.post(`/suppliers/${supplierId}/${productId}/remove`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al desasociar producto al proveedor";
  }
};
