import React, { useState, useEffect } from "react";
import SuppliersList from "../../components/SuppliersPage/SuppliersList";
import MainLayout from "../../components/Common/MAinLayout";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier, addProductToSupplier, removeProductFromSupplier} from "../../api/services/suppliersServices";
import { getProducts } from "../../api/services/productsServices";
import AddButton from "../../components/Common/AddButton";
import NewSupplierModal from "../../components/SuppliersPage/NewSupplierModal";
import EditSupplierModal from "../../components/SuppliersPage/EditSupplierModal";
import DeleteSupplierModal from "../../components/SuppliersPage/DeleteSupplierModal";
import AddProductToSupplierModal from "../../components/SuppliersPage/AddProductToSupplierModal";
import RemoveProductFromSupplierModal from "../../components/SuppliersPage/RemoveProductFromSupplierModal";

const SuppliersPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isRemoveProductModalOpen, setIsRemoveProductModalOpen] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState(null);  
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Cargar suppliers desde la API
   useEffect(() => {
    const fetchData = async () => {
      try {
        const suppliersData = await getSuppliers();
        const productsData = await getProducts();
        setSuppliers(suppliersData);
        setProducts(productsData);
      } catch (err) {
        console.error("Error al cargar datos:", err);
      }
    };
    fetchData();
  }, []);

  const handleAddSupplier = () => {
    setIsModalOpen(true);
  };

  const handleCreateSupplier = async (formData) => {
    try {
      const newSupplier = await createSupplier(formData);
      setSuppliers((prev) => [...prev, newSupplier]);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (supplier) => {
    setSelectedSupplier(supplier);
    setIsEditModalOpen(true);
  };

  const handleUpdateSupplier = async (id, formData) => {
    try {
      const updatedSupplier = await updateSupplier(id, formData);
      setSuppliers((prev) =>
        prev.map((s) => (s.id === updatedSupplier.id ? updatedSupplier : s))
      );
      setIsEditModalOpen(false);
      setSelectedSupplier(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = (supplier) => {
    setSelectedSupplier(supplier);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async (id) => {
    try {
      await deleteSupplier(id);
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
      setIsDeleteModalOpen(false);
      setSelectedSupplier(null);
    } catch (err) {
      console.error("Error al eliminar proveedor:", err);
    }
  };

  const handleAddProduct = (supplier) => {
    setSelectedSupplier(supplier);
    setIsAddProductModalOpen(true);
  };

  const handleConfirmAddProduct = async (supplierId, productId) => {
    try {
      const updatedSupplier = await addProductToSupplier(supplierId, productId);
      setSuppliers((prev) =>
        prev.map((s) => (s.id === updatedSupplier.id ? updatedSupplier : s))
      );
      setIsAddProductModalOpen(false);
      setSelectedSupplier(null);
    } catch (err) {
      console.error(err);
    }
  };
  const handleRemoveProduct = (supplier, product) => {
    setSelectedSupplier(supplier);
    setSelectedProduct(product);
    setIsRemoveProductModalOpen(true);
  };

  const handleConfirmRemoveProduct = async (supplierId, productId) => {
    try {
      const updatedSupplier = await removeProductFromSupplier(supplierId, productId);
      setSuppliers((prev) =>
        prev.map((s) => (s.id === updatedSupplier.id ? updatedSupplier : s))
      );
      setIsRemoveProductModalOpen(false);
      setSelectedSupplier(null);
      setSelectedProduct(null);
    } catch (err) {
      console.error("Error al quitar producto:", err);
    }
  };

   return (
    <MainLayout>
      <div className="w-full min-h-[760px] flex flex-col lg:flex-row items-start justify-between gap-6">
        <div className="flex-1 w-full">
          <SuppliersList
            suppliers={suppliers}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddProduct={handleAddProduct}
            onRemoveProduct={handleRemoveProduct}
          />
        </div>

        <div className="shrink-0">
          <AddButton text="Nuevo Proveedor" onClick={handleAddSupplier} />
        </div>

        <NewSupplierModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateSupplier}
        />
        <EditSupplierModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          supplier={selectedSupplier}
          onSubmit={handleUpdateSupplier}
        />
        <DeleteSupplierModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          supplier={selectedSupplier}
          onConfirm={handleConfirmDelete}
        />
        <AddProductToSupplierModal
          isOpen={isAddProductModalOpen}
          onClose={() => setIsAddProductModalOpen(false)}
          supplier={selectedSupplier}
          products={products}
          onSubmit={handleConfirmAddProduct}
        />
        <RemoveProductFromSupplierModal
          isOpen={isRemoveProductModalOpen}
          onClose={() => setIsRemoveProductModalOpen(false)}
          supplier={selectedSupplier}
          product={selectedProduct}
          onConfirm={handleConfirmRemoveProduct}
        />
      </div>
    </MainLayout>
  );
};

export default SuppliersPage;
