
import { useState } from "react";
import { Plus, Search } from "lucide-react";

function Sales() {
  const [sales, setSales] = useState([
    { id: 1, item: "Masala Dosa", quantity: 10, price: 80, date: "2026-12-01" },
    { id: 2, item: "Idli", quantity: 15, price: 30, date: "2026-12-01" },
    { id: 3, item: "Veg Meals", quantity: 8, price: 120, date: "2026-12-01" },
  ]);

  const [item, setItem] = useState("Masala Dosa");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("2026-12-01");
  const [search, setSearch] = useState("");

  const foodItems = [
    "Masala Dosa",
    "Idli",
    "Veg Meals",
    "Tea",
    "Samosa"
  ];

  function handleSubmit(e) {
    e.preventDefault();

    if (!quantity || !price || Number(quantity) <= 0 || Number(price) <= 0 || !date) {
      alert("Please enter valid sales details.");
      return;
    }

    const newSale = {
      id: Date.now(),
      item,
      quantity: Number(quantity),
      price: Number(price),
      date
    };

    setSales([...sales, newSale]);

    setQuantity("");
    setPrice("");

    alert("Sale recorded successfully!");
  }

  const filteredSales = sales.filter((sale) =>
    sale.item.toLowerCase().includes(search.toLowerCase())
  );

  const totalSales = sales.reduce(
    (total, sale) => total + sale.quantity * sale.price,
    0
  );

  const totalQuantity = sales.reduce(
    (total, sale) => total + sale.quantity,
    0
  );

  return (
    <div className="sales-page">

      <div className="sales-heading">
        <div>
          <h1>Sales Management</h1>
          <p>Record and manage daily canteen sales.</p>
        </div>
      </div>

      {/* Sales Summary */}
      <div className="sales-summary">
        <div className="sales-summary-card">
          <p>Total Sales Amount</p>
          <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
        </div>

        <div className="sales-summary-card">
          <p>Total Items Sold</p>
          <h2>{totalQuantity}</h2>
        </div>

        <div className="sales-summary-card">
          <p>Total Transactions</p>
          <h2>{sales.length}</h2>
        </div>
      </div>

      {/* Add Sales Form */}
      <div className="sales-form-card">
        <h3>Record New Sale</h3>

        <form onSubmit={handleSubmit}>
          <div className="sales-form-grid">

            <div className="form-group">
              <label>Select Food Item</label>
              <select
                value={item}
                onChange={(e) => setItem(e.target.value)}
              >
                {foodItems.map((food, index) => (
                  <option key={index} value={food}>
                    {food}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity Sold</label>
              <input
                type="number"
                min="1"
                placeholder="Enter quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Selling Price Per Item (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter selling price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Sale Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

          </div>

          <button type="submit" className="record-sale-btn">
            <Plus size={18} />
            Record Sale
          </button>
        </form>
      </div>

      {/* Sales Records */}
      <div className="sales-table-card">

        <div className="sales-table-heading">
          <h3>Sales Records</h3>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search food item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Food Item</th>
                <th>Quantity</th>
                <th>Price Per Item</th>
                <th>Total Amount</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredSales.length > 0 ? (
                filteredSales.map((sale, index) => (
                  <tr key={sale.id}>
                    <td>{index + 1}</td>
                    <td>{sale.item}</td>
                    <td>{sale.quantity}</td>
                    <td>₹{sale.price}</td>
                    <td>₹{(sale.quantity * sale.price).toLocaleString("en-IN")}</td>
                    <td>{sale.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No sales records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}

export default Sales;
