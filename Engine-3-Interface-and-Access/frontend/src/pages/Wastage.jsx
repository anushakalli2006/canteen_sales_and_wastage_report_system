
import { useState } from "react";
import { Plus, Search } from "lucide-react";

function Wastage() {
  const [records, setRecords] = useState([
    { id: 1, item: "Idli", quantity: 5, date: "2026-12-01", reason: "Unsold food" },
    { id: 2, item: "Masala Dosa", quantity: 2, date: "2026-12-01", reason: "Food damaged" },
    { id: 3, item: "Veg Meals", quantity: 3, date: "2026-12-01", reason: "Over preparation" },
  ]);

  const [item, setItem] = useState("Idli");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState("2026-12-01");
  const [reason, setReason] = useState("Unsold food");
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

    if (!quantity || Number(quantity) <= 0 || !date) {
      alert("Please enter valid wastage details.");
      return;
    }

    const newRecord = {
      id: Date.now(),
      item,
      quantity: Number(quantity),
      date,
      reason
    };

    setRecords([...records, newRecord]);

    setQuantity("");
    setReason("Unsold food");

    alert("Wastage record added successfully!");
  }

  const filteredRecords = records.filter((record) =>
    record.item.toLowerCase().includes(search.toLowerCase())
  );

  const totalWastage = records.reduce(
    (total, record) => total + record.quantity,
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

      {/* Wastage Summary */}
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
          <h2>{new Set(records.map((record) => record.item)).size}</h2>
        </div>
      </div>

      {/* Add Wastage Form */}
      <div className="wastage-form-card">
        <h3>Record New Wastage</h3>

        <form onSubmit={handleSubmit}>
          <div className="wastage-form-grid">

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
              <label>Wasted Quantity (kg)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter wasted quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Wastage Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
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

          <button type="submit" className="record-wastage-btn">
            <Plus size={18} />
            Record Wastage
          </button>
        </form>
      </div>

      {/* Wastage Records */}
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
                <th>Reason</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => (
                  <tr key={record.id}>
                    <td>{index + 1}</td>
                    <td>{record.item}</td>
                    <td>{record.quantity} kg</td>
                    <td>{record.date}</td>
                    <td>{record.reason}</td>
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
