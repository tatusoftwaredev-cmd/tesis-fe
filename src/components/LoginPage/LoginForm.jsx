import React, { useState } from "react";

const LoginForm = ({ onSubmit }) => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await onSubmit(role, identifier, password);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-first-white p-8 border-second-blue border-2 shadow-md w-96"
    >
      <h2 className="text-2xl font-bold font-calibri mb-6 text-black text-center">
        INICIAR SESIÓN
      </h2>
      {error && <p className="text-red-600 text-center mb-4">{error}</p>}

      {/* Select de Rol */}
      <div className="mb-4">
        <label className="block text-gray-700">Rol</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full border bg-slate-200 font-calibri px-3 py-2 mt-1"
        >
          <option value="ADMIN">ADMIN</option>
          <option value="EMPL">EMPL</option>
        </select>
      </div>

      {/* Campo dinámico según rol */}
      <div className="mb-4">
        <label className="block text-gray-700">
          {role === "ADMIN" ? "Correo electrónico" : "Nombre de usuario"}
        </label>
        <input
          type={role === "ADMIN" ? "email" : "text"}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full border bg-slate-200 font-calibri px-3 py-2 mt-1"
          required
        />
      </div>

      {/* Contraseña */}
      <div className="mb-6">
        <label className="block text-gray-700">Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border bg-slate-200 font-calibri px-3 py-2 mt-1"
          required
        />
      </div>

      <button
        type="submit"
        className="w-full bg-first-terracota text-white py-2 font-calibri border-2 border-black hover:bg-second-terracota"
      >
        ENTRAR
      </button>
    </form>
  );
};

export default LoginForm;
