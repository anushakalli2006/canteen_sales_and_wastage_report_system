
import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/food`;

function FoodItems() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "Breakfast",
    price: "",
    quantity: "",
  });

  // Load food items from backend
  const fetchItems = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Unable to load food items");

      const data = await response.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category: "Breakfast",
      price: "",
      quantity: "",
    });
    setEditId(null);
    setShowForm(false);
  };

  // Add or update food item
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      formData.price === "" ||
      formData.quantity === ""
    ) {
      alert("Please fill all fields");
      return;
    }

    if (
      Number(formData.price) <= 0 ||
      Number(formData.quantity) < 0
    ) {
      alert("Enter a valid price and quantity");
      return;
    }

    const foodData = {
      name: formData.name.trim(),
      price: Number(formData.price),
      available_quantity: Number(formData.quantity),
    };

    try {
      const response = await fetch(
        editId !== null ? `${API}/${editId}` : API,
        {
          method: editId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(foodData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save food item");
      }

      alert(
        result.message ||
          (editId !== null
            ? "Food item updated!"
            : "Food item added!")
      );

      resetForm();
      fetchItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      category: item.category || "Breakfast",
      price: item.price,
      quantity: item.available_quantity,
    });

    setEditId(item.id);
    setShowForm(true);
  };

  // Delete food item
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this food item?")) {
      try {
        const response = await fetch(`${API}/${id}`, {
          method: "DELETE",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to delete food item"
          );
        }

        alert(result.message || "Food item deleted successfully");
        fetchItems();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="food-page">
      <div className="food-header">
        <div>
          <h2>Food Items</h2>
          <p>Manage your canteen food items and prices</p>
        </div>

        <button
          className="food-add-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} /> Add Food Item
        </button>
      </div>

      <div className="food-summary">
        <div className="food-summary-card">
          <h3>{items.length}</h3>
          <p>Total Food Items</p>
        </div>

        <div className="food-summary-card">
          <h3>
            {items.filter((item) => item.available_quantity > 0).length}
          </h3>
          <p>Available Items</p>
        </div>

        <div className="food-summary-card">
          <h3>
            {items.reduce(
              (total, item) =>
                total + Number(item.available_quantity),
              0
            )}
          </h3>
          <p>Total Quantity</p>
        </div>
      </div>

      {showForm && (
        <div className="food-form-card">
          <div className="food-form-header">
            <h3>
              {editId !== null ? "Edit Food Item" : "Add New Food Item"}
            </h3>

            <button className="food-close-btn" onClick={resetForm}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="food-form-grid">
              <div className="form-group">
                <label>Food Item Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter food item name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Beverages</option>
                  <option>Snacks</option>
                </select>
              </div>

              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  min="1"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Available Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  min="0"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="food-form-actions">
              <button
                type="button"
                className="food-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="food-save-btn">
                {editId !== null ? "Update Item" : "Save Item"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="food-table-card">
        <div className="food-table-header">
          <h3>Food Item List</h3>

          <div className="food-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search food items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.category || "—"}</td>
                    <td>₹{item.price}</td>
                    <td>{item.available_quantity}</td>
                    <td>
                      <span
                        className={
                          item.available_quantity > 0
                            ? "food-status available"
                            : "food-status unavailable"
                        }
                      >
                        {item.available_quantity > 0
                          ? "Available"
                          : "Out of Stock"}
                      </span>
                    </td>
                    <td>
                      <div className="food-action-buttons">
                        <button
                          className="food-edit-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="food-delete-btn"
                          onClick={() => handleDelete(item.id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No food items found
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

export default FoodItems;
