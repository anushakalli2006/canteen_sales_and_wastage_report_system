
import { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const REPORT_API = `${API_BASE}/api/reports`;

function Reports() {
  const [period, setPeriod] = useState("daily");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReports() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${REPORT_API}/${period}`);

        if (!response.ok) {
          throw new Error("Unable to load report");
        }

        const data = await response.json();
        setReports(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, [period]);

  const totalSales = reports.reduce(
    (sum, item) => sum + Number(item.total_sales || 0),
    0
  );

  const totalWastage = reports.reduce(
    (sum, item) => sum + Number(item.total_wastage || 0),
    0
  );

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h1>Reports</h1>
          <p>View and analyze canteen sales and food wastage reports.</p>
        </div>

        <select
          className="report-period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="daily">Daily Report</option>
          <option value="weekly">Weekly Report</option>
          <option value="monthly">Monthly Report</option>
        </select>
      </div>

      {loading ? (
        <p>Loading reports...</p>
      ) : error ? (
        <p>{error}</p>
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
                  {reports.length > 0 ? (
                    reports.map((item, index) => (
                      <tr key={index}>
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
                        No report records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
