
import { useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const FOOD_API = `${API_BASE}/api/food`;
const SALES_API = `${API_BASE}/api/sales`;

function Sales() {
  const [sales, setSales] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [foodId, setFoodId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [search, setSearch] = useState("");

  const fetchFoodItems = async () => {
    try {
      const response = await fetch(FOOD_API);
      if (!response.ok) throw new Error("Unable to load food items");

      const data = await response.json();
      setFoodItems(data);

      if (data.length > 0) {
        setFoodId(String(data[0].id));
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const fetchSales = async () => {
    try {
      const response = await fetch(SALES_API);
      if (!response.ok) throw new Error("Unable to load sales");

      const data = await response.json();
      setSales(data);
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchFoodItems();
    fetchSales();
  }, []);

  const selectedFood = foodItems.find(
    (food) => String(food.id) === String(foodId)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!foodId || !quantity || Number(quantity) <= 0) {
      alert("Please enter valid sales details.");
      return;
    }

    try {
      const response = await fetch(SALES_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          food_id: Number(foodId),
          quantity: Number(quantity),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to record sale");
      }

      alert(
        `Sale recorded successfully! Total: ₹${result.total_amount}`
      );

      setQuantity("");
      await fetchSales();
      await fetchFoodItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredSales = sales.filter((sale) =>
    sale.food_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalSales = sales.reduce(
    (total, sale) => total + Number(sale.total_amount),
    0
  );

  const totalQuantity = sales.reduce(
    (total, sale) => total + Number(sale.quantity),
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

      <div className="sales-form-card">
        <h3>Record New Sale</h3>

        <form onSubmit={handleSubmit}>
          <div className="sales-form-grid">
            <div className="form-group">
              <label>Select Food Item</label>
              <select
                value={foodId}
                onChange={(e) => setFoodId(e.target.value)}
                required
              >
                {foodItems.length === 0 && (
                  <option value="">No food items available</option>
                )}

                {foodItems.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} (Stock: {food.available_quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity Sold</label>
              <input
                type="number"
                min="1"
                max={selectedFood?.available_quantity}
                placeholder="Enter quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Selling Price Per Item (₹)</label>
              <input
                type="text"
                value={selectedFood ? `₹${selectedFood.price}` : ""}
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Sale Date</label>
              <input
                type="text"
                value="Automatically recorded"
                readOnly
              />
            </div>
          </div>

          <button
            type="submit"
            className="record-sale-btn"
            disabled={!foodItems.length}
          >
            <Plus size={18} />
            Record Sale
          </button>
        </form>
      </div>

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
                    <td>{sale.food_name}</td>
                    <td>{sale.quantity}</td>
                    <td>
                      ₹{(
                        Number(sale.total_amount) /
                        Number(sale.quantity)
                      ).toFixed(2)}
                    </td>
                    <td>
                      ₹{Number(sale.total_amount).toLocaleString("en-IN")}
                    </td>
                    <td>
                      {new Date(sale.sale_date).toLocaleDateString("en-IN")}
                    </td>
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
