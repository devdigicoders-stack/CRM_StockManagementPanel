import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import {
  FaHistory,
  FaFilter,
  FaSync,
  FaCalendar,
  FaSearch,
  FaFileInvoice,
  FaUserTie,
  FaUser,
  FaPhoneAlt,
  FaExternalLinkAlt,
  FaTimes,
  FaBoxes,
  FaArrowUp,
  FaArrowDown,
  FaWarehouse,
  FaInfoCircle,
  FaDownload,
} from "react-icons/fa";

export default function StockHistory() {
  const { token } = useAuth();
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Modals state
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [invoicePreviewUrl, setInvoicePreviewUrl] = useState(null);
  const [invoicePreviewTitle, setInvoicePreviewTitle] = useState("");

  const baseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

  const getMediaUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const serverUrl = baseUrl.replace(/\/api\/v1\/?$/, "");
    return `${serverUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  useEffect(() => {
    fetchMovements();
  }, [typeFilter, startDate, endDate]);

  const fetchMovements = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.transactionType = typeFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await axios.get(`${baseUrl}/stock/movements`, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.status === "success") {
        setMovements(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching stock movements:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMovements();
  };

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("");
    setStartDate("");
    setEndDate("");
  };

  // Filter client side for instant typing responsiveness
  const filteredMovements = movements.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const customer = (m.customer || m.lead?.name || "").toLowerCase();
    const customerPhone = (m.customerPhone || m.lead?.phone || "").toLowerCase();
    const salesPerson = (m.salesPersonName || m.salesPerson?.name || m.lead?.assignedTo?.name || "").toLowerCase();
    const invoiceNo = (m.invoiceNumber || m.lead?.awbNumber || "").toLowerCase();
    const refNo = (m.referenceNo || "").toLowerCase();
    const prodName = (m.product?.name || "").toLowerCase();
    const prodSku = (m.product?.sku || "").toLowerCase();
    const notes = (m.notes || "").toLowerCase();

    return (
      customer.includes(q) ||
      customerPhone.includes(q) ||
      salesPerson.includes(q) ||
      invoiceNo.includes(q) ||
      refNo.includes(q) ||
      prodName.includes(q) ||
      prodSku.includes(q) ||
      notes.includes(q)
    );
  });

  // Calculate stats
  const totalStockOut = filteredMovements.filter((m) => m.transactionType === "stock_out").length;
  const totalStockIn = filteredMovements.filter((m) => ["stock_in", "purchase"].includes(m.transactionType)).length;
  const totalWithInvoice = filteredMovements.filter((m) => m.invoiceUrl || m.invoiceNumber || m.lead?.invoiceUrl).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
            <FaHistory className="text-blue-600" />
            Stock Movement History & Audit Log
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Complete audit trail with Invoice, Customer, and Sales Executive tracking
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchMovements}
            className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            <span>Reload History</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 bg-white border border-gray-100 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-1">
            <span className="text-[11px] font-semibold">Total Logs</span>
            <FaBoxes className="text-blue-500 text-sm" />
          </div>
          <p className="text-xl font-extrabold text-gray-800">{filteredMovements.length}</p>
        </div>

        <div className="p-3.5 bg-white border border-gray-100 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-1">
            <span className="text-[11px] font-semibold">Stock Dispatches</span>
            <FaArrowUp className="text-rose-500 text-sm" />
          </div>
          <p className="text-xl font-extrabold text-rose-600">{totalStockOut}</p>
        </div>

        <div className="p-3.5 bg-white border border-gray-100 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-1">
            <span className="text-[11px] font-semibold">Inward Entries</span>
            <FaArrowDown className="text-emerald-500 text-sm" />
          </div>
          <p className="text-xl font-extrabold text-emerald-600">{totalStockIn}</p>
        </div>

        <div className="p-3.5 bg-white border border-gray-100 rounded-xl shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-1">
            <span className="text-[11px] font-semibold">Invoiced Sales</span>
            <FaFileInvoice className="text-indigo-500 text-sm" />
          </div>
          <p className="text-xl font-extrabold text-indigo-600">{totalWithInvoice}</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-5 relative">
            <FaSearch className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search Customer, Sales Person, Invoice #, SKU, Ref No..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Type Filter */}
          <div className="sm:col-span-3 relative">
            <FaFilter className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-3" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            >
              <option value="">All Movement Types</option>
              <option value="stock_out">Stock Out (Dispatches / Sales)</option>
              <option value="stock_in">Stock In</option>
              <option value="purchase">Purchase Entry</option>
              <option value="opening_stock">Opening Stock</option>
              <option value="adjustment">Stock Adjustment</option>
            </select>
          </div>

          {/* Date From */}
          <div className="sm:col-span-2 relative">
            <FaCalendar className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="date"
              title="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full pl-9 pr-2 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Date To */}
          <div className="sm:col-span-2 relative">
            <FaCalendar className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="date"
              title="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full pl-9 pr-2 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>
        </form>

        {(searchQuery || typeFilter || startDate || endDate) && (
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
            <span className="text-gray-500">
              Showing filtered results ({filteredMovements.length} records)
            </span>
            <button
              onClick={clearFilters}
              className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
            >
              <FaTimes className="text-[10px]" /> Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Main Movement History Table */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-xs text-gray-400 mt-2">Loading stock movement history...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold border-b border-gray-100">
                <tr>
                  <th className="py-3.5 px-4 whitespace-nowrap">Date & Time</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4 text-right">Quantity</th>
                  <th className="py-3.5 px-4 text-right">Price</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Sales Person</th>
                  <th className="py-3.5 px-4">Invoice / Ref</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredMovements.length > 0 ? (
                  filteredMovements.map((m) => {
                    const custName = m.customer || m.lead?.name || null;
                    const custPhone = m.customerPhone || m.lead?.phone || null;
                    const spName = m.salesPersonName || m.salesPerson?.name || m.lead?.assignedTo?.name || null;
                    const invNo = m.invoiceNumber || m.lead?.awbNumber || (m.referenceNo?.startsWith("INV-") ? m.referenceNo : null);
                    const invUrl = m.invoiceUrl || m.lead?.invoiceUrl || null;
                    const isStockOut = m.transactionType === "stock_out";

                    return (
                      <tr
                        key={m._id}
                        className="hover:bg-blue-50/40 transition-colors group"
                      >
                        {/* Date & Time */}
                        <td className="py-3.5 px-4 text-gray-500 text-[11px] whitespace-nowrap font-medium">
                          {new Date(m.date || m.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                          <span className="block text-[10px] text-gray-400 font-mono">
                            {new Date(m.date || m.createdAt).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </td>

                        {/* Type */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide ${
                              m.transactionType === "stock_in" || m.transactionType === "purchase"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                : m.transactionType === "stock_out"
                                ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                : "bg-blue-50 text-blue-700 border border-blue-200/60"
                            }`}
                          >
                            {m.transactionType.replace("_", " ")}
                          </span>
                        </td>

                        {/* Product */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-gray-900 leading-tight">
                            {m.product?.name || "Product"}
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5 flex items-center gap-1.5">
                            <span className="bg-gray-100 text-gray-600 px-1 py-0.2 rounded font-semibold">
                              {m.product?.sku || "SKU-N/A"}
                            </span>
                            {m.product?.unit?.shortName && (
                              <span className="text-gray-400">({m.product.unit.shortName})</span>
                            )}
                          </div>
                        </td>

                        {/* Warehouse Location */}
                        <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-medium">
                            <FaWarehouse className="text-gray-400 text-[10px]" />
                            <span>{m.warehouse?.name || "General Location"}</span>
                          </div>
                        </td>

                        {/* Quantity */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <span
                            className={`font-black text-sm ${
                              isStockOut ? "text-rose-600" : "text-emerald-700"
                            }`}
                          >
                            {isStockOut ? `-${Math.abs(m.quantity)}` : `+${Math.abs(m.quantity)}`}
                          </span>
                        </td>

                        {/* Unit Price */}
                        <td className="py-3.5 px-4 text-right text-gray-700 whitespace-nowrap font-medium">
                          ₹{(m.unitPrice || 0).toLocaleString("en-IN")}
                          {m.totalPrice > 0 && (
                            <span className="block text-[10px] text-gray-400">
                              Tot: ₹{m.totalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </td>

                        {/* Customer (Kis customer ne purchase kiya hai) */}
                        <td className="py-3.5 px-4 max-w-xs">
                          {custName ? (
                            <div className="space-y-0.5">
                              <div className="font-bold text-gray-900 flex items-center gap-1.5">
                                <FaUser className="text-blue-500 text-[10px] shrink-0" />
                                <span className="truncate">{custName}</span>
                              </div>
                              {custPhone && (
                                <div className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                                  <FaPhoneAlt className="text-gray-400 text-[8px]" />
                                  <span>{custPhone}</span>
                                </div>
                              )}
                            </div>
                          ) : m.supplier ? (
                            <div className="text-gray-600 font-medium">
                              <span className="text-[10px] text-gray-400 block font-normal">Supplier:</span>
                              {m.supplier}
                            </div>
                          ) : (
                            <span className="text-gray-300 font-mono">—</span>
                          )}
                        </td>

                        {/* Sales Person (Kis sales person ne sale kiya hai) */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {spName ? (
                            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-indigo-50/80 border border-indigo-100 rounded-lg text-indigo-900 font-semibold text-[11px]">
                              <FaUserTie className="text-indigo-600 text-[11px]" />
                              <span>{spName}</span>
                            </div>
                          ) : (
                            <span className="text-gray-300 font-mono">—</span>
                          )}
                        </td>

                        {/* Invoice / Ref No */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="space-y-1">
                            {invNo ? (
                              <span className="inline-block px-1.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-[10px] font-mono font-bold">
                                {invNo}
                              </span>
                            ) : m.referenceNo ? (
                              <span className="text-[10px] text-gray-500 font-mono">
                                {m.referenceNo}
                              </span>
                            ) : (
                              <span className="text-gray-300 font-mono">—</span>
                            )}

                            {invUrl ? (
                              <div>
                                <button
                                  onClick={() => {
                                    setInvoicePreviewUrl(getMediaUrl(invUrl));
                                    setInvoicePreviewTitle(
                                      `Invoice: ${invNo || custName || "Document"}`
                                    );
                                  }}
                                  className="inline-flex items-center gap-1 text-[10px] text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded font-bold transition-colors cursor-pointer"
                                >
                                  <FaFileInvoice className="text-[9px]" />
                                  <span>View Invoice</span>
                                  <FaExternalLinkAlt className="text-[8px]" />
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </td>

                        {/* Action Details */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <button
                            onClick={() => setSelectedMovement(m)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:text-blue-600 bg-gray-100 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                            title="View Full Details"
                          >
                            <FaInfoCircle className="text-xs" />
                            <span>Details</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-gray-400">
                      <div className="max-w-xs mx-auto space-y-2">
                        <FaHistory className="w-8 h-8 text-gray-300 mx-auto" />
                        <p className="font-semibold text-gray-600 text-sm">No stock movement records found</p>
                        <p className="text-xs text-gray-400">
                          Try adjusting your search keywords, movement type filters, or date range.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Movement Details Modal */}
      {selectedMovement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-gray-100">
            <div className="flex items-center justify-between p-4 bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <FaInfoCircle className="text-blue-400" />
                <h3 className="text-sm font-bold">Stock Movement Details</h3>
              </div>
              <button
                onClick={() => setSelectedMovement(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-gray-700 max-h-[80vh] overflow-y-auto">
              {/* Top Banner */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200/70">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Transaction Type</span>
                  <div className="font-extrabold text-sm uppercase text-gray-900 mt-0.5">
                    {selectedMovement.transactionType.replace("_", " ")}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Quantity</span>
                  <div
                    className={`font-black text-base ${
                      selectedMovement.transactionType === "stock_out" ? "text-rose-600" : "text-emerald-600"
                    }`}
                  >
                    {selectedMovement.transactionType === "stock_out"
                      ? `-${Math.abs(selectedMovement.quantity)}`
                      : `+${Math.abs(selectedMovement.quantity)}`}{" "}
                    <span className="text-xs font-normal text-gray-500">
                      {selectedMovement.product?.unit?.shortName || "units"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-1.5 p-3 rounded-xl border border-gray-100 bg-white">
                <span className="text-[10px] text-gray-400 uppercase font-bold">Product Information</span>
                <div className="font-bold text-gray-900 text-sm">
                  {selectedMovement.product?.name || "Product"}
                </div>
                <div className="flex items-center gap-3 text-gray-500 text-[11px]">
                  <span>SKU: <b className="font-mono text-gray-800">{selectedMovement.product?.sku || "N/A"}</b></span>
                  <span>Location: <b className="text-gray-800">{selectedMovement.warehouse?.name || "General"}</b></span>
                </div>
              </div>

              {/* Customer & Sales Person Section */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-1">
                  <span className="text-[10px] text-blue-600 uppercase font-bold flex items-center gap-1">
                    <FaUser className="text-[9px]" /> Customer Name
                  </span>
                  <p className="font-bold text-gray-900 text-xs">
                    {selectedMovement.customer || selectedMovement.lead?.name || "—"}
                  </p>
                  {(selectedMovement.customerPhone || selectedMovement.lead?.phone) && (
                    <p className="text-[10px] text-gray-500 font-mono">
                      📞 {selectedMovement.customerPhone || selectedMovement.lead?.phone}
                    </p>
                  )}
                </div>

                <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-1">
                  <span className="text-[10px] text-indigo-600 uppercase font-bold flex items-center gap-1">
                    <FaUserTie className="text-[9px]" /> Sales Executive
                  </span>
                  <p className="font-bold text-gray-900 text-xs">
                    {selectedMovement.salesPersonName ||
                      selectedMovement.salesPerson?.name ||
                      selectedMovement.lead?.assignedTo?.name ||
                      "—"}
                  </p>
                  {selectedMovement.salesPerson?.phone && (
                    <p className="text-[10px] text-gray-500 font-mono">
                      📞 {selectedMovement.salesPerson.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Invoice & Pricing Details */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 uppercase font-bold">Invoice & Billing</span>
                  {(selectedMovement.invoiceUrl || selectedMovement.lead?.invoiceUrl) && (
                    <button
                      onClick={() => {
                        const url = getMediaUrl(selectedMovement.invoiceUrl || selectedMovement.lead?.invoiceUrl);
                        setInvoicePreviewUrl(url);
                        setInvoicePreviewTitle(
                          `Invoice: ${selectedMovement.invoiceNumber || selectedMovement.customer || "Doc"}`
                        );
                      }}
                      className="text-blue-600 hover:underline font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <FaFileInvoice /> View Invoice Document
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-gray-400 block text-[10px]">Invoice / AWB No:</span>
                    <span className="font-mono font-bold text-gray-800">
                      {selectedMovement.invoiceNumber || selectedMovement.lead?.awbNumber || selectedMovement.referenceNo || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px]">Unit Price:</span>
                    <span className="font-bold text-gray-800">₹{(selectedMovement.unitPrice || 0).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Audit Trail & Performed By */}
              <div className="p-3 rounded-xl border border-gray-100 bg-white space-y-1.5">
                <span className="text-[10px] text-gray-400 uppercase font-bold">Audit Information</span>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                  <div>
                    <span className="text-gray-400 text-[10px] block">Recorded By:</span>
                    <span className="font-semibold text-gray-800">{selectedMovement.performedBy?.name || "System"}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block">Timestamp:</span>
                    <span className="font-mono text-[10px]">
                      {new Date(selectedMovement.date || selectedMovement.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
                {selectedMovement.notes && (
                  <div className="pt-2 border-t border-gray-100">
                    <span className="text-gray-400 text-[10px] block">Notes:</span>
                    <p className="text-gray-600 italic text-[11px]">{selectedMovement.notes}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedMovement(null)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Document Preview Modal */}
      {invoicePreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden border border-gray-200">
            <div className="flex items-center justify-between p-3.5 bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <FaFileInvoice className="text-blue-400" />
                <h3 className="text-xs sm:text-sm font-bold truncate">{invoicePreviewTitle}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={invoicePreviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <FaDownload className="text-[10px]" />
                  <span>Download</span>
                </a>
                <button
                  onClick={() => setInvoicePreviewUrl(null)}
                  className="text-gray-400 hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-gray-100 p-2 overflow-hidden flex items-center justify-center">
              {invoicePreviewUrl.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={`${invoicePreviewUrl}#toolbar=1`}
                  title="Invoice PDF Preview"
                  className="w-full h-full rounded-xl border border-gray-200 bg-white"
                />
              ) : (
                <div className="w-full h-full overflow-auto flex items-center justify-center p-4">
                  <img
                    src={invoicePreviewUrl}
                    alt="Invoice Preview"
                    className="max-h-full max-w-full object-contain rounded-lg shadow-md border border-gray-200"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

