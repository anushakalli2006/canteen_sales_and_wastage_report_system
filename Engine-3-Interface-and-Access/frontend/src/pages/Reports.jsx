import { useState, useEffect, useCallback } from "react";
import { Download, Printer, X } from "lucide-react";

import { API_BASE, authFetch } from "../utils/api";
import Pagination from "../components/Pagination";
import { ErrorRetryBanner } from "../components/Toast";

const REPORT_API = `${API_BASE}/api/reports`;

function Reports() {
  const [period, setPeriod] = useState("daily");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateError, setDateError] = useState("");

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadReports = useCallback(async () => {
    if (startDate && endDate && startDate > endDate) {
      setDateError("Start date cannot be after End date.");
      return;
    }

    setDateError("");
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const queryString = params.toString() ? `?${params.toString()}` : "";

      const response = await authFetch(`${REPORT_API}/${period}${queryString}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load report");
      }

      setReports(Array.isArray(data) ? data : []);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to the backend server. Please check if the server is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, [period, startDate, endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const totalSales = reports.reduce(
    (sum, item) => sum + Number(item.total_sales || 0),
    0
  );

  const totalWastage = reports.reduce(
    (sum, item) => sum + Number(item.total_wastage || 0),
    0
  );

  const totalPages = Math.max(1, Math.ceil(reports.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReports = reports.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  const handleExportCSV = () => {
    const header = ["Report Period", "Total Sales (INR)", "Total Wastage Amount (INR)"];
    const rows = reports.map((item) => [
      `"${String(item.report_period).replace(/"/g, '""')}"`,
      Number(item.total_sales || 0).toFixed(2),
      Number(item.total_wastage || 0).toFixed(2),
    ]);
    rows.push([
      '"TOTAL"',
      totalSales.toFixed(2),
      totalWastage.toFixed(2),
    ]);

    const csvContent = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `canteen-${period}-report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h1>Reports</h1>
          <p>View and analyze canteen sales and food wastage reports.</p>
        </div>

        <div className="report-controls">
          <select
            className="report-period"
            aria-label="Report type"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="daily">Daily Report</option>
            <option value="weekly">Weekly Report</option>
            <option value="monthly">Monthly Report</option>
          </select>

          <button
            type="button"
            className="report-action-btn"
            onClick={handleExportCSV}
            disabled={loading || reports.length === 0}
          >
            <Download size={16} />
            Export Excel (CSV)
          </button>

          <button
            type="button"
            className="report-action-btn report-print-btn"
            onClick={handlePrintPDF}
            disabled={loading || reports.length === 0}
          >
            <Printer size={16} />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="report-filter-bar">
        <div className="report-date-group">
          <label htmlFor="report-start-date">Start Date</label>
          <input
            id="report-start-date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="report-date-group">
          <label htmlFor="report-end-date">End Date</label>
          <input
            id="report-end-date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {(startDate || endDate) && (
          <button
            type="button"
            className="food-cancel-btn report-clear-btn"
            onClick={() => {
              setStartDate("");
              setEndDate("");
              setDateError("");
            }}
          >
            <X size={15} />
            Clear Dates
          </button>
        )}

        {dateError && (
          <span className="field-error" role="alert">
            {dateError}
          </span>
        )}
      </div>

      {loading ? (
        <p>Loading reports...</p>
      ) : error ? (
        <ErrorRetryBanner
          title="Reports Error"
          message={error}
          onRetry={loadReports}
        />
      ) : (
        <>
          <div className="reports-summary">
            <div className="report-card">
              <p>Total Sales</p>
              <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
            </div>

            <div className="report-card">
              <p>Total Wastage Amount</p>
              <h2>₹{totalWastage.toLocaleString("en-IN")}</h2>
            </div>

            <div className="report-card">
              <p>Report Records</p>
              <h2>{reports.length}</h2>
            </div>
          </div>

          <div className="report-table-card">
            <h3>
              {period.charAt(0).toUpperCase() + period.slice(1)} Report Details
            </h3>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Report Period</th>
                    <th>Total Sales</th>
                    <th>Total Wastage Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedReports.length > 0 ? (
                    paginatedReports.map((item, index) => (
                      <tr key={item.report_period || index}>
                        <td>{item.report_period}</td>
                        <td>
                          ₹{Number(item.total_sales).toLocaleString("en-IN")}
                        </td>
                        <td>
                          ₹{Number(item.total_wastage).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="no-data">
                        No data available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              totalItems={reports.length}
              currentPage={safePage}
              rowsPerPage={rowsPerPage}
              onPageChange={setCurrentPage}
              onRowsPerPageChange={setRowsPerPage}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
