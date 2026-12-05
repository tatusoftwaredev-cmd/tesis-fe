import axios from "axios";
import API_CONFIG from "../config/apiConfig";

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const login = async (role, identifier, password) => {
  try {
    const payload =
      role === "ADMIN"
        ? { role, email: identifier, password }
        : { role, username: identifier, password };

    const res = await api.post("auth/login", payload);
    localStorage.setItem("token", res.data.token);
    if (res.data.user) {
      localStorage.setItem("user", JSON.stringify(res.data.user));
    }
    return res.data;
  } catch (error) {
    throw (
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Error al iniciar sesión"
    );
  }
};

export const changePassword = async (currentPassword, newPassword) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.post(
      "auth/change-password",
      {
        current_password: currentPassword,
        new_password: newPassword,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (res.data.user) {
      localStorage.setItem("user", JSON.stringify(res.data.user));
    }
    return res.data;
  } catch (error) {
    throw (
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Error al cambiar la contraseña"
    );
  }
};

export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const updateProfile = async (profileData) => {
  try {
    const token = localStorage.getItem("token");
    const res = await api.put("auth/profile", profileData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.data.user) {
      localStorage.setItem("user", JSON.stringify(res.data.user));
    }
    return res.data;
  } catch (error) {
    throw (
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Error al actualizar el perfil"
    );
  }
};
