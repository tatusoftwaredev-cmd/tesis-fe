import React, { useState, useMemo } from "react";
import {
  FiEdit,
  FiTrash,
  FiChevronDown,
  FiChevronRight,
  FiSearch,
  FiPlus,
} from "react-icons/fi";
import Button from "../../components/Common/Button";
import Badge from "../../components/Common/Badge";
import AddMovementToOpenAccountModal from "./AddMovementToOpenAccountModal";

const ITEMS_PER_PAGE = 15;
const MOVEMENTS_PER_PAGE = 8;

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const cleanDate = String(dateStr).split("T")[0];
  const parts = cleanDate.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const formatCurrency = (val) => {
  const num = Number(val || 0);
  return num.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const OpenAccountsList = ({ accounts, onEdit, onDelete, onAddMovement }) => {
  const [expandedAccountId, setExpandedAccountId] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [vatFilter, setVatFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [movPages, setMovPages] = useState({});

  const VAT_LABELS = {
    RI: "Responsable Inscripto",
    CF: "Consumidor Final",
    MO: "Monotributista",
    EX: "Exento",
  };

  const filteredAccounts = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return accounts.filter((acc) => {
      const client = acc.client || {};
      const matchesVat =
        vatFilter === "ALL" ||
        client.vat_status === vatFilter ||
        client.vat_status === VAT_LABELS[vatFilter];
      const matchesSearch =
        !term ||
        (client.client_name || "").toLowerCase().includes(term) ||
        (client.client_code || "").toLowerCase().includes(term) ||
        (client.client_email || "").toLowerCase().includes(term) ||
        (client.phone_number || "").toLowerCase().includes(term);

      return matchesVat && matchesSearch;
    });
  }, [accounts, searchTerm, vatFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAccounts = filteredAccounts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const toggleExpand = (id) => {
    setExpandedAccountId((prev) => (prev === id ? null : id));
  };

  const handleAddMovementClick = (account) => {
    setSelectedAccount(account);
    setIsMovementModalOpen(true);
  };
  return (
    <div className="w-full max-w-6xl bg-surface rounded-xl shadow-sm border border-surface-border overflow-hidden font-calibri">
      <div className="bg-table-title-bg text-table-title-text px-5 py-3 text-center text-2xl font-bold border-b border-surface-border">
        Cuentas Corrientes
      </div>

      <div className="bg-surface-subtle px-4 py-3 border-b border-surface-border flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Buscar cliente, CUIT, correo o teléfono..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 bg-input-bg border border-input-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-input-focus"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-sm font-semibold text-text-secondary">IVA:</span>
          <select
            value={vatFilter}
            onChange={(e) => {
              setVatFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-input-bg border border-input-border rounded-lg px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:border-input-focus"
          >
            <option value="ALL">Todos</option>
            <option value="RI">Responsable Inscripto (RI)</option>
            <option value="CF">Consumidor Final (CF)</option>
            <option value="MO">Monotributista (MO)</option>
            <option value="EX">Exento (EX)</option>
          </select>
        </div>
      </div>

      <div className="min-h-[620px] flex flex-col justify-between">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="bg-table-header-bg text-table-header-text text-left text-sm font-bold uppercase tracking-wider border-b border-surface-border">
              <th className="p-3 w-[25%]">Cliente</th>
              <th className="p-3 w-[22%]">Correo</th>
              <th className="p-3 w-[15%]">Teléfono</th>
              <th className="p-3 w-[10%] text-center">IVA</th>
              <th className="p-3 w-[14%] text-right">Saldo</th>
              <th className="p-3 w-[14%] text-center bg-table-actions-header-bg text-table-actions-header-text border-l border-surface-border">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {paginatedAccounts.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-text-muted italic">
                  No se encontraron cuentas corrientes.
                </td>
              </tr>
            ) : (
              paginatedAccounts.map((account, index) => {
                const isExpanded = expandedAccountId === account.id;
                const movements = account.movements || [];
                const currentMovPage = movPages[account.id] || 1;
                const totalMovPages = Math.max(1, Math.ceil(movements.length / MOVEMENTS_PER_PAGE));
                const safeMovPage = Math.min(currentMovPage, totalMovPages);
                const paginatedMovements = movements.slice(
                  (safeMovPage - 1) * MOVEMENTS_PER_PAGE,
                  safeMovPage * MOVEMENTS_PER_PAGE
                );

                return (
                  <React.Fragment key={account.id}>
                    <tr
                      className={`group ${
                        index % 2 === 0 ? "bg-table-row-even" : "bg-table-row-odd"
                      } hover:bg-table-row-hover cursor-pointer transition-colors`}
                      onClick={() => toggleExpand(account.id)}
                    >
                      <td className="p-3 truncate font-semibold text-text-primary">
                        <div className="flex items-center gap-1.5">
                          {isExpanded ? (
                            <FiChevronDown className="shrink-0 text-text-secondary" />
                          ) : (
                            <FiChevronRight className="shrink-0 text-text-secondary" />
                          )}
                          <span className="truncate">{account.client?.client_name}</span>
                        </div>
                      </td>
                      <td className="p-3 truncate text-text-secondary text-sm">
                        {account.client?.client_email || "-"}
                      </td>
                      <td className="p-3 truncate text-text-secondary text-sm">
                        {account.client?.phone_number || "-"}
                      </td>
                      <td className="p-3 text-center">
                        <Badge variant="neutral">{account.client?.vat_status}</Badge>
                      </td>
                      <td
                        className={`p-3 text-right font-bold text-sm ${
                          account.balance > 0
                            ? "text-status-danger"
                            : account.balance < 0
                            ? "text-status-success"
                            : "text-text-secondary"
                        }`}
                      >
                        ${formatCurrency(account.balance)}
                      </td>
                      <td
                        onClick={(e) => e.stopPropagation()}
                        className="p-3 bg-table-actions-cell-bg group-hover:bg-table-actions-cell-hover border-l border-surface-border transition-colors"
                      >
                        <div className="flex justify-center items-center gap-3">
                          <button
                            type="button"
                            className="inline-flex items-center text-status-info hover:opacity-75 font-semibold text-sm cursor-pointer transition-opacity"
                            onClick={() => onEdit(account)}
                          >
                            <FiEdit className="mr-1" /> Editar
                          </button>
                          <button
                            type="button"
                            className="inline-flex items-center text-status-danger hover:opacity-75 font-semibold text-sm cursor-pointer transition-opacity"
                            onClick={() => onDelete(account)}
                          >
                            <FiTrash className="mr-1" /> Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td
                          colSpan="6"
                          className="bg-table-expanded-bg p-5 border-t border-surface-border"
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap justify-between items-center gap-2">
                              <p className="font-bold text-text-primary text-base">
                                Historial de Movimientos ({movements.length})
                              </p>
                              <p className="text-sm font-semibold text-text-secondary">
                                Saldo Actual:{" "}
                                <span
                                  className={`font-bold text-base ${
                                    account.balance > 0
                                      ? "text-status-danger"
                                      : "text-status-success"
                                  }`}
                                >
                                  ${formatCurrency(account.balance)}
                                </span>
                              </p>
                            </div>

                            {movements.length > 0 ? (
                              <>
                                <div className="rounded-lg border border-surface-border overflow-hidden bg-surface">
                                  <table className="w-full table-fixed border-collapse text-sm">
                                    <thead>
                                      <tr className="bg-table-header-bg/60 text-table-header-text text-left text-xs font-bold uppercase">
                                        <th className="border-b border-surface-border px-3 py-2 w-[14%]">
                                          Fecha
                                        </th>
                                        <th className="border-b border-surface-border px-3 py-2 w-[13%]">
                                          Tipo
                                        </th>
                                        <th className="border-b border-surface-border px-3 py-2 w-[16%] text-right">
                                          Monto
                                        </th>
                                        <th className="border-b border-surface-border px-3 py-2 w-[17%]">
                                          Comprobante
                                        </th>
                                        <th className="border-b border-surface-border px-3 py-2 w-[40%]">
                                          Descripción
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-surface-border">
                                      {paginatedMovements.map((m) => {
                                        const isNegative = m.value < 0;
                                        const badgeVariant =
                                          m.type === "TICKET"
                                            ? "danger"
                                            : m.type === "PAGO"
                                            ? "success"
                                            : "warning";

                                        return (
                                          <tr
                                            key={m.id}
                                            className="hover:bg-table-row-hover transition-colors"
                                          >
                                            <td className="px-3 py-2 text-text-secondary">
                                              {formatDate(m.movement_date)}
                                            </td>
                                            <td className="px-3 py-2">
                                              <Badge variant={badgeVariant}>{m.type}</Badge>
                                            </td>
                                            <td
                                              className={`px-3 py-2 text-right font-bold ${
                                                isNegative
                                                  ? "text-status-success"
                                                  : "text-status-danger"
                                              }`}
                                            >
                                              {isNegative ? "-" : "+"}${formatCurrency(m.amount)}
                                            </td>
                                            <td className="px-3 py-2 font-mono text-text-secondary truncate">
                                              {m.number || "-"}
                                            </td>
                                            <td className="px-3 py-2 text-text-secondary truncate">
                                              {m.description || "-"}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                                {totalMovPages > 1 && (
                                  <div className="flex justify-end items-center gap-2 text-xs text-text-secondary">
                                    <button
                                      type="button"
                                      disabled={safeMovPage === 1}
                                      onClick={() =>
                                        setMovPages((prev) => ({
                                          ...prev,
                                          [account.id]: safeMovPage - 1,
                                        }))
                                      }
                                      className="px-2.5 py-1 bg-surface border border-surface-border rounded-md disabled:opacity-40 hover:bg-surface-subtle cursor-pointer"
                                    >
                                      Anterior
                                    </button>
                                    <span>
                                      Página {safeMovPage} de {totalMovPages}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={safeMovPage === totalMovPages}
                                      onClick={() =>
                                        setMovPages((prev) => ({
                                          ...prev,
                                          [account.id]: safeMovPage + 1,
                                        }))
                                      }
                                      className="px-2.5 py-1 bg-surface border border-surface-border rounded-md disabled:opacity-40 hover:bg-surface-subtle cursor-pointer"
                                    >
                                      Siguiente
                                    </button>
                                  </div>
                                )}
                              </>
                            ) : (
                              <p className="text-text-muted italic text-sm bg-surface p-3 border border-surface-border rounded-lg">
                                Sin movimientos registrados.
                              </p>
                            )}

                            <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="main"
                                size="sm"
                                icon={FiPlus}
                                onClick={() => handleAddMovementClick(account)}
                              >
                                Agregar movimiento
                              </Button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="bg-surface-subtle px-4 py-3 border-t border-surface-border flex justify-between items-center text-sm text-text-secondary">
            <span>
              Mostrando {paginatedAccounts.length} de {filteredAccounts.length} cuentas
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-3 py-1 bg-surface border border-surface-border rounded-lg disabled:opacity-40 hover:bg-table-row-hover cursor-pointer"
              >
                Anterior
              </button>
              <span className="font-semibold text-text-primary">
                Página {safePage} de {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1 bg-surface border border-surface-border rounded-lg disabled:opacity-40 hover:bg-table-row-hover cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedAccount && (
        <AddMovementToOpenAccountModal
          isOpen={isMovementModalOpen}
          onClose={() => setIsMovementModalOpen(false)}
          accountId={selectedAccount.id}
          onSubmit={async (movementData) => {
            await onAddMovement(selectedAccount.id, movementData);
            setIsMovementModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default OpenAccountsList;
