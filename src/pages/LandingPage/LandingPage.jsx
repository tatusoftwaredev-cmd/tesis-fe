import React from "react";
import Button from "../../components/Common/ButtonA";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-first-white">
      <h1 className="text-5xl font-bold mb-6 text-first-blue font-calibri">
        BIENVENIDO A TATU!
      </h1>
      <p className="text-lg font-bold mb-8 text-black font-calibri">
        Gestioná tus pedidos, productos y proveedores de manera simple.
      </p>
      <Button text="Hola!" onClick={() => navigate("/login")} />
    </div>
  );
};

export default LandingPage;
