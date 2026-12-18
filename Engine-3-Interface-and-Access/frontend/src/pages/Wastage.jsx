import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Search, Trash2 } from "lucide-react";

import {
  API_BASE,
  authFetch,
  formatDateDDMMYYYY,
  getTodayISO,
  validateWholeQuantity
} from "../utils/api";
import Pagination from "../components/Pagination";
import { Toast, ErrorRetryBanner } from "../components/Toast";

const FOOD_API = `${API_BASE}/api/food`;
const WASTAGE_API = `${API_BASE}/api/wastage`;

function Wastage() {
  const [records, setRecords] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [foodId, setFoodId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [wastageDate, setWastageDate] = useState(() => getTodayISO());
  const [reason, setReason] = useState("Unsold food");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [toast, setToast] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const todayISO = getTodayISO();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const [foodResponse, wastageResponse] = await Promise.all([
        authFetch(FOOD_API),
        authFetch(WASTAGE_API)
      ]);

      if (!foodResponse.ok || !wastageResponse.ok) {
        throw new Error("Unable to load food or wastage records");
      }

      const foods = await foodResponse.json();
      const wastage = await wastageResponse.json();

      const foodList = Array.isArray(foods) ? foods : [];
      setFoodItems(foodList);
      setRecords(Array.isArray(wastage) ? wastage : []);

      setFoodId((current) => {
        if (!current) return "";
        return foodList.some((food) => String(food.item_id) === String(current))
          ? current
          : "";
      });
    } catch (error) {
      console.error(error);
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
    loadData();
  }, [loadData]);

  const selectedFood = foodItems.find(
    (food) => String(food.item_id) === String(foodId)
  );

  const validateWastageForm = () => {
    const errors = {};

    if (!foodId) {
      errors.foodId = "Please select a food item";
    }

    const qtyErr = validateWholeQuantity(quantity, {
      min: 1,
      label: "Wasted quantity"
    });
    if (qtyErr) {
      errors.quantity = qtyErr;
    } else if (selectedFood && Number(quantity) > Number(selectedFood.quantity)) {
      errors.quantity = `Wastage quantity exceeds available stock! Only ${selectedFood.quantity} ${selectedFood.item_name} pieces available.`;
    }

    if (!wastageDate) {
      errors.wastageDate = "Wastage date is required";
    } else if (wastageDate > getTodayISO()) {
      errors.wastageDate = "Future dates are not allowed";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateWastageForm() || saving) return;

    try {
      setSaving(true);

      const response = await authFetch(WASTAGE_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          food_id: Number(foodId),
          quantity: Number(quantity),
          wastage_date: wastageDate,
          reason: reason
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to record wastage");
      }

      setToast({
        type: "success",
        message: "Wastage recorded successfully!"
      });

      setFoodId("");
      setQuantity("");
      setWastageDate(getTodayISO());
      setReason("Unsold food");
      setFieldErrors({});
      setCurrentPage(1);

      await loadData();
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteRecord(record) {
    if (
      !window.confirm(
        `Delete wastage record #${record.id} (${record.food_name} - ${record.quantity} pieces)?`
      )
    ) {
      return;
    }

    try {
      const response = await authFetch(`${WASTAGE_API}/${record.id}`, {
        method: "DELETE"
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete wastage record");
      }

      setToast({
        type: "success",
        message: result.message || "Wastage record deleted successfully"
      });
      await loadData();
    } catch (error) {
      setToast({ type: "error", message: error.message });
    }
  }

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return records;
    return records.filter((record) =>
      (record.food_name || "").toLowerCase().includes(query)
    );
  }, [records, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRecords = filteredRecords.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  const totalWastage = records.reduce(
    (total, record) => total + Number(record.quantity || 0),
    0
  );

  return (
    <div className="wastage-page">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Heading */}
      <div className="wastage-heading">
        <div>
          <h1>Wastage Management</h1>
          <p>Record and manage daily food wastage.</p>
        </div>
      </div>

      {loadError && (
        <ErrorRetryBanner
          title="Wastage Error"
          message={loadError}
          onRetry={loadData}
        />
      )}

      {/* Summary Cards */}
      <div className="wastage-summary">
        <div className="wastage-summary-card">
          <p>Total Wastage</p>
          <h2>{totalWastage} pieces</h2>
        </div>

        <div className="wastage-summary-card">
          <p>Total Wastage Records</p>
          <h2>{records.length}</h2>
        </div>

        <div className="wastage-summary-card">
          <p>Food Items Wasted</p>
          <h2>
            {new Set(records.map((record) => record.food_id)).size}
          </h2>
        </div>
      </div>

      {/* Record Wastage Form */}
      <div className="wastage-form-card">
        <h3>Record New Wastage</h3>

        <form onSubmit={handleSubmit} noValidate>
          <div className="wastage-form-grid">
            <div className="wastage-field">
              <label htmlFor="wastage-food-item">
                Select Food Item <span className="required-star">*</span>
              </label>

              <select
                id="wastage-food-item"
                value={foodId}
                onChange={(e) => {
                  setFoodId(e.target.value);
                  setFieldErrors((prev) => ({
                    ...prev,
                    foodId: "",
                    quantity: ""
                  }));
                }}
                className={fieldErrors.foodId ? "input-error" : ""}
              >
                <option value="">Choose food item</option>

                {foodItems.map((food) => (
                  <option
                    key={food.item_id}
                    value={food.item_id}
                  >
                    {food.item_name} (Stock: {food.quantity})
                  </option>
                ))}
              </select>

              {fieldErrors.foodId && (
                <span className="field-error" role="alert">
                  {fieldErrors.foodId}
                </span>
              )}
            </div>

            <div className="wastage-field">
              <label htmlFor="wastage-quantity">
                Wasted Quantity (Pieces) <span className="required-star">*</span>
              </label>

              <input
                id="wastage-quantity"
                type="number"
                min="1"
                step="1"
                placeholder="Enter wasted quantity"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (fieldErrors.quantity) {
                    setFieldErrors((prev) => ({ ...prev, quantity: "" }));
                  }
                }}
                className={fieldErrors.quantity ? "input-error" : ""}
              />

              {fieldErrors.quantity && (
                <span className="field-error" role="alert">
                  {fieldErrors.quantity}
                </span>
              )}
            </div>

            <div className="wastage-field">
              <label htmlFor="wastage-date">
                Wastage Date <span className="required-star">*</span>
              </label>

              <input
                id="wastage-date"
                type="date"
                max={todayISO}
                value={wastageDate}
                onChange={(e) => {
                  setWastageDate(e.target.value);
                  if (fieldErrors.wastageDate) {
                    setFieldErrors((prev) => ({ ...prev, wastageDate: "" }));
                  }
                }}
                className={fieldErrors.wastageDate ? "input-error" : ""}
              />

              {fieldErrors.wastageDate && (
                <span className="field-error" role="alert">
                  {fieldErrors.wastageDate}
                </span>
              )}
            </div>

            <div className="wastage-field">
              <label htmlFor="wastage-reason">Reason for Wastage</label>

              <select
                id="wastage-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="Unsold food">Unsold food</option>
                <option value="Expired">Expired</option>
                <option value="Spoiled">Spoiled</option>
                <option value="Overcooked">Overcooked</option>
                <option value="Food damaged">Food damaged</option>
                <option value="Over preparation">Over preparation</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="record-wastage-btn"
            disabled={!foodItems.length || saving}
          >
            <Plus size={18} />
            {saving ? "Recording..." : "Record Wastage"}
          </button>
        </form>
      </div>

      {/* Wastage Records */}
      <div className="wastage-table-card">
        <div className="wastage-table-heading">
          <h3>Wastage Records</h3>

          <div className="wastage-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search food item..."
              aria-label="Search wastage records"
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
                <th>ID</th>
                <th>Food Item</th>
                <th>Wasted Quantity</th>
                <th>Date</th>
                <th>Reason</th>
                <th>Wastage Amount</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="no-data">
                    Loading wastage records...
                  </td>
                </tr>
              ) : paginatedRecords.length > 0 ? (
                paginatedRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.id}</td>
                    <td>{record.food_name}</td>
                    <td>{record.quantity} pieces</td>
                    <td>{formatDateDDMMYYYY(record.wastage_date)}</td>
                    <td>{record.reason || "Unsold food"}</td>
                    <td>
                      ₹{Number(record.wastage_amount || 0).toFixed(2)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="food-delete-btn"
                        onClick={() => handleDeleteRecord(record)}
                        title="Delete"
                        aria-label={`Delete wastage record for ${record.food_name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    No wastage records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredRecords.length}
          currentPage={safePage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}

export default Wastage;
