
import { useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const FOOD_API = `${API_BASE}/api/food`;
const WASTAGE_API = `${API_BASE}/api/wastage`;

function Wastage() {
  const [records, setRecords] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [foodId, setFoodId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Unsold food");
  const [search, setSearch] = useState("");

  async function loadData() {
    try {
      const [foodResponse, wastageResponse] = await Promise.all([
        fetch(FOOD_API),
        fetch(WASTAGE_API),
      ]);

      if (!foodResponse.ok || !wastageResponse.ok) {
        throw new Error("Unable to load data");
      }

      const foods = await foodResponse.json();
      const wastage = await wastageResponse.json();

      setFoodItems(foods);
      setRecords(wastage);

      if (foods.length > 0) {
        setFoodId((current) => current || String(foods[0].id));
      }
    } catch (error) {
      alert("Unable to load food or wastage records.");
      console.error(error);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !foodId ||
      !quantity ||
      Number(quantity) <= 0 ||
      !Number.isInteger(Number(quantity))
    ) {
      alert("Please select food and enter a valid whole quantity.");
      return;
    }

    try {
      const response = await fetch(WASTAGE_API, {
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
        throw new Error(result.message || "Unable to record wastage");
      }

      alert("Wastage recorded successfully!");

      setQuantity("");
      setReason("Unsold food");

      await loadData();
    } catch (error) {
      alert(error.message);
    }
  }

  const filteredRecords = records.filter((record) =>
    (record.food_name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalWastage = records.reduce(
    (total, record) => total + Number(record.quantity),
    0
  );

  const totalAmount = records.reduce(
    (total, record) => total + Number(record.wastage_amount),
    0
  );

  return (
    <div className="wastage-page">
      <div className="wastage-heading">
        <div>
          <h1>Wastage Management</h1>
          <p>Record and manage daily food wastage.</p>
        </div>
      </div>

      <div className="wastage-summary">
        <div className="wastage-summary-card">
          <p>Total Wastage</p>
          <h2>{totalWastage} kg</h2>
        </div>

        <div className="wastage-summary-card">
          <p>Total Wastage Records</p>
          <h2>{records.length}</h2>
        </div>

        <div className="wastage-summary-card">
          <p>Food Items Wasted</p>
          <h2>{new Set(records.map((record) => record.food_id)).size}</h2>
        </div>
      </div>

      <div className="wastage-form-card">
        <h3>Record New Wastage</h3>

        <form onSubmit={handleSubmit}>
          <div className="wastage-form-grid">
            <div className="form-group">
              <label>Select Food Item</label>
              <select
                value={foodId}
                onChange={(e) => setFoodId(e.target.value)}
                required
              >
                {foodItems.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Wasted Quantity (kg)</label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Enter wasted quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Wastage Date</label>
              <input
                type="text"
                value="Automatically recorded"
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Reason for Wastage</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option>Unsold food</option>
                <option>Food damaged</option>
                <option>Over preparation</option>
                <option>Expired food</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="record-wastage-btn"
            disabled={!foodItems.length}
          >
            <Plus size={18} />
            Record Wastage
          </button>
        </form>
      </div>

      <div className="wastage-table-card">
        <div className="wastage-table-heading">
          <h3>Wastage Records</h3>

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
                <th>Wasted Quantity</th>
                <th>Date</th>
                <th>Wastage Amount</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => (
                  <tr key={record.id}>
                    <td>{index + 1}</td>
                    <td>{record.food_name}</td>
                    <td>{record.quantity} kg</td>
                    <td>
                      {new Date(record.wastage_date).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      ₹{Number(record.wastage_amount).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">
                    No wastage records found.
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

export default Wastage;
