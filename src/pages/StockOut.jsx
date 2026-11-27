import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FaArrowUp, FaSave, FaUser, FaUserTie, FaFileInvoice, FaPhoneAlt, FaBox } from "react-icons/fa";
import SearchableSelect from "../components/SearchableSelect";

export default function StockOut() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [salesUsers, setSalesUsers] = useState([]);
  const [salesSearch, setSalesSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    productId: "",
    warehouseId: "",
    quantity: "",
    referenceNo: "",
    customer: "",
    customerPhone: "",
    salesPerson: "",
    salesPersonName: "",
    invoiceNumber: "",
    notes: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
      const [prodRes, whRes, userRes] = await Promise.all([
        axios.get(`${baseUrl}/stock/products`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${baseUrl}/stock/warehouses`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${baseUrl}/users/sales-list?includeRoles=sales,branchManager,admin`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: { data: { users: [] } } })),
      ]);

      if (prodRes.data.status === "success") {
        setProducts(prodRes.data.data);
        if (prodRes.data.data.length > 0) {
          setFormData((prev) => ({ ...prev, productId: prodRes.data.data[0]._id }));
        }
      }
      if (whRes.data.status === "success") setWarehouses(whRes.data.data);
      
      const fetchedUsers = userRes.data?.data?.users || userRes.data?.data || [];
      if (Array.isArray(fetchedUsers)) {
        setSalesUsers(fetchedUsers);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load products/warehouses");
    } finally {
      setLoading(false);
    }
  };

  const handleSalesPersonChange = (e) => {
    const selectedId = e.target.value;
    const foundUser = salesUsers.find((u) => u._id === selectedId);
    setFormData((prev) => ({
      ...prev,
      salesPerson: selectedId,
      salesPersonName: foundUser ? foundUser.name : "",
    }));
  };

  const filteredSalesUsers = salesUsers.filter((u) => {
    if (!salesSearch) return true;
    const q = salesSearch.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productId || !formData.quantity) {
      toast.error("Please select a product and enter quantity");
      return;
    }

    const selectedProduct = products.find((p) => p._id === formData.productId);
    if (selectedProduct && selectedProduct.currentStock < Number(formData.quantity)) {
      toast.error(`Insufficient stock! Available quantity is ${selectedProduct.currentStock}`);
      return;
    }

    setSubmitting(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
      const payload = {
        transactionType: "stock_out",
        productId: formData.productId,
        warehouseId: formData.warehouseId || undefined,
        quantity: Number(formData.quantity),
        referenceNo: formData.referenceNo || `OUT-${Date.now()}`,
        customer: formData.customer || undefined,
        customerPhone: formData.customerPhone || undefined,
        salesPerson: formData.salesPerson || undefined,
        salesPersonName: formData.salesPersonName || undefined,
        invoiceNumber: formData.invoiceNumber || undefined,
        notes: formData.notes || "Stock Out Entry",
      };

      const res = await axios.post(`${baseUrl}/stock/movements`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.status === "success") {
        toast.success("Stock Out entry saved!");
        navigate("/stock/history");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to record Stock Out entry");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProduct = products.find((p) => p._id === formData.productId);

  const productOptions = products.map((p) => {
    const isOutOfStock = Number(p.currentStock || 0) <= 0;
    return {
      value: p._id,
      label: p.name,
      subLabel: `SKU: ${p.sku}${p.category?.name ? ` • ${p.category.name}` : ""}${
        p.brand?.name ? ` • ${p.brand.name}` : ""
      }`,
      badge: `${p.currentStock || 0} ${p.unit?.shortName || "units"}`,
      badgeColor: isOutOfStock
        ? "bg-red-50 text-red-600 border border-red-200"
        : "bg-emerald-50 text-emerald-700 border border-emerald-200",
      searchKey: `${p.name} ${p.sku} ${p.category?.name || ""} ${p.brand?.name || ""}`,
    };
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
          <FaArrowUp className="text-rose-600" />
          Stock Out Entry
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Record outgoing stock dispatches with customer, sales executive, and invoice info
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center bg-white border border-gray-100 rounded-xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-rose-500 mx-auto"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
              <span>Select Product *</span>
              {selectedProduct && (
                <span className="text-[11px] font-semibold text-gray-500">
                  Available:{" "}
                  <strong className={Number(selectedProduct.currentStock || 0) > 0 ? "text-emerald-600" : "text-rose-600"}>
                    {selectedProduct.currentStock || 0} {selectedProduct.unit?.shortName || "units"}
                  </strong>
                </span>
              )}
            </label>
            <SearchableSelect
              options={productOptions}
              value={formData.productId}
              onChange={(val) => setFormData((prev) => ({ ...prev, productId: val }))}
              placeholder="Search product by name, SKU, brand..."
              defaultLabel="Select Product"
              icon={FaBox}
              required={true}
              focusColor="rose"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Source Warehouse</label>
              <select
                value={formData.warehouseId}
                onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
              >
                <option value="">General Location</option>
                {warehouses.map((w) => (
                  <option key={w._id} value={w._id}>{w.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Dispatch Quantity *</label>
              <input
                type="number"
                required
                min="1"
                max={selectedProduct?.currentStock || 999999}
                placeholder="Enter outward quantity..."
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Customer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <FaUser className="text-gray-400 text-[10px]" /> Customer / Client Name
              </label>
              <input
                type="text"
                placeholder="e.g. Ramesh Kumar"
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <FaPhoneAlt className="text-gray-400 text-[10px]" /> Customer Contact Number
              </label>
              <input
                type="text"
                placeholder="e.g. +91 9876543210"
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Sales Person & Invoice Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <FaUserTie className="text-gray-400 text-[10px]" /> Sales Executive / Rep
                </span>
                {salesUsers.length > 0 && (
                  <span className="text-[10px] text-gray-400 font-normal">
                    {filteredSalesUsers.length} available
                  </span>
                )}
              </label>
              {salesUsers.length > 0 ? (
                <div className="space-y-1.5">
                  {salesUsers.length > 6 && (
                    <input
                      type="text"
                      placeholder="Search by name, email or role..."
                      value={salesSearch}
                      onChange={(e) => setSalesSearch(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-rose-500"
                    />
                  )}
                  <select
                    value={formData.salesPerson}
                    onChange={handleSalesPersonChange}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white cursor-pointer"
                  >
                    <option value="">Select Sales Person (Optional)</option>
                    {filteredSalesUsers.filter((u) => u.role === "sales").length > 0 && (
                      <optgroup label="Sales Executives">
                        {filteredSalesUsers
                          .filter((u) => u.role === "sales")
                          .map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.name} (sales)
                            </option>
                          ))}
                      </optgroup>
                    )}
                    {filteredSalesUsers.filter((u) => u.role !== "sales").length > 0 && (
                      <optgroup label="Branch Managers & Admins">
                        {filteredSalesUsers
                          .filter((u) => u.role !== "sales")
                          .map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.name} ({u.role})
                            </option>
                          ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. Amit Sharma (Sales Rep)"
                  value={formData.salesPersonName}
                  onChange={(e) => setFormData({ ...formData, salesPersonName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <FaFileInvoice className="text-gray-400 text-[10px]" /> Invoice / Bill Number
              </label>
              <input
                type="text"
                placeholder="e.g. INV-2026-0045"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Reference / Dispatch Order No.</label>
            <input
              type="text"
              placeholder="e.g. DO-77890"
              value={formData.referenceNo}
              onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Internal Notes</label>
            <textarea
              rows={2}
              placeholder="Record reason for stock outward dispatch..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-500 focus:bg-white"
            ></textarea>
          </div>

          <div className="flex justify-end pt-3 border-t border-gray-100">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <FaSave />
                  <span>Confirm Stock Out</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

