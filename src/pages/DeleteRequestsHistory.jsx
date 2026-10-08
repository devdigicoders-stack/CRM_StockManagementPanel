import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { toast } from "sonner";
import {
  FaTrashAlt,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaEye,
  FaHistory,
  FaBoxOpen,
  FaWarehouse,
  FaFolder,
  FaTag,
  FaRuler
} from "react-icons/fa";

export default function DeleteRequestsHistory() {
  const { token, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);

  const baseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, typeFilter, search]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter && statusFilter !== "all") params.status = statusFilter;
      if (typeFilter) params.itemType = typeFilter;
      if (search) params.search = search;

      const res = await axios.get(`${baseUrl}/stock/delete-requests`, {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.status === "success") {
        setRequests(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load deletion requests history");
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "Product": return <FaBoxOpen className="text-blue-500" />;
      case "Warehouse": return <FaWarehouse className="text-purple-500" />;
      case "Category": return <FaFolder className="text-amber-500" />;
      case "Brand": return <FaTag className="text-pink-500" />;
      case "Unit": return <FaRuler className="text-emerald-500" />;
      default: return <FaTrashAlt className="text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <FaClock className="text-amber-500" /> Pending Admin Approval
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <FaCheckCircle className="text-emerald-500" /> Approved & Deleted
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <FaTimesCircle className="text-rose-500" /> Rejected
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <FaHistory className="text-rose-600" /> Deletion Requests & History
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Stock panel se delete kiye gaye data ki complete history aur Admin approval status yahan track karein.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchRequests}
            className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold border border-gray-200 transition-all"
          >
            Refresh History
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by item name, reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5">
            <FaFilter className="text-gray-400 text-xs" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="">All Item Types</option>
            <option value="Product">Products</option>
            <option value="Warehouse">Warehouses</option>
            <option value="Category">Categories</option>
            <option value="Brand">Brands</option>
            <option value="Unit">Units</option>
            <option value="StockMovement">Stock Movements</option>
          </select>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-600 mx-auto"></div>
            <p className="mt-3 text-sm text-gray-500">Loading deletion history...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="py-16 text-center">
            <FaTrashAlt className="mx-auto text-4xl text-gray-300 mb-3" />
            <p className="text-base font-bold text-gray-700">No Deletion Requests Found</p>
            <p className="text-xs text-gray-400 mt-1">Jab bhi stock panel se koi item delete karega, uski complete history yahan record hogi.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Item & Type</th>
                  <th className="py-3.5 px-4">Item Details</th>
                  <th className="py-3.5 px-4">Requested By</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Approval Status</th>
                  <th className="py-3.5 px-4">Action Remarks</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-gray-100/80">
                          {getTypeIcon(req.itemType)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{req.itemName}</p>
                          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                            {req.itemType}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-600 max-w-xs truncate">
                      {req.itemDetails || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-gray-800 text-xs">{req.requestedBy?.name || "Staff Member"}</p>
                      <p className="text-[11px] text-gray-400">
                        {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-700 italic max-w-xs">
                      "{req.reason || "No reason provided"}"
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(req.status)}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {req.status === "pending" ? (
                        <span className="text-gray-400">Awaiting SuperAdmin review</span>
                      ) : (
                        <div>
                          <p className="font-medium text-gray-800">{req.actionRemarks || "—"}</p>
                          <p className="text-[10px] text-gray-400">
                            By {req.actionBy?.name || "Admin"} • {req.actionAt ? new Date(req.actionAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : ""}
                          </p>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedRequest(req)}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <FaEye /> View Snapshot
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Snapshot Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                {getTypeIcon(selectedRequest.itemType)}
                <div>
                  <h3 className="font-black text-lg text-gray-900">
                    {selectedRequest.itemName}
                  </h3>
                  <span className="text-xs text-gray-500 font-medium">Type: {selectedRequest.itemType} Snapshot</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold p-1"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-2xl text-xs">
                <div>
                  <span className="text-gray-400 block font-semibold">Status</span>
                  <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">Requested Date</span>
                  <span className="font-medium text-gray-700 mt-1 block">
                    {new Date(selectedRequest.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">Requested By</span>
                  <span className="font-medium text-gray-700 mt-1 block">
                    {selectedRequest.requestedBy?.name || "Staff"} ({selectedRequest.requestedBy?.role || "user"})
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-semibold">Admin Action</span>
                  <span className="font-medium text-gray-700 mt-1 block">
                    {selectedRequest.actionBy?.name ? `${selectedRequest.actionBy.name} (${selectedRequest.actionRemarks || "Processed"})` : "Pending Approval"}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Deletion Reason</h4>
                <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-xs text-rose-900 font-medium">
                  "{selectedRequest.reason || "No reason specified"}"
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Original Item Snapshot (Preserved History)</h4>
                <pre className="p-4 bg-gray-900 text-emerald-400 text-xs rounded-2xl overflow-x-auto max-h-60">
                  {JSON.stringify(selectedRequest.itemData || selectedRequest.itemDetails, null, 2)}
                </pre>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-5 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors"
              >
                Close Snapshot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
