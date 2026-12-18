import { useState, useEffect, useCallback } from "react";

import {
  IndianRupee,
  Trash2,
  Utensils,
  ShoppingBag
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { API_BASE, authFetch, formatDateDDMMYYYY } from "../utils/api";
import { ErrorRetryBanner } from "../components/Toast";

const SALES_API = `${API_BASE}/api/sales`;
const WASTAGE_API = `${API_BASE}/api/wastage`;
const FOOD_API = `${API_BASE}/api/food`;

const getDateKey = (value) => {
  if (!value) return "";

  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return value;
  }

  const date = new Date(value);

  if (isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getLastDays = (numberOfDays) => {
  const days = [];

  for (let i = numberOfDays - 1; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    days.push({
      key: `${year}-${month}-${day}`,
      label: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      })
    });
  }

  return days;
};

function Dashboard() {
  const [sales, setSales] = useState([]);
  const [wastage, setWastage] = useState([]);
  const [foods, setFoods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [salesPeriod, setSalesPeriod] = useState("weekly");
  const [wastagePeriod, setWastagePeriod] = useState("weekly");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const endpoints = [
        { name: "Sales", url: SALES_API },
        { name: "Wastage", url: WASTAGE_API },
        { name: "Food Items", url: FOOD_API }
      ];

      const results = await Promise.all(
        endpoints.map(async (endpoint) => {
          const response = await authFetch(endpoint.url);
          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              `${endpoint.name} API Error: ${
                data.message || response.statusText
              }`
            );
          }

          if (!Array.isArray(data)) {
            throw new Error(
              `${endpoint.name} API did not return a list.`
            );
          }

          return data;
        })
      );

      setSales(results[0]);
      setWastage(results[1]);
      setFoods(results[2]);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to the backend server. Please make sure the server is running and try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Summary calculations

  const totalSales = sales.reduce(
    (sum, sale) => sum + Number(sale.total_amount || 0),
    0
  );

  const totalWastage = wastage.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const totalItemsSold = sales.reduce(
    (sum, sale) => sum + Number(sale.quantity || 0),
    0
  );

  const summaryCards = [
    {
      title: "Total Sales",
      value: `₹${totalSales.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "blue"
    },
    {
      title: "Total Wastage",
      value: `${totalWastage} pieces`,
      icon: Trash2,
      color: "red"
    },
    {
      title: "Food Items",
      value: foods.length,
      icon: Utensils,
      color: "green"
    },
    {
      title: "Items Sold",
      value: totalItemsSold,
      icon: ShoppingBag,
      color: "orange"
    }
  ];

  // Sales graph data

  const salesDays = getLastDays(
    salesPeriod === "weekly" ? 7 : 30
  );

  const salesData = salesDays.map((date) => {
    const dailySales = sales
      .filter(
        (sale) => getDateKey(sale.sale_date) === date.key
      )
      .reduce(
        (sum, sale) => sum + Number(sale.total_amount || 0),
        0
      );

    return {
      day: date.label,
      sales: dailySales
    };
  });

  // Wastage graph data

  const wastageDays = getLastDays(
    wastagePeriod === "weekly" ? 7 : 30
  );

  const wastageData = wastageDays.map((date) => {
    const dailyWastage = wastage
      .filter(
        (item) => getDateKey(item.wastage_date) === date.key
      )
      .reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

    return {
      day: date.label,
      wastage: dailyWastage
    };
  });

  // Weekly / Monthly buttons

  const renderPeriodButtons = (period, setPeriod) => (
    <div className="period-buttons">
      {["weekly", "monthly"].map((option) => (
        <button
          key={option}
          onClick={() => setPeriod(option)}
          className={period === option ? "selected" : ""}
        >
          {option === "weekly" ? "Weekly" : "Monthly"}
        </button>
      ))}
    </div>
  );

  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your canteen overview.</p>
        </div>

        <span className="dashboard-date">
          {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
          })}
        </span>
      </div>

      {loading && <p>Loading dashboard data...</p>}

      {error && (
        <ErrorRetryBanner
          title="Dashboard Error"
          message={error}
          onRetry={fetchDashboardData}
        />
      )}

      {!loading && !error && (
        <>

          {/* Summary Cards */}

          <div className="summary-grid">
            {summaryCards.map((card, index) => {
              const Icon = card.icon;

              return (
                <div className="summary-card" key={index}>
                  <div className={`summary-icon ${card.color}`}>
                    <Icon size={25} />
                  </div>

                  <div>
                    <p>{card.title}</p>
                    <h2>{card.value}</h2>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Graphs */}

          <div className="charts-grid">

            {/* Sales Area Chart */}

            <div className="chart-card modern-chart">
              <div className="modern-chart-heading">
                <div>
                  <h3>Sales Overview</h3>
                  <p className="chart-description">
                    {salesPeriod === "weekly"
                      ? "Sales performance over the last 7 days"
                      : "Sales performance over the last 30 days"}
                  </p>
                </div>

                {renderPeriodButtons(salesPeriod, setSalesPeriod)}
              </div>

              <ResponsiveContainer width="100%" height={290}>
                <AreaChart
                  data={salesData}
                  margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#e8edf5"
                    strokeDasharray="4 5"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    interval={salesPeriod === "weekly" ? 0 : 4}
                    angle={salesPeriod === "weekly" ? 0 : -25}
                    textAnchor={salesPeriod === "weekly" ? "middle" : "end"}
                    height={salesPeriod === "weekly" ? 30 : 55}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    width={55}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 5px 20px rgba(0,0,0,0.08)"
                    }}
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString("en-IN")}`,
                      "Sales"
                    ]}
                  />

                  <Area
                    type="linear"
                    dataKey="sales"
                    stroke="#2563eb"
                    strokeWidth={3}
                    fill="url(#salesGradient)"
                    dot={{ r: 4, strokeWidth: 2, fill: "#F36B21", stroke: "#ffffff" }}
                    activeDot={{
                      r: 6,
                      stroke: "#ffffff",
                      strokeWidth: 3
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Wastage Bar Chart */}

            <div className="chart-card modern-chart">
              <div className="modern-chart-heading">
                <div>
                  <h3>Food Wastage</h3>
                  <p className="chart-description">
                    {wastagePeriod === "weekly"
                      ? "Wastage over the last 7 days"
                      : "Wastage over the last 30 days"}
                  </p>
                </div>

                {renderPeriodButtons(wastagePeriod, setWastagePeriod)}
              </div>

              <ResponsiveContainer width="100%" height={290}>
                <BarChart
                  data={wastageData}
                  margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="wastageGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#e8edf5"
                    strokeDasharray="4 5"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    interval={wastagePeriod === "weekly" ? 0 : 4}
                    angle={wastagePeriod === "weekly" ? 0 : -25}
                    textAnchor={wastagePeriod === "weekly" ? "middle" : "end"}
                    height={wastagePeriod === "weekly" ? 30 : 55}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    allowDecimals={false}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 5px 20px rgba(0,0,0,0.08)"
                    }}
                    formatter={(value) => [
                      `${value} pieces`,
                      "Wastage"
                    ]}
                  />

                  <Bar
                    dataKey="wastage"
                    fill="url(#wastageGradient)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>

          {/* Recent Sales */}

          <div className="recent-sales">
            <h3>Recent Sales</h3>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Food Item</th>
                    <th>Quantity Sold</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {sales.slice(0, 5).map((sale, index) => (
                    <tr key={sale.id ?? index}>
                      <td>{sale.food_name}</td>
                      <td>{sale.quantity}</td>
                      <td>
                        ₹{Number(sale.total_amount || 0).toFixed(2)}
                      </td>
                      <td>{formatDateDDMMYYYY(sale.sale_date)}</td>
                    </tr>
                  ))}

                  {sales.length === 0 && (
                    <tr>
                      <td colSpan="4">
                        No sales recorded yet.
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

export default Dashboard;