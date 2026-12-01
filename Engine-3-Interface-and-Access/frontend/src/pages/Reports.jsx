
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function Reports() {
  const [period, setPeriod] = useState("Daily");

  const reportData = {
    Daily: [
      { name: "Masala Dosa", sales: 800, wastage: 2 },
      { name: "Idli", sales: 450, wastage: 5 },
      { name: "Veg Meals", sales: 960, wastage: 3 },
      { name: "Tea", sales: 400, wastage: 1 },
      { name: "Samosa", sales: 300, wastage: 2 }
    ],
    Weekly: [
      { name: "Masala Dosa", sales: 4500, wastage: 8 },
      { name: "Idli", sales: 3200, wastage: 12 },
      { name: "Veg Meals", sales: 6000, wastage: 7 },
      { name: "Tea", sales: 2100, wastage: 5 },
      { name: "Samosa", sales: 1800, wastage: 6 }
    ],
    Monthly: [
      { name: "Masala Dosa", sales: 18000, wastage: 25 },
      { name: "Idli", sales: 12000, wastage: 35 },
      { name: "Veg Meals", sales: 24000, wastage: 20 },
      { name: "Tea", sales: 9000, wastage: 15 },
      { name: "Samosa", sales: 7500, wastage: 18 }
    ]
  };

  const currentData = reportData[period];

  const totalSales = currentData.reduce(
    (total, item) => total + item.sales, 0
  );

  const totalWastage = currentData.reduce(
    (total, item) => total + item.wastage, 0
  );

  const totalItems = currentData.length;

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
          <option value="Daily">Daily Report</option>
          <option value="Weekly">Weekly Report</option>
          <option value="Monthly">Monthly Report</option>
        </select>
      </div>

      {/* Report Summary */}
      <div className="reports-summary">

        <div className="report-card">
          <p>Total Sales</p>
          <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
        </div>

        <div className="report-card">
          <p>Total Wastage</p>
          <h2>{totalWastage} kg</h2>
        </div>

        <div className="report-card">
          <p>Food Items</p>
          <h2>{totalItems}</h2>
        </div>

      </div>

      {/* Sales Chart */}
      <div className="report-chart-card">
        <h3>{period} Item-wise Sales Report</h3>
        <p>Sales amount for each food item</p>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={currentData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="sales" fill="#2563eb" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Wastage Chart */}
      <div className="report-chart-card">
        <h3>{period} Item-wise Wastage Report</h3>
        <p>Wastage quantity for each food item</p>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={currentData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="wastage" fill="#ef4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Item-wise Report Table */}
      <div className="report-table-card">
        <h3>Item-wise Report Details</h3>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Sales Amount</th>
                <th>Wastage Quantity</th>
              </tr>
            </thead>

            <tbody>
              {currentData.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td>₹{item.sales.toLocaleString("en-IN")}</td>
                  <td>{item.wastage} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Reports;
