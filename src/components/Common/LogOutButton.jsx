import React from "react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Button from "./ButtonA"; // tu componente reutilizable
import { logout } from "../../api/services/authService"; // función que borra el token

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();          // elimina el token del localStorage
    navigate("/");     // redirige a la landing/login
  };

  return (
    <Button className="color-first-terracota"
      text={
        <span className="flex items-center">
          <FiLogOut className="mr-2" /> CERRAR SESIÓN
        </span>
      }
      onClick={handleLogout}
    />
  );
};

export default LogoutButton;
