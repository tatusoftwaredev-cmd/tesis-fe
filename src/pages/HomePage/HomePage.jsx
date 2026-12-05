import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBox,
  FiShoppingBag,
  FiTruck,
  FiDollarSign,
  FiCalendar,
  FiUsers,
  FiArrowRight,
} from "react-icons/fi";
import MainLayout from "../../components/Common/MainLayout";
import { getCurrentUser } from "../../api/services/authService";

const MODULES = [
  {
    to: "/inventory",
    title: "Inventario y Productos",
    description:
      "Consulta existencias, controla niveles de stock y administra el catálogo de productos.",
    icon: FiBox,
    color: "border-blue-600 text-blue-600 bg-blue-50",
    roles: ["ADMIN", "EMPL"],
  },
  {
    to: "/orders",
    title: "Pedidos",
    description:
      "Registra nuevos pedidos, revisa estados de entrega y gestiona órdenes de clientes.",
    icon: FiShoppingBag,
    color: "border-emerald-600 text-emerald-600 bg-emerald-50",
    roles: ["ADMIN", "EMPL"],
  },
  {
    to: "/suppliers",
    title: "Proveedores",
    description:
      "Administra contactos, condiciones comerciales y abastecimiento de proveedores.",
    icon: FiTruck,
    color: "border-amber-600 text-amber-600 bg-amber-50",
    roles: ["ADMIN"],
  },
  {
    to: "/accounts",
    title: "Cuentas Corrientes",
    description:
      "Lleva el control de saldos, pagos pendientes y movimientos de cuentas.",
    icon: FiDollarSign,
    color: "border-purple-600 text-purple-600 bg-purple-50",
    roles: ["ADMIN"],
  },
  {
    to: "/records",
    title: "Registros Mensuales",
    description:
      "Supervisa ingresos, egresos y planillas diarias por turno de cada período.",
    icon: FiCalendar,
    color: "border-rose-600 text-rose-600 bg-rose-50",
    roles: ["ADMIN"],
  },
  {
    to: "/users",
    title: "Usuarios y Accesos",
    description:
      "Gestiona cuentas de administradores y empleados, roles y restablecimiento de claves.",
    icon: FiUsers,
    color: "border-slate-700 text-slate-700 bg-slate-100",
    roles: ["ADMIN"],
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const role = user?.role || "EMPL";

  const availableModules = MODULES.filter((mod) => mod.roles.includes(role));

  const todayFormatted = new Date().toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <MainLayout>
      <div className="max-w-6xl w-full mx-auto px-4 py-8 space-y-6 font-calibri">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              {todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1)}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mt-1">
              ¡Bienvenido, {user?.name || "Usuario"}!
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {role === "ADMIN"
                ? "Tienes acceso completo a todos los módulos administrativos y operativos del sistema."
                : "Selecciona un módulo operativo para gestionar el inventario o los pedidos."}
            </p>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
              role === "ADMIN"
                ? "bg-blue-100 text-blue-800"
                : "bg-slate-200 text-slate-800"
            }`}
          >
            Perfil: {role === "ADMIN" ? "Administrador" : "Empleado"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {availableModules.map((mod) => {
            const Icon = mod.icon;
            const [borderClass, textClass, bgClass] = mod.color.split(" ");

            return (
              <div
                key={mod.to}
                onClick={() => navigate(mod.to)}
                className={`bg-white p-5 rounded-xl shadow-sm border border-gray-200 border-t-4 ${borderClass} hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group`}
              >
                <div className="space-y-3">
                  <div
                    className={`w-11 h-11 rounded-lg ${bgClass} ${textClass} flex items-center justify-center`}
                  >
                    <Icon className="text-xl" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-800 group-hover:text-second-blue transition-colors">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-second-blue">
                  <span>Ingresar al módulo</span>
                  <FiArrowRight className="text-sm group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
};

export default HomePage;
