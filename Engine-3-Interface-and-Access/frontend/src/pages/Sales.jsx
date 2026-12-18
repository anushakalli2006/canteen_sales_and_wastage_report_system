import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Search } from "lucide-react";

import {
  API_BASE,
  authFetch,
  formatDateDDMMYYYY,
  validatePriceValue,
  validateWholeQuantity
} from "../utils/api";
import Pagination from "../components/Pagination";
import { Toast, ErrorRetryBanner } from "../components/Toast";

const FOOD_API = `${API_BASE}/api/food`;
const SALES_API = `${API_BASE}/api/sales`;

function Sales() {
  const [sales, setSales] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [foodId, setFoodId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [toast, setToast] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Load food items
  const fetchFoodItems = async () => {
    const response = await authFetch(FOOD_API);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load food items");
    }

    const list = Array.isArray(data) ? data : [];
    setFoodItems(list);
    setFoodId((current) => {
      if (!current) return "";
      return list.some((food) => String(food.item_id) === String(current))
        ? current
        : "";
    });
  };

  // Load sales records
  const fetchSales = async () => {
    const response = await authFetch(SALES_API);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load sales");
    }

    setSales(Array.isArray(data) ? data : []);
  };

  // Load both APIs
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      await Promise.all([
        fetchFoodItems(),
        fetchSales(),
      ]);
    } catch (error) {
      console.error("Sales loading error:", error);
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

  // Selected food item
  const selectedFood = foodItems.find(
    (food) => String(food.item_id) === String(foodId)
  );

  const handleFoodChange = (e) => {
    const nextId = e.target.value;
    setFoodId(nextId);

    const match = foodItems.find((food) => String(food.item_id) === String(nextId));
    setSellingPrice(match ? Number(match.price).toFixed(2) : "");

    setFieldErrors((prev) => ({
      ...prev,
      foodId: "",
      sellingPrice: "",
      quantity: ""
    }));
  };

  const validateSaleForm = () => {
    const errors = {};

    if (!foodId) {
      errors.foodId = "Please select a food item";
    }

    const qtyErr = validateWholeQuantity(quantity, {
      min: 1,
      label: "Quantity sold"
    });
    if (qtyErr) {
      errors.quantity = qtyErr;
    } else if (selectedFood && Number(quantity) > Number(selectedFood.quantity)) {
      errors.quantity = `Insufficient stock! Only ${selectedFood.quantity} ${selectedFood.item_name} available.`;
    }

    const priceErr = validatePriceValue(sellingPrice);
    if (priceErr) {
      errors.sellingPrice = priceErr;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Record new sale
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateSaleForm() || saving) return;

    try {
      setSaving(true);

      const response = await authFetch(SALES_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          food_id: Number(foodId),
          quantity: Number(quantity),
          selling_price: Number(Number(sellingPrice).toFixed(2)),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.available_quantity !== undefined) {
          setFieldErrors((prev) => ({
            ...prev,
            quantity: result.message
          }));
          return;
        }
        throw new Error(
          result.message || result.error || "Unable to record sale"
        );
      }

      setToast({
        type: "success",
        message: `Sale recorded successfully! Total Amount: ₹${Number(
          result.total_amount
        ).toFixed(2)}`
      });

      setFoodId("");
      setQuantity("");
      setSellingPrice("");
      setFieldErrors({});
      setCurrentPage(1);
      await loadData();
    } catch (error) {
      console.error("Sale error:", error);
      setToast({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  };

  // Search sales records
  const filteredSales = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sales;
    return sales.filter((sale) =>
      (sale.food_name || "").toLowerCase().includes(query)
    );
  }, [sales, search]);

  const totalPages = Math.max(1, Math.ceil(filteredSales.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedSales = filteredSales.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  // Calculate total sales amount
  const totalSales = sales.reduce(
    (total, sale) => total + Number(sale.total_amount || 0),
    0
  );

  // Calculate total quantity sold
  const totalQuantity = sales.reduce(
    (total, sale) => total + Number(sale.quantity || 0),
    0
  );

  return (
    <div className="sales-page">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Heading */}
      <div className="sales-heading">
        <div>
          <h1>Sales Management</h1>
          <p>Record and manage daily canteen sales.</p>
        </div>
      </div>

      {loadError && (
        <ErrorRetryBanner
          title="Sales Error"
          message={loadError}
          onRetry={loadData}
        />
      )}

      {/* Sales Summary */}
      <div className="sales-summary">
        <div className="sales-summary-card">
          <p>Total Sales Amount</p>
          <h2>
            ₹{totalSales.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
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

      {/* Record New Sale */}
      <div className="sales-form-card">
        <h3>Record New Sale</h3>

        <form onSubmit={handleSubmit} noValidate>
          <div className="sales-form-grid">
            <div className="form-group">
              <label htmlFor="sale-food-item">
                Select Food Item <span className="required-star">*</span>
              </label>

              <select
                id="sale-food-item"
                value={foodId}
                onChange={handleFoodChange}
                className={fieldErrors.foodId ? "input-error" : ""}
              >
                <option value="">Select food item</option>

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

            <div className="form-group">
              <label htmlFor="sale-quantity">
                Quantity Sold <span className="required-star">*</span>
              </label>

              <input
                id="sale-quantity"
                type="number"
                min="1"
                step="1"
                placeholder="Enter quantity"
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

            <div className="form-group">
              <label htmlFor="sale-price">
                Selling Price Per Item (₹) <span className="required-star">*</span>
              </label>

              <input
                id="sale-price"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Select food item to fill price"
                value={sellingPrice}
                onChange={(e) => {
                  setSellingPrice(e.target.value);
                  if (fieldErrors.sellingPrice) {
                    setFieldErrors((prev) => ({ ...prev, sellingPrice: "" }));
                  }
                }}
                className={fieldErrors.sellingPrice ? "input-error" : ""}
              />

              {fieldErrors.sellingPrice && (
                <span className="field-error" role="alert">
                  {fieldErrors.sellingPrice}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="sale-date">Sale Date</label>

              <input
                id="sale-date"
                type="text"
                value="Automatically recorded"
                readOnly
              />
            </div>
          </div>

          <button
            type="submit"
            className="record-sale-btn"
            disabled={!foodItems.length || saving}
          >
            <Plus size={18} />
            {saving ? "Recording..." : "Record Sale"}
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
              aria-label="Search sales records"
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
                <th>Quantity</th>
                <th>Price Per Item</th>
                <th>Total Amount</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    Loading sales records...
                  </td>
                </tr>
              ) : paginatedSales.length > 0 ? (
                paginatedSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>{sale.id}</td>

                    <td>{sale.food_name || "Unknown item"}</td>

                    <td>{sale.quantity}</td>

                    <td>
                      ₹{Number(sale.selling_price).toFixed(2)}
                    </td>

                    <td>
                      ₹{Number(sale.total_amount).toFixed(2)}
                    </td>

                    <td>{formatDateDDMMYYYY(sale.sale_date)}</td>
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

        <Pagination
          totalItems={filteredSales.length}
          currentPage={safePage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}

export default Sales;
