import React from "react";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiUsers,
  FiBox,
  FiTruck,
  FiShoppingBag,
  FiDollarSign,
  FiCalendar,
} from "react-icons/fi";
import { getCurrentUser } from "../../api/services/authService";

const NAV_ITEMS = [
  {
    to: "/home",
    label: "Inicio",
    icon: FiHome,
    roles: ["ADMIN", "EMPL"],
  },
  {
    to: "/inventory",
    label: "Inventario",
    icon: FiBox,
    roles: ["ADMIN", "EMPL"],
  },
  {
    to: "/orders",
    label: "Pedidos",
    icon: FiShoppingBag,
    roles: ["ADMIN", "EMPL"],
  },
  {
    to: "/suppliers",
    label: "Proveedores",
    icon: FiTruck,
    roles: ["ADMIN"],
  },
  {
    to: "/accounts",
    label: "Cuentas",
    icon: FiDollarSign,
    roles: ["ADMIN"],
  },
  {
    to: "/records",
    label: "Registros",
    icon: FiCalendar,
    roles: ["ADMIN"],
  },
  {
    to: "/users",
    label: "Usuarios",
    icon: FiUsers,
    roles: ["ADMIN"],
  },
];

const NavBar = () => {
  const user = getCurrentUser();
  const role = user?.role || "EMPL";

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <nav className="flex items-center">
      <ul className="flex flex-wrap items-center gap-1.5 bg-black/15 p-1.5 rounded-xl font-calibri">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  }`
                }
              >
                <Icon className="text-base" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default NavBar;
