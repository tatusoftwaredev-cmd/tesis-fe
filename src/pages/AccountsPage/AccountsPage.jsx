import React, { useState, useEffect } from "react";
import { FiPlus } from "react-icons/fi";
import MainLayout from "../../components/Common/MainLayout";
import Tabs from "../../components/Common/Tabs";
import Button from "../../components/Common/Button";
import AlertBanner from "../../components/Common/AlertBanner";
import OpenAccountsList from "../../components/AccountsPage/OpenAccountsList";
import InvoiceAccountsList from "../../components/AccountsPage/InvoiceAccountsList";
import NewOpenAccountModal from "../../components/AccountsPage/NewOpenAccountModal";
import NewInvoiceAccountModal from "../../components/AccountsPage/NewInvoiceAccountModal";
import EditClientModal from "../../components/AccountsPage/EditClientModal";
import DeleteAccountModal from "../../components/AccountsPage/DeleteAccountModal";
import {
  getInvoiceAccounts,
  getOpenAccounts,
  createInvoiceAccount,
  createOpenAccount,
  updateClient,
  deleteOpenAccount,
  deleteInvoiceAccount,
  createMovementForOpenAccount,
  createMovementForInvoiceAccount,
  liquidateInvoiceAccount,
} from "../../api/services/accountsServices";

const AccountsPage = () => {
  const [activeTab, setActiveTab] = useState("Corrientes");
  const [openAccounts, setOpenAccounts] = useState([]);
  const [invoiceAccounts, setInvoiceAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [isOpenAccountModalOpen, setIsOpenAccountModalOpen] = useState(false);
  const [isInvoiceAccountModalOpen, setIsInvoiceAccountModalOpen] = useState(false);

  const [accountToEdit, setAccountToEdit] = useState(null);
  const [accountToDelete, setAccountToDelete] = useState(null);

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const [openData, invoiceData] = await Promise.all([
          getOpenAccounts(),
          getInvoiceAccounts(),
        ]);
        setOpenAccounts(Array.isArray(openData) ? openData : []);
        setInvoiceAccounts(Array.isArray(invoiceData) ? invoiceData : []);
      } catch (err) {
        console.error("Error al cargar cuentas:", err);
        showFeedback("danger", "No se pudieron cargar las cuentas.");
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const handleCreateOpenAccount = async (formData) => {
    try {
      const newAccount = await createOpenAccount(formData);
      setOpenAccounts((prev) => [...prev, newAccount]);
      setIsOpenAccountModalOpen(false);
      showFeedback("success", "Cuenta corriente creada correctamente.");
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  const handleCreateInvoiceAccount = async (formData) => {
    try {
      const newAccount = await createInvoiceAccount(formData);
      setInvoiceAccounts((prev) => [...prev, newAccount]);
      setIsInvoiceAccountModalOpen(false);
      showFeedback("success", "Cuenta de facturación creada correctamente.");
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  const handleEditClient = async (clientId, formData) => {
    try {
      const updatedClient = await updateClient(clientId, formData);
      const mergeClient = (acc) =>
        acc.client?.id === clientId
          ? { ...acc, client: { ...acc.client, ...updatedClient } }
          : acc;

      setOpenAccounts((prev) => prev.map(mergeClient));
      setInvoiceAccounts((prev) => prev.map(mergeClient));
      setAccountToEdit(null);
      showFeedback("success", "Datos del cliente actualizados.");
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  const handleConfirmDeleteAccount = async (account) => {
    try {
      const clientId = account.client?.id;
      if (account.accountType === "open") {
        await deleteOpenAccount(clientId);
        setOpenAccounts((prev) => prev.filter((acc) => acc.id !== account.id));
        showFeedback("success", "Cuenta corriente eliminada.");
      } else {
        await deleteInvoiceAccount(clientId);
        setInvoiceAccounts((prev) => prev.filter((acc) => acc.id !== account.id));
        showFeedback("success", "Cuenta de facturación eliminada.");
      }
      setAccountToDelete(null);
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  const handleAddMovementToOpenAccount = async (accountId, movementData) => {
    try {
      const updatedAccount = await createMovementForOpenAccount(accountId, movementData);
      setOpenAccounts((prev) =>
        prev.map((acc) => (acc.id === accountId ? { ...acc, ...updatedAccount } : acc))
      );
      showFeedback("success", "Movimiento registrado correctamente.");
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  const handleAddMovementToInvoiceAccount = async (accountId, movementData) => {
    try {
      const updatedAccount = await createMovementForInvoiceAccount(accountId, movementData);
      setInvoiceAccounts((prev) =>
        prev.map((acc) => (acc.id === accountId ? { ...acc, ...updatedAccount } : acc))
      );
      showFeedback("success", "Ticket registrado correctamente.");
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  const handleLiquidateInvoiceAccount = async (accountId) => {
    try {
      const updatedAccount = await liquidateInvoiceAccount(accountId);
      setInvoiceAccounts((prev) =>
        prev.map((acc) => (acc.id === accountId ? { ...acc, ...updatedAccount } : acc))
      );
      showFeedback("success", updatedAccount.message || "Facturación liquidada con éxito.");
    } catch (err) {
      // Extraemos el mensaje de error de la API y lo relanzamos al modal
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Error al crear la cuenta corriente.";
      throw new Error(apiMsg);
    }
  };

  return (
    <MainLayout>
      <div className="flex flex-col items-center p-6 min-h-[760px] bg-app-bg font-calibri">
        {/* Banner de notificación */}
        {feedback && (
          <div className="w-full max-w-6xl mb-4">
            <AlertBanner
              type={feedback.type}
              message={feedback.text}
              onClose={() => setFeedback(null)}
            />
          </div>
        )}

        {/* Cabecera con pestañas y botón principal */}
        <div className="w-full max-w-6xl flex flex-wrap items-center justify-between gap-4 mb-5">
          <Tabs
            tabs={["Corrientes", "Facturación"]}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          {activeTab === "Corrientes" ? (
            <Button
              variant="main"
              icon={FiPlus}
              onClick={() => setIsOpenAccountModalOpen(true)}
            >
              Nueva Cuenta Corriente
            </Button>
          ) : (
            <Button
              variant="main"
              icon={FiPlus}
              onClick={() => setIsInvoiceAccountModalOpen(true)}
            >
              Nueva Cuenta de Facturación
            </Button>
          )}
        </div>

        {/* Contenido principal */}
        {loading ? (
          <div className="w-full max-w-6xl bg-surface rounded-xl shadow-sm border border-surface-border p-12 text-center text-text-secondary text-lg">
            Cargando cuentas...
          </div>
        ) : activeTab === "Corrientes" ? (
          <OpenAccountsList
            accounts={openAccounts}
            onEdit={(account) => setAccountToEdit(account)}
            onDelete={(account) => setAccountToDelete({ ...account, accountType: "open" })}
            onAddMovement={handleAddMovementToOpenAccount}
          />
        ) : (
          <InvoiceAccountsList
            accounts={invoiceAccounts}
            onEdit={(account) => setAccountToEdit(account)}
            onDelete={(account) => setAccountToDelete({ ...account, accountType: "invoice" })}
            onAddMovement={handleAddMovementToInvoiceAccount}
            onLiquidate={handleLiquidateInvoiceAccount}
          />
        )}

        {/* Modales de alta */}
        <NewOpenAccountModal
          isOpen={isOpenAccountModalOpen}
          onClose={() => setIsOpenAccountModalOpen(false)}
          onSubmit={handleCreateOpenAccount}
        />

        <NewInvoiceAccountModal
          isOpen={isInvoiceAccountModalOpen}
          onClose={() => setIsInvoiceAccountModalOpen(false)}
          onSubmit={handleCreateInvoiceAccount}
        />

        {/* Modal de edición de cliente */}
        <EditClientModal
          isOpen={!!accountToEdit}
          account={accountToEdit}
          onClose={() => setAccountToEdit(null)}
          onSubmit={handleEditClient}
        />

        {/* Modal de confirmación de eliminación */}
        <DeleteAccountModal
          isOpen={!!accountToDelete}
          account={accountToDelete}
          onClose={() => setAccountToDelete(null)}
          onConfirm={handleConfirmDeleteAccount}
        />
      </div>
    </MainLayout>
  );
};

export default AccountsPage;
