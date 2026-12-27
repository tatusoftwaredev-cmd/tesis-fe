import React, { useEffect, useState } from "react";
import { FiCpu, FiList, FiRefreshCw } from "react-icons/fi";
import AiSuggestionsPanel from "../../components/OrdersPage/AiSuggestionsPanel";
import PendingOrdersList from "../../components/OrdersPage/PendingOrdersList";
import {
  getGroups,
  getSuppliers,
  getOrders,
  trainAiOrderModel,
} from "../../api/services/ordersServices";
import { getCurrentUser } from "../../api/services/authService";
import MainLayout from "../../components/Common/MainLayout";

const OrdersPage = () => {
  const user = getCurrentUser();
  const isAdmin = user?.role === "ADMIN";

  const [activeTab, setActiveTab] = useState(isAdmin ? "ai" : "orders");
  const [groups, setGroups] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [training, setTraining] = useState(false);
  const [trainResult, setTrainResult] = useState("");
  const [error, setError] = useState("");

  const loadAllData = async () => {
    setError("");
    try {
      const [ordersData, groupsData, suppliersData] = await Promise.all([
        getOrders().catch(() => []),
        isAdmin ? getGroups().catch(() => []) : Promise.resolve([]),
        isAdmin ? getSuppliers().catch(() => []) : Promise.resolve([]),
      ]);

      console.log("Groups recibidos:", groupsData);

      setOrders(Array.isArray(ordersData) ? ordersData : ordersData?.orders || []);
      setGroups(Array.isArray(groupsData) ? groupsData : groupsData?.groups || []);
      setSuppliers(Array.isArray(suppliersData) ? suppliersData : suppliersData?.suppliers || []);
    } catch (err) {
      setError(err.response?.data?.error || "Error al cargar datos de pedidos.");
    }
  };


  useEffect(() => {
    loadAllData();
  }, []);

  const handleTrainModel = async () => {
    setTraining(true);
    setTrainResult("");
    setError("");
    try {
      const res = await trainAiOrderModel(100);
      setTrainResult(
        `Modelo actualizado (${res.real_orders_used} pedidos reales · MAE: ${res.mean_absolute_error})`
      );
    } catch (err) {
      setError(err.response?.data?.error || "Error al entrenar el modelo de IA.");
    } finally {
      setTraining(false);
    }
  };
;



 const pendingCount = Array.isArray(orders)
  ? orders.filter((order) => order.status === "PENDING").length
  : 0;


  return (
    <MainLayout>
      <div className="w-full max-w-7xl mx-auto space-y-6">
        {/* Encabezado y botón de entrenamiento (solo ADMIN) */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isAdmin ? "Gestión de Pedidos e IA" : "Recepción de Pedidos"}
            </h1>
            <p className="text-sm text-gray-500">
              {isAdmin
                ? "Genera reposiciones inteligentes y registra la recepción de mercadería."
                : "Consulta los pedidos pendientes y registra la recepción de mercadería."}
            </p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-3">
              {trainResult && (
                <span className="text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-lg">
                  {trainResult}
                </span>
              )}
              <button
                onClick={handleTrainModel}
                disabled={training}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                <FiRefreshCw className={training ? "animate-spin" : ""} />
                {training ? "Entrenando Red..." : "Re-entrenar IA"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Pestañas */}
        <div className="flex gap-2 border-b border-gray-200">
          {isAdmin && (
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
                activeTab === "ai"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <FiCpu /> Sugerencias Inteligentes
            </button>
          )}

          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
              activeTab === "orders"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <FiList /> Pedidos y Recepción
            {pendingCount > 0 && (
              <span className="ml-1 bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        </div>

        {/* Contenido de la pestaña activa */}
        <div className="w-full min-h-[760px] flex flex-col">
          {isAdmin && activeTab === "ai" ? (
            <AiSuggestionsPanel
              groups={groups}
              suppliers={suppliers}
              onOrdersCreated={loadAllData}
            />
          ) : (
            <PendingOrdersList
              orders={orders}
              onRefresh={loadAllData}
              isAdmin={isAdmin}
            />
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default OrdersPage;
