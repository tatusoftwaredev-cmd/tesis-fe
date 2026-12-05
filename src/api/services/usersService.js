import axios from "axios";
import API_CONFIG from "../config/apiConfig";

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    "Content-Type": "application/json",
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

export const getUsers = async () => {
  try {
    const res = await api.get("/users/");
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener usuarios";
  }
};

export const createUser = async (userData) => {
  try {
    const res = await api.post("/users/", userData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al crear usuario";
  }
};

export const updateUser = async (id, userData) => {
  try {
    const res = await api.put(`/users/${id}`, userData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al actualizar usuario";
  }
};

export const resetUserPassword = async (id) => {
  try {
    const res = await api.post(`/users/${id}/reset-password`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al restablecer la contraseña";
  }
};

export const deleteUser = async (id) => {
  try {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al eliminar usuario";
  }
};
