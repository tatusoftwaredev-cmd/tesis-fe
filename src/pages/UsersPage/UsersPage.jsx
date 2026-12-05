import React, { useEffect, useState, useMemo } from "react";
import { FiSearch } from "react-icons/fi";
import MainLayout from "../../components/Common/MainLayout";
import UsersList from "../../components/UsersPage/UsersList";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  resetUserPassword,
} from "../../api/services/usersService";
import { getCurrentUser } from "../../api/services/authService";
import NewUserModal from "../../components/UsersPage/NewUserModal";
import EditUserModal from "../../components/UsersPage/EditUserModal";
import DeleteUserModal from "../../components/UsersPage/DeleteUserModal";
import ResetPasswordModal from "../../components/UsersPage/ResetPasswordModal";
import AddButton from "../../components/Common/AddButton";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const currentUser = useMemo(() => getCurrentUser(), []);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await getUsers();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        showNotification("error", err || "Error al obtener usuarios.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!query) return true;

      const nameMatch = (u.name || "").toLowerCase().includes(query);
      const emailMatch = (u.email || "").toLowerCase().includes(query);
      const usernameMatch = (u.username || "").toLowerCase().includes(query);
      return nameMatch || emailMatch || usernameMatch;
    });
  }, [users, searchQuery, roleFilter]);

  const counts = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === "ADMIN").length,
      empls: users.filter((u) => u.role === "EMPL").length,
    };
  }, [users]);

  const handleCreateUser = async (newUser) => {
    try {
      const created = await createUser(newUser);
      setUsers((prev) => [...prev, created]);
      setIsCreateModalOpen(false);
      showNotification("success", "Usuario creado correctamente.");
    } catch (err) {
      showNotification("error", err || "No se pudo crear el usuario.");
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (updatedUser) => {
    try {
      const res = await updateUser(selectedUser.id, updatedUser);
      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? res : u))
      );
      setIsEditModalOpen(false);
      setSelectedUser(null);
      showNotification("success", "Usuario actualizado correctamente.");
    } catch (err) {
      showNotification("error", err || "No se pudo actualizar el usuario.");
    }
  };

  const handleOpenReset = (user) => {
    setSelectedUser(user);
    setIsResetModalOpen(true);
  };

  const handleConfirmResetPassword = async (userId) => {
    const res = await resetUserPassword(userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, must_change_password: true } : u
      )
    );
    showNotification("success", res.message);
    return res;
  };

  const handleDelete = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async (id) => {
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setIsDeleteModalOpen(false);
      setSelectedUser(null);
      showNotification("success", "Usuario eliminado correctamente.");
    } catch (err) {
      showNotification("error", err || "No se pudo eliminar el usuario.");
    }
  };
    return (
    <MainLayout>
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-semibold transition-all font-calibri ${
            notification.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {notification.message}
        </div>
      )}

      <div className="max-w-6xl w-full mx-auto px-4 py-8 space-y-6 font-calibri">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-lg shadow-sm border border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestión de Usuarios
            </h1>
            <p className="text-sm text-gray-500">
              Administra los accesos de administradores y empleados del sistema.
            </p>
          </div>

          <AddButton
            text="Nuevo Usuario"
            onClick={() => setIsCreateModalOpen(true)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-gray-700">
            <p className="text-xs font-bold uppercase text-gray-500">
              Total Usuarios
            </p>
            <p className="text-2xl font-bold text-gray-800 mt-1">
              {counts.total}
            </p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-600">
            <p className="text-xs font-bold uppercase text-gray-500">
              Administradores (ADMIN)
            </p>
            <p className="text-2xl font-bold text-blue-700 mt-1">
              {counts.admins}
            </p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-slate-500">
            <p className="text-xs font-bold uppercase text-gray-500">
              Empleados (EMPL)
            </p>
            <p className="text-2xl font-bold text-slate-700 mt-1">
              {counts.empls}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[240px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, correo o usuario..."
              className="w-full border border-gray-300 rounded pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-second-blue"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-bold text-gray-700">Rol:</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-second-blue"
            >
              <option value="ALL">Todos los roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="EMPL">EMPL</option>
            </select>
          </div>

          {(searchQuery !== "" || roleFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setRoleFilter("ALL");
              }}
              className="text-xs font-semibold text-second-blue hover:underline cursor-pointer"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-white p-8 rounded-lg shadow-sm text-center text-gray-500">
            Cargando usuarios...
          </div>
        ) : (
          <UsersList
            users={filteredUsers}
            currentUserId={currentUser?.id}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onResetPassword={handleOpenReset}
          />
        )}

        <NewUserModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateUser}
        />

        {isEditModalOpen && (
          <EditUserModal
            isOpen={isEditModalOpen}
            user={selectedUser}
            onClose={() => {
              setIsEditModalOpen(false);
              setSelectedUser(null);
            }}
            onSubmit={handleUpdateUser}
          />
        )}

        <DeleteUserModal
          isOpen={isDeleteModalOpen}
          user={selectedUser}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedUser(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        <ResetPasswordModal
          isOpen={isResetModalOpen}
          user={selectedUser}
          onClose={() => {
            setIsResetModalOpen(false);
            setSelectedUser(null);
          }}
          onConfirmReset={handleConfirmResetPassword}
        />
      </div>
    </MainLayout>
  );
};

export default UsersPage;
