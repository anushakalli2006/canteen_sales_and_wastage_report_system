import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";

import {
  API_BASE,
  authFetch,
  validatePriceValue,
  validateWholeQuantity
} from "../utils/api";
import Pagination from "../components/Pagination";
import { Toast, ErrorRetryBanner } from "../components/Toast";

const API = `${API_BASE}/api/food`;

function FoodItems() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [sortField, setSortField] = useState("item_id");
  const [sortDir, setSortDir] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [formData, setFormData] = useState({
    item_name: "",
    price: "",
    quantity: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch active and hidden food items
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await authFetch(`${API}/all`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load food items");
      }

      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(
        error.message === "Failed to fetch"
          ? "Unable to connect to the backend server. Please check if the server is running."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const activeItems = useMemo(
    () => items.filter((item) => Number(item.is_active) === 1),
    [items]
  );

  const hiddenItems = useMemo(
    () => items.filter((item) => Number(item.is_active) === 0),
    [items]
  );

  const displayedItems = showHidden ? hiddenItems : activeItems;

  const filteredAndSortedItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? displayedItems.filter((item) =>
          (item.item_name || "").toLowerCase().includes(query)
        )
      : displayedItems;

    return [...filtered].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === "item_name") {
        valA = String(valA || "").toLowerCase();
        valB = String(valB || "").toLowerCase();
        const cmp = valA.localeCompare(valB);
        return sortDir === "asc" ? cmp : -cmp;
      }

      valA = Number(valA || 0);
      valB = Number(valB || 0);
      return sortDir === "asc" ? valA - valB : valB - valA;
    });
  }, [displayedItems, search, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedItems.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredAndSortedItems.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  const totalStock = activeItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const availableItems = activeItems.filter(
    (item) => Number(item.quantity) > 0
  ).length;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="sort-icon-muted" />;
    return sortDir === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const resetForm = () => {
    setFormData({
      item_name: "",
      price: "",
      quantity: "",
    });
    setFieldErrors({});
    setEditId(null);
    setShowForm(false);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = formData.item_name.trim();

    if (!trimmedName) {
      errors.item_name = "Food item name is required";
    } else if (trimmedName.length > 100) {
      errors.item_name = "Food item name must be 100 characters or fewer";
    } else {
      const duplicate = items.some(
        (item) =>
          item.item_name.trim().toLowerCase() === trimmedName.toLowerCase() &&
          item.item_id !== editId
      );
      if (duplicate) {
        errors.item_name = "Food item already exists";
      }
    }

    const priceErr = validatePriceValue(formData.price);
    if (priceErr) errors.price = priceErr;

    const qtyErr = validateWholeQuantity(formData.quantity, {
      min: 0,
      label: "Available quantity"
    });
    if (qtyErr) errors.quantity = qtyErr;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Add or update food item
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || saving) return;

    const payload = {
      item_name: formData.item_name.trim(),
      price: Number(Number(formData.price).toFixed(2)),
      quantity: Number(formData.quantity),
    };

    try {
      setSaving(true);
      const response = await authFetch(
        editId !== null ? `${API}/${editId}` : API,
        {
          method: editId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          setFieldErrors((prev) => ({
            ...prev,
            item_name: result.message || "Food item already exists"
          }));
          return;
        }
        throw new Error(result.message || "Unable to save food item");
      }

      showToast(result.message || "Food item saved successfully");
      resetForm();
      await fetchItems();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  // Edit food item
  const handleEdit = (item) => {
    setFormData({
      item_name: item.item_name,
      price: String(item.price ?? ""),
      quantity: String(item.quantity ?? 0),
    });
    setFieldErrors({});
    setEditId(item.item_id);
    setShowForm(true);
  };

  // Hide food item
  const handleHide = async (id) => {
    if (!window.confirm("Do you want to hide this food item?")) {
      return;
    }

    try {
      const response = await authFetch(`${API}/${id}/hide`, {
        method: "PATCH",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to hide food item");
      }

      showToast("Food item hidden successfully");
      await fetchItems();
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  // Unhide food item
  const handleUnhide = async (id) => {
    if (!window.confirm("Do you want to unhide this food item?")) {
      return;
    }

    try {
      const response = await authFetch(`${API}/${id}/unhide`, {
        method: "PATCH",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to unhide food item");
      }

      showToast("Food item unhidden successfully");
      await fetchItems();
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  // Permanently delete food item
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Permanently delete this food item? Items with sales or wastage history cannot be deleted."
      )
    ) {
      return;
    }

    try {
      const response = await authFetch(`${API}/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete food item");
      }

      showToast(result.message || "Food item deleted successfully");
      await fetchItems();
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  return (
    <div className="food-page">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Heading */}
      <div className="food-header">
        <div>
          <h2>Food Items</h2>
          <p>Manage food items, prices and stock quantity</p>
        </div>

        <button
          type="button"
          className="food-add-btn"
          onClick={() => {
            setEditId(null);
            setFieldErrors({});
            setFormData({
              item_name: "",
              price: "",
              quantity: "",
            });
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Food Item
        </button>
      </div>

      {loadError && (
        <ErrorRetryBanner
          title="Food Items Error"
          message={loadError}
          onRetry={fetchItems}
        />
      )}

      {/* Summary Cards */}
      <div className="food-summary">
        <div className="food-summary-card">
          <h3>{activeItems.length}</h3>
          <p>Active Food Items</p>
        </div>

        <div className="food-summary-card">
          <h3>{availableItems}</h3>
          <p>Available Items</p>
        </div>

        <div className="food-summary-card">
          <h3>{totalStock}</h3>
          <p>Total Stock Quantity</p>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="food-form-card">
          <div className="food-form-header">
            <h3>
              {editId !== null ? "Modify Food Item" : "Add New Food Item"}
            </h3>

            <button
              className="food-close-btn"
              type="button"
              onClick={resetForm}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="food-form-grid">
              <div className="form-group">
                <label htmlFor="food-item-name">
                  Food Item Name <span className="required-star">*</span>
                </label>
                <input
                  id="food-item-name"
                  type="text"
                  name="item_name"
                  placeholder="Enter food name"
                  value={formData.item_name}
                  onChange={handleChange}
                  maxLength={100}
                  className={fieldErrors.item_name ? "input-error" : ""}
                />
                {fieldErrors.item_name && (
                  <span className="field-error" role="alert">
                    {fieldErrors.item_name}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="food-item-price">
                  Price (₹) <span className="required-star">*</span>
                </label>
                <input
                  id="food-item-price"
                  type="number"
                  name="price"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter price"
                  value={formData.price}
                  onChange={handleChange}
                  className={fieldErrors.price ? "input-error" : ""}
                />
                {fieldErrors.price && (
                  <span className="field-error" role="alert">
                    {fieldErrors.price}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="food-item-quantity">
                  Available Quantity <span className="required-star">*</span>
                </label>
                <input
                  id="food-item-quantity"
                  type="number"
                  name="quantity"
                  min="0"
                  step="1"
                  placeholder="Enter stock quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  className={fieldErrors.quantity ? "input-error" : ""}
                />
                {fieldErrors.quantity && (
                  <span className="field-error" role="alert">
                    {fieldErrors.quantity}
                  </span>
                )}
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

              <button type="submit" className="food-save-btn" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editId !== null
                  ? "Update Item"
                  : "Save Item"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Food Item Table */}
      <div className="food-table-card">
        <div className="food-table-header">
          <div className="food-table-title-group">
            <h3>
              {showHidden ? "Hidden Food Items" : "Active Food Items"}
            </h3>

            <button
              type="button"
              className="toggle-hidden-btn"
              onClick={() => {
                setShowHidden(!showHidden);
                setSearch("");
                setCurrentPage(1);
              }}
            >
              {showHidden ? (
                <>
                  <Eye size={16} /> Show Active Items
                </>
              ) : (
                <>
                  <EyeOff size={16} /> Show Hidden Items ({hiddenItems.length})
                </>
              )}
            </button>
          </div>

          <div className="food-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search food items..."
              aria-label="Search food items"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="sortable-th"
                    onClick={() => handleSort("item_id")}
                  >
                    ID {renderSortIcon("item_id")}
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="sortable-th"
                    onClick={() => handleSort("item_name")}
                  >
                    Food Item {renderSortIcon("item_name")}
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="sortable-th"
                    onClick={() => handleSort("price")}
                  >
                    Price {renderSortIcon("price")}
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="sortable-th"
                    onClick={() => handleSort("quantity")}
                  >
                    Available Quantity {renderSortIcon("quantity")}
                  </button>
                </th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    Loading food items...
                  </td>
                </tr>
              ) : paginatedItems.length > 0 ? (
                paginatedItems.map((item) => (
                  <tr key={item.item_id}>
                    <td>{item.item_id}</td>

                    <td>
                      <strong>{item.item_name}</strong>
                    </td>

                    <td>
                      ₹{Number(item.price).toFixed(2)}
                    </td>

                    <td>{item.quantity}</td>

                    <td>
                      {Number(item.is_active) === 1 ? (
                        <span className="food-status-active">Active</span>
                      ) : (
                        <span className="food-status-hidden">Hidden</span>
                      )}
                    </td>

                    <td>
                      <div className="food-action-buttons">
                        <button
                          type="button"
                          className="food-edit-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                          aria-label={`Edit ${item.item_name}`}
                        >
                          <Pencil size={16} />
                        </button>

                        {Number(item.is_active) === 1 ? (
                          <button
                            type="button"
                            className="food-edit-btn"
                            onClick={() => handleHide(item.item_id)}
                            title="Hide"
                            aria-label={`Hide ${item.item_name}`}
                          >
                            <EyeOff size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="food-edit-btn"
                            onClick={() => handleUnhide(item.item_id)}
                            title="Unhide"
                            aria-label={`Unhide ${item.item_name}`}
                          >
                            <Eye size={16} />
                          </button>
                        )}

                        <button
                          type="button"
                          className="food-delete-btn"
                          onClick={() => handleDelete(item.item_id)}
                          title="Delete"
                          aria-label={`Delete ${item.item_name}`}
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
                    {showHidden
                      ? "No hidden food items found."
                      : "No active food items found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredAndSortedItems.length}
          currentPage={safePage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}

export default FoodItems;
