import React, { useState, useEffect } from "react";
import AddButton from "../../components/Common/AddButton";
import Tabs from "../../components/Common/Tabs";
import StockList from "../../components/InventoryPage/Stocks/StockList";
import ProductsList from "../../components/InventoryPage/Products/ProductsList";
import GroupsList from "../../components/InventoryPage/Groups/GroupsList";
import MainLayout from "../../components/Common/MAinLayout";

import { createProduct, getProducts, updateProduct, deleteProduct } from "../../api/services/productsServices";
import NewProductModal from "../../components/InventoryPage/Products/NewProductModal";
import EditProductModal from "../../components/InventoryPage/Products/EditProductModal";
import DeleteProductModal from "../../components/InventoryPage/Products/DeleteProductModal";

import { getGroups, createGroup, updateGroup, deleteGroup } from "../../api/services/groupsServices";
import NewGroupModal from "../../components/InventoryPage/Groups/NewGroupModal";
import EditGroupModal from "../../components/InventoryPage/Groups/EditGroupModal";
import DeleteGroupModal from "../../components/InventoryPage/Groups/DeleteGroupModal";

import { getStocksByDate, getStockById, getStockByProductId, createStock, updateStock, deleteStock } from "../../api/services/stockServices";
import NewStockModal from "../../components/InventoryPage/Stocks/NewStockModal";
import DeleteStockModal from "../../components/InventoryPage/Stocks/DeleteStockModal";

const InventoryPage = () => {
  const [activeTab, setActiveTab] = useState("Inventario");

 // STOCKS (con fecha dinámica por defecto en hoy)
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedStockDate, setSelectedStockDate] = useState(todayStr);
  const [stocks, setStocks] = useState([]);


  //PRODUCTOS
  const [products, setProducts] = useState([]);
  const [isCreateProductModalOpen, setIsCreateProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [isDeleteProductModalOpen, setIsDeleteProductModalOpen] = useState(false);
  const handleNewProduct = () => setIsCreateProductModalOpen(true);
  const handleCloseCreateProductModal = () => setIsCreateProductModalOpen(false);

  //GRUPOS
  const [groups, setGroups] = useState([])
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [isEditGroupModalOpen, setIsEditGroupModalOpen] = useState(false);
  const [isDeleteGroupModalOpen, setIsDeleteGroupModalOpen] = useState(false);
  const handleNewGroup = () => setIsCreateGroupModalOpen(true);
  const handleCloseCreateGroupModal = () => setIsCreateGroupModalOpen(false);

  const [error, setError] = useState("");

  //STOCKS
  
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const data = await getStocksByDate(selectedStockDate);
        setStocks(data || []);
      } catch (err) {
        setError(err.message || "Error al obtener los stocks");
      }
    };
    fetchStocks();
  }, [selectedStockDate]);

  const handleCreateStock = async (newStockPayload) => {
    try {
      const created = await createStock({
        ...newStockPayload,
        stock_date: selectedStockDate,
      });
      setStocks((prev) => [created, ...prev]);
    } catch (err) {
      console.error("Error al crear stock:", err);
      alert(err?.response?.data?.error || err.message || "Error al crear existencia");
    }
  };

  const handleEditStock = async (stock, updatedFields) => {
    try {
      const payload = {
        stock_date: stock.stock_date || selectedStockDate,
        ...updatedFields,
      };
      const updated = await updateStock(stock.id, payload);
      setStocks((prev) => prev.map((s) => (s.id === stock.id ? updated : s)));
    } catch (err) {
      console.error("Error al actualizar stock:", err);
      alert(err?.response?.data?.error || err.message || "Error al actualizar existencia");
    }
  };

  const handleDeleteStock = async (id) => {
    try {
      await deleteStock(id);
      setStocks((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Error al eliminar stock:", err);
      alert(err?.response?.data?.error || err.message || "Error al eliminar existencia");
    }
  };

//PRODUCTOS
useEffect(() => {
  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
      } catch (err) {
        setError(err.message || "Error al obtener los productos");
      }
    };
      fetchProducts();
}, []);

const handleCreateProduct = async (newProduct) => {
  try {
    const created = await createProduct(newProduct);
    console.log(newProduct)
    setProducts((prev) => [...prev, created]); // actualizar tabla
    setIsCreateProductModalOpen(false);
  } catch (err) {
    setError(err.message);
  }
};

const handleEditProduct = (product) => {
  setSelectedProduct(product);
  setIsEditProductModalOpen(true);
};
  
const handleUpdateProduct = async (updatedProduct) => {
  try {
    const res = await updateProduct(selectedProduct.id, updatedProduct);
    // Actualizar la lista en memoria
    setProducts((prev) =>
      prev.map((p) => (p.id === selectedProduct.id ? res : p))
    );
    setIsEditProductModalOpen(false);
    setSelectedProduct(null);
  } catch (err) {
    console.error(err);
  }
};
  
const handleDeleteProduct = (product) => {
  console.log(product, "1");
  setSelectedProduct(product);
  console.log(selectedProduct, "2");
  setIsDeleteProductModalOpen(true);
};
  
const handleConfirmDeleteProduct = async (id) => {
  try {
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setIsDeleteProductModalOpen(false);
    setSelectedProduct(null);
  } catch (err) {
    console.error(err);
  }
};

//GRUPOS
useEffect(() => {
  const fetchGroups = async () => {
    try {
      const data = await getGroups();
      setGroups(data);
    } catch (err) {
      setError(err.message || "Error al obtener los grupos");
    }
  };
  fetchGroups();
}, []);

const handleCreateGroup = async (newGroup) => {
  try {
    const created = await createGroup(newGroup);
    setGroups((prev) => [...prev, created]); // actualizar tabla
    setIsCreateGroupModalOpen(false);
  } catch (err) {
    setError(err.message);
  }
};

const handleEditGroup = (group) => {
    setSelectedGroup(group);
    setIsEditGroupModalOpen(true);
  };
  
const handleUpdateGroup = async (updatedGroup) => {
  
  try {
    const res = await updateGroup(selectedGroup.id, updatedGroup);
    // Actualizar la lista en memoria
    setGroups((prev) =>
      prev.map((g) => (g.id === selectedGroup.id ? res : g))
    );
    setIsEditGroupModalOpen(false);
    setSelectedGroup(null);
  } catch (err) {
    console.error(err);
  }
};

const handleDeleteGroup = (group) => {
  setSelectedGroup(group);
  setIsDeleteGroupModalOpen(true);
};

const handleConfirmDeleteGroup = async (id) => {
  try {
    await deleteGroup(id);
    setGroups((prev) => prev.filter((g) => g.id !== id));
    setIsDeleteGroupModalOpen(false);
    setSelectedGroup(null);
  } catch (err) {
    console.error(err);
  }
};

  return (
    <MainLayout>
      <div className="w-full space-y-6">
        {/* Pestañas */}
        <Tabs
          tabs={["Inventario", "Productos", "Grupos"]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {error && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Subpáginas según pestaña activa con altura mínima uniforme */}
        <div className="w-full min-h-[760px] flex flex-col">
          {/* Pestaña Inventario */}
          {activeTab === "Inventario" && (
            <div className="w-full">
              <StockList
                stocks={stocks}
                products={products}
                groups={groups}
                selectedDate={selectedStockDate}
                onDateChange={setSelectedStockDate}
                onCreate={handleCreateStock}
                onEdit={handleEditStock}
                onDelete={handleDeleteStock}
              />
            </div>
          )}

          {/* Pestaña Productos */}
          {activeTab === "Productos" && (
            <div className="w-full flex flex-col lg:flex-row items-start justify-between gap-6">
              <div className="flex-1 w-full">
                <ProductsList
                  products={products}
                  groups={groups}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                />
              </div>
              <div className="shrink-0">
                <AddButton text="Nuevo producto" onClick={handleNewProduct} />
              </div>

              <NewProductModal
                groups={groups}
                isOpen={isCreateProductModalOpen}
                onClose={handleCloseCreateProductModal}
                onSubmit={handleCreateProduct}
              />
              {isEditProductModalOpen && (
                <EditProductModal
                  isOpen={isEditProductModalOpen}
                  product={selectedProduct}
                  groups={groups}
                  onClose={() => setIsEditProductModalOpen(false)}
                  onSubmit={handleUpdateProduct}
                />
              )}
              <DeleteProductModal
                isOpen={isDeleteProductModalOpen}
                product={selectedProduct}
                onClose={() => setIsDeleteProductModalOpen(false)}
                onConfirm={handleConfirmDeleteProduct}
              />
            </div>
          )}

          {/* Pestaña Grupos */}
          {activeTab === "Grupos" && (
            <div className="w-full flex flex-col lg:flex-row items-start justify-between gap-6">
              <div className="flex-1 w-full">
                <GroupsList
                  groups={groups}
                  onEdit={handleEditGroup}
                  onDelete={handleDeleteGroup}
                />
              </div>
              <div className="shrink-0">
                <AddButton text="Nuevo grupo" onClick={handleNewGroup} />
              </div>

              <NewGroupModal
                isOpen={isCreateGroupModalOpen}
                onClose={handleCloseCreateGroupModal}
                onSubmit={handleCreateGroup}
              />
              {isEditGroupModalOpen && (
                <EditGroupModal
                  isOpen={isEditGroupModalOpen}
                  group={selectedGroup}
                  onClose={() => setIsEditGroupModalOpen(false)}
                  onSubmit={handleUpdateGroup}
                />
              )}
              <DeleteGroupModal
                isOpen={isDeleteGroupModalOpen}
                group={selectedGroup}
                onClose={() => setIsDeleteGroupModalOpen(false)}
                onConfirm={handleConfirmDeleteGroup}
              />
            </div>
          )}
        </div>
      </div>
    </MainLayout>
);
};

export default InventoryPage;
