import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUser,
  FiKey,
  FiLogOut,
  FiChevronDown,
} from "react-icons/fi";
import NavBar from "./NavBar";
import UserProfileModal from "./UserProfileModal";
import { getCurrentUser, logout } from "../../api/services/authService";
import logo from "../../public/logo.png";

const Header = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getCurrentUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState(null); // "profile" | "password" | null
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleOpenModal = (tab) => {
    setMenuOpen(false);
    setProfileModalTab(tab);
  };

  const handleUserUpdated = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <>
      <header className="bg-first-blue w-full shadow-md sticky top-0 z-40 font-calibri">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div
            onClick={() => navigate("/home")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img
              src={logo}
              alt="Logo"
              className="h-14 w-auto object-contain rounded"
            />
          </div>

          <NavBar />

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl border border-white/20 transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-white text-first-blue flex items-center justify-center font-bold text-sm uppercase">
                {(user?.name || "U").charAt(0)}
              </div>
              <div className="text-left leading-tight">
                <p className="text-sm font-bold text-white">
                  {user?.name || "Usuario"}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-blue-100 font-semibold">
                  {user?.role || "EMPL"}
                </p>
              </div>
              <FiChevronDown
                className={`text-sm transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 text-sm">
                <div className="px-4 py-2.5 border-b border-gray-100">
                  <p className="font-bold text-gray-800 truncate">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.role === "ADMIN" ? user?.email : user?.username}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenModal("profile")}
                  className="w-full px-4 py-2.5 text-left flex items-center gap-2.5 text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <FiUser className="text-second-blue" />
                  <span>Editar mis datos</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenModal("password")}
                  className="w-full px-4 py-2.5 text-left flex items-center gap-2.5 text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <FiKey className="text-amber-600" />
                  <span>Cambiar contraseña</span>
                </button>

                <div className="border-t border-gray-100 my-1" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-4 py-2.5 text-left flex items-center gap-2.5 text-red-600 hover:bg-red-50 font-semibold transition-colors cursor-pointer"
                >
                  <FiLogOut />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <UserProfileModal
        isOpen={Boolean(profileModalTab)}
        initialTab={profileModalTab || "profile"}
        user={user}
        onClose={() => setProfileModalTab(null)}
        onUserUpdated={handleUserUpdated}
      />
    </>
  );
};

export default Header;
