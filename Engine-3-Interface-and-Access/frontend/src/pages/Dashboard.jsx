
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

const salesData = [
  { day: "Mon", sales: 2500 },
  { day: "Tue", sales: 3200 },
  { day: "Wed", sales: 2800 },
  { day: "Thu", sales: 4000 },
  { day: "Fri", sales: 3500 },
  { day: "Sat", sales: 4800 },
  { day: "Sun", sales: 4200 }
];

const wastageData = [
  { day: "Mon", wastage: 5 },
  { day: "Tue", wastage: 8 },
  { day: "Wed", wastage: 4 },
  { day: "Thu", wastage: 7 },
  { day: "Fri", wastage: 6 },
  { day: "Sat", wastage: 9 },
  { day: "Sun", wastage: 3 }
];

const recentSales = [
  { id: 1, item: "Masala Dosa", quantity: 10, amount: 800, date: "01 Dec 2026" },
  { id: 2, item: "Idli", quantity: 15, amount: 450, date: "01 Dec 2026" },
  { id: 3, item: "Veg Meals", quantity: 8, amount: 960, date: "01 Dec 2026" },
  { id: 4, item: "Tea", quantity: 20, amount: 400, date: "01 Dec 2026" }
];

function Dashboard() {
  const summaryCards = [
    {
      title: "Total Sales",
      value: "₹25,000",
      icon: IndianRupee,
      color: "blue"
    },
    {
      title: "Total Wastage",
      value: "42 kg",
      icon: Trash2,
      color: "red"
    },
    {
      title: "Food Items",
      value: "18",
      icon: Utensils,
      color: "green"
    },
    {
      title: "Items Sold",
      value: "320",
      icon: ShoppingBag,
      color: "orange"
    }
  ];

  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your canteen overview.</p>
        </div>
        <span className="dashboard-date">01 December 2026</span>
      </div>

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
          <p className="chart-description">Daily sales overview</p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="sales" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Weekly Food Wastage</h3>
          <p className="chart-description">Daily wastage in kilograms</p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={wastageData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="wastage" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Recent Sales Table */}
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
              {recentSales.map((sale) => (
                <tr key={sale.id}>
                  <td>{sale.item}</td>
                  <td>{sale.quantity}</td>
                  <td>₹{sale.amount}</td>
                  <td>{sale.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;
