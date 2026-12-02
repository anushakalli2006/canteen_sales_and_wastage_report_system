
import { useState, useEffect } from "react";

import {
  IndianRupee,
  Trash2,
  Utensils,
  ShoppingBag
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SALES_API = `${API_BASE}/api/sales`;
const WASTAGE_API = `${API_BASE}/api/wastage`;
const FOOD_API = `${API_BASE}/api/food`;

const getDateKey = (value) => {
  if (!value) return "";

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.substring(0, 10);
  }

  const date = new Date(value);

  if (isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function Dashboard() {
  const [sales, setSales] = useState([]);
  const [wastage, setWastage] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [salesRes, wastageRes, foodRes] = await Promise.all([
          fetch(SALES_API),
          fetch(WASTAGE_API),
          fetch(FOOD_API)
        ]);

        if (!salesRes.ok || !wastageRes.ok || !foodRes.ok) {
          throw new Error("Unable to load dashboard data");
        }

        const salesData = await salesRes.json();
        const wastageData = await wastageRes.json();
        const foodData = await foodRes.json();

        setSales(salesData);
        setWastage(wastageData);
        setFoods(foodData);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
      value: `${totalWastage} kg`,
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

  // Last 7 days
  const last7Days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    last7Days.push({
      key: `${year}-${month}-${day}`,
      label: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      })
    });
  }

  // Sales chart data
  const salesData = last7Days.map((date) => {
    const dailySales = sales
      .filter((sale) => getDateKey(sale.sale_date) === date.key)
      .reduce(
        (sum, sale) => sum + Number(sale.total_amount || 0),
        0
      );

    return {
      day: date.label,
      sales: dailySales
    };
  });

  // Wastage chart data
  const wastageData = last7Days.map((date) => {
    const dailyWastage = wastage
      .filter((item) => getDateKey(item.wastage_date) === date.key)
      .reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

    return {
      day: date.label,
      wastage: dailyWastage
    };
  });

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
        <p style={{ color: "red" }}>{error}</p>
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

          {/* Charts */}
          <div className="charts-grid">

            <div className="chart-card">
              <h3>Weekly Sales</h3>
              <p className="chart-description">
                Daily sales for the last 7 days
              </p>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={salesData}
                  margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    interval={0}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis allowDecimals={false} />

                  <Tooltip
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString("en-IN")}`,
                      "Sales"
                    ]}
                  />

                  <Bar
                    dataKey="sales"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Weekly Food Wastage</h3>
              <p className="chart-description">
                Daily wastage for the last 7 days
              </p>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={wastageData}
                  margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    interval={0}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis allowDecimals={false} />

                  <Tooltip
                    formatter={(value) => [
                      `${value} kg`,
                      "Wastage"
                    ]}
                  />

                  <Bar
                    dataKey="wastage"
                    fill="#ef4444"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={45}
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
                  {sales.slice(0, 5).map((sale) => (
                    <tr key={sale.id}>
                      <td>{sale.food_name}</td>
                      <td>{sale.quantity}</td>
                      <td>
                        ₹{Number(sale.total_amount).toFixed(2)}
                      </td>
                      <td>{getDateKey(sale.sale_date)}</td>
                    </tr>
                  ))}

                  {sales.length === 0 && (
                    <tr>
                      <td colSpan="4">No sales recorded yet.</td>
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
