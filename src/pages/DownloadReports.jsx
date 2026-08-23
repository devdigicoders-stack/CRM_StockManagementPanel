import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { FaDownload, FaFileExcel, FaFilePdf, FaBoxes } from "react-icons/fa";

export default function DownloadReports() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
      const [pRes, mRes] = await Promise.all([
        axios.get(`${baseUrl}/stock/products`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${baseUrl}/stock/movements`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (pRes.data.status === "success") setProducts(pRes.data.data);
      if (mRes.data.status === "success") setMovements(mRes.data.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load report data");
    } finally {
      setLoading(false);
    }
  };

  // Export Stock List PDF
  const exportStockPdf = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("Stock Inventory & Valuation Report", 14, 15);
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

      const tableRows = products.map((p) => [
        p.sku,
        p.name,
        p.category?.name || "-",
        p.currentStock,
        p.unit?.shortName || "units",
      ]);

      autoTable(doc, {
        head: [["SKU", "Product", "Category", "Qty", "Unit"]],
        body: tableRows,
        startY: 28,
        theme: "grid",
        styles: { fontSize: 8 },
        headStyles: { fillColor: [37, 99, 235] },
      });

      doc.save(`Stock_Inventory_Report_${Date.now()}.pdf`);
      toast.success("Stock PDF report generated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF report");
    }
  };

  // Export Stock Movements PDF
  const exportMovementsPdf = () => {
    try {
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(16);
      doc.text("Stock Movement & Sales Audit Trail", 14, 15);
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

      const tableRows = movements.map((m) => [
        new Date(m.date || m.createdAt).toLocaleDateString(),
        m.transactionType.toUpperCase().replace("_", " "),
        m.product?.name || "N/A",
        m.quantity,
        m.customer || m.lead?.name || "-",
        m.salesPersonName || m.salesPerson?.name || m.lead?.assignedTo?.name || "-",
        m.invoiceNumber || m.lead?.awbNumber || m.referenceNo || "-",
        m.performedBy?.name || "System",
      ]);

      autoTable(doc, {
        head: [["Date", "Type", "Product", "Qty", "Customer", "Sales Person", "Invoice / Ref", "Recorded By"]],
        body: tableRows,
        startY: 28,
        theme: "grid",
        styles: { fontSize: 8 },
        headStyles: { fillColor: [16, 185, 129] },
      });

      doc.save(`Stock_Movements_Report_${Date.now()}.pdf`);
      toast.success("Movement Audit PDF generated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF report");
    }
  };

  // Export Stock Movements Excel
  const exportMovementsExcel = () => {
    try {
      const data = movements.map((m) => ({
        Date: new Date(m.date || m.createdAt).toLocaleString(),
        "Transaction Type": m.transactionType.toUpperCase().replace("_", " "),
        "Product Name": m.product?.name || "",
        SKU: m.product?.sku || "",
        Warehouse: m.warehouse?.name || "General",
        Quantity: m.quantity,
        "Unit Price": m.unitPrice || 0,
        "Total Price": m.totalPrice || 0,
        "Customer Name": m.customer || m.lead?.name || "",
        "Customer Phone": m.customerPhone || m.lead?.phone || "",
        "Sales Executive": m.salesPersonName || m.salesPerson?.name || m.lead?.assignedTo?.name || "",
        "Invoice / AWB No": m.invoiceNumber || m.lead?.awbNumber || "",
        "Reference No": m.referenceNo || "",
        "Recorded By": m.performedBy?.name || "System",
        Notes: m.notes || "",
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Movements_Audit");
      XLSX.writeFile(wb, `Stock_Movement_History_${Date.now()}.xlsx`);
      toast.success("Movement History Excel downloaded!");
    } catch (err) {
      toast.error("Failed to export Movement Excel report");
    }
  };

  // Export Stock Excel
  const exportStockExcel = () => {
    try {
      const data = products.map((p) => ({
        SKU: p.sku,
        Name: p.name,
        Category: p.category?.name || "",
        Brand: p.brand?.name || "",
        Unit: p.unit?.shortName || "",
        "Selling Price": p.sellingPrice,
        "Current Stock": p.currentStock,
        "Min Stock Level": p.minStockLevel,
        Status: p.status,
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Inventory");
      XLSX.writeFile(wb, `Inventory_Stock_${Date.now()}.xlsx`);
      toast.success("Excel report downloaded!");
    } catch (err) {
      toast.error("Failed to export Excel report");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
          <FaDownload className="text-blue-600" />
          Download Stock & Inventory Reports
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Export official PDF documents and Excel datasheets with Customer, Sales Rep & Invoice tracking
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center bg-white border border-gray-100 rounded-xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Card 1: PDF Inventory */}
          <div className="p-6 bg-white border border-gray-100 rounded-2xl space-y-4 hover:border-blue-500/50 transition-all shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500">
              <FaFilePdf className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800">Current Stock PDF Report</h3>
              <p className="text-xs text-gray-500 mt-1">Formal PDF inventory report with product pricing, quantities, and asset valuation.</p>
            </div>
            <button
              onClick={exportStockPdf}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FaDownload />
              <span>Download Stock PDF</span>
            </button>
          </div>

          {/* Card 2: Excel Inventory */}
          <div className="p-6 bg-white border border-gray-100 rounded-2xl space-y-4 hover:border-emerald-500/50 transition-all shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500">
              <FaFileExcel className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800">Full Stock Excel Spreadsheet</h3>
              <p className="text-xs text-gray-500 mt-1">Complete raw product catalog data sheet including categories, brands, prices, and stock levels.</p>
            </div>
            <button
              onClick={exportStockExcel}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FaDownload />
              <span>Download Stock Excel</span>
            </button>
          </div>

          {/* Card 3: PDF Movements Audit */}
          <div className="p-6 bg-white border border-gray-100 rounded-2xl space-y-4 hover:border-indigo-500/50 transition-all shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500">
              <FaFilePdf className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800">Stock Movement Audit PDF Report</h3>
              <p className="text-xs text-gray-500 mt-1">Audit log PDF with Customer, Sales Executive, and Invoice details for accounting and compliance.</p>
            </div>
            <button
              onClick={exportMovementsPdf}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FaDownload />
              <span>Download Movement Audit PDF</span>
            </button>
          </div>

          {/* Card 4: Excel Movements Audit */}
          <div className="p-6 bg-white border border-gray-100 rounded-2xl space-y-4 hover:border-blue-500/50 transition-all shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500">
              <FaFileExcel className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800">Stock Movements Excel Datasheet</h3>
              <p className="text-xs text-gray-500 mt-1">Export full history in Excel with Customer Names, Contact, Sales Person, Invoice No, and pricing.</p>
            </div>
            <button
              onClick={exportMovementsExcel}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FaDownload />
              <span>Download Movements Excel</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
