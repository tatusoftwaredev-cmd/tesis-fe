import React, { useState } from "react";

const NewStockModal = ({ isOpen, onClose, onSubmit, products }) => {
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockDate, setStockDate] = useState(() => {
    // Fecha actual por defecto en formato YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];
    return today;
  });
  const [cantidad, setCantidad] = useState({
    kilo_amount: "",
    unit_amount: "",
    bundle_amount: "",
    bundle_size: "",
    bundle_unit: ""
  });

  const handleClose = () => {
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!selectedProduct) {
      setError("Debe seleccionar un producto");
      return;
    }

    const newStock = {
      product_id: selectedProduct.id,
      stock_date: stockDate,
      kilo_amount: cantidad.kilo_amount || null,
      unit_amount: cantidad.unit_amount || null,
      bundle_amount: cantidad.bundle_amount || null,
      bundle_size: cantidad.bundle_size || null,
      bundle_unit: cantidad.bundle_unit || null,
    };

    onSubmit(newStock);
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="bg-first-white shadow-lg p-6 w-96 border-second-blue border-2">
        <h3 className="text-xl font-bold font-calibri mb-4 text-black">Nueva Existencia</h3>
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Fecha */}
          <label className="block text-sm font-medium text-black mb-2 font-calibri">
            Fecha
          </label>
          <input
            type="date"
            name="stock_date"
            value={stockDate}
            onChange={(e) => setStockDate(e.target.value)}
            className="w-full border px-3 py-2 bg-slate-200 font-calibri"
            required
          />

          {/* Select de producto */}
          <label className="block text-sm font-medium text-black mb-2 font-calibri">
            Producto
          </label>
          <select
            name="product_id"
            value={selectedProduct?.id || ""}
            onChange={(e) => {
              const prod = products.find((p) => p.id === parseInt(e.target.value));
              setSelectedProduct(prod);
              setCantidad({
                kilo_amount: "",
                unit_amount: "",
                bundle_amount: "",
                bundle_size: "",
                bundle_unit: ""
              });
            }}
            className="w-full border text-red px-3 py-2 bg-slate-200 font-calibri"
            required
          >
            <option value="">Seleccione un producto...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.product_name}
              </option>
            ))}
          </select>

          {/* Cantidad según formato */}
          {selectedProduct && (
            <>
              {selectedProduct.format === "KILOS" && (
                <input
                  type="number"
                  name="kilo_amount"
                  placeholder="Cantidad en kilos"
                  value={cantidad.kilo_amount}
                  onChange={(e) => setCantidad({ ...cantidad, kilo_amount: e.target.value })}
                  className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                  required
                />
              )}
              {selectedProduct.format === "UNITS" && (
                <input
                  type="number"
                  name="unit_amount"
                  placeholder="Cantidad en unidades"
                  value={cantidad.unit_amount}
                  onChange={(e) => setCantidad({ ...cantidad, unit_amount: e.target.value })}
                  className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                  required
                />
              )}
              {selectedProduct.format === "BUNDLE_KILOS" && (
                <>
                  <input
                    type="number"
                    name="bundle_amount"
                    placeholder="Cantidad de bultos"
                    value={cantidad.bundle_amount}
                    onChange={(e) => setCantidad({ ...cantidad, bundle_amount: e.target.value })}
                    className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                    required
                  />
                  <input
                    type="number"
                    name="bundle_size"
                    placeholder="Kilos por bulto"
                    value={cantidad.bundle_size}
                    onChange={(e) => setCantidad({ ...cantidad, bundle_size: e.target.value })}
                    className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                    required
                  />
                </>
              )}
              {selectedProduct.format === "BUNDLE_UNITS" && (
                <>
                  <input
                    type="number"
                    name="bundle_amount"
                    placeholder="Cantidad de bultos"
                    value={cantidad.bundle_amount}
                    onChange={(e) => setCantidad({ ...cantidad, bundle_amount: e.target.value })}
                    className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                    required
                  />
                  <input
                    type="number"
                    name="bundle_unit"
                    placeholder="Unidades por bulto"
                    value={cantidad.bundle_unit}
                    onChange={(e) => setCantidad({ ...cantidad, bundle_unit: e.target.value })}
                    className="w-full border px-3 py-2 bg-slate-200 font-calibri"
                    required
                  />
                </>
              )}
            </>
          )}

          {error && <p className="text-red-600 text-sm">{error}</p>}

          {/* Botones */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-second-gray rounded font-calibri text-white border-second-blue border-2 hover:bg-third-gray"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-third-blue text-white rounded font-calibri border-second-blue border-2 hover:bg-fourth-blue"
            >
              Crear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewStockModal;
