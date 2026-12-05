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

// Obtener todos los Grupos
export const getGroups = async () => {
  try {
    console.log(api)
    const res = await api.get("/groups/");
    return res.data; // suponiendo que el backend devuelve un array de usuarios
  } catch (error) {
    throw error.response?.data?.error || "Error al obtener usuarios";
  }
};

export const createGroup = async (groupData) => {
  try {
    const res = await api.post("/groups/", groupData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al crear grupo";
  }
};

export const updateGroup = async (id, groupData) => {
  try {
    const res = await api.put(`/groups/${id}`, groupData);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al actualizar grupo";
  }
};

export const deleteGroup = async (id) => {
  try {
    const res = await api.delete(`/groups/${id}`);
    return res.data;
  } catch (error) {
    throw error.response?.data?.error || "Error al eliminar grupo";
  }
};