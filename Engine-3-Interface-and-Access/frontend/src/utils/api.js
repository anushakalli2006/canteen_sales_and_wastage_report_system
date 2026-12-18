export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const TOKEN_KEY = "canteen_admin_token";
const USER_KEY = "canteen_admin_user";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user || { username: "admin", role: "admin" }));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function authFetch(url, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent("canteen:unauthorized"));
  }

  return response;
}

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDateDDMMYYYY(value) {
  if (!value) return "-";

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-");
    return `${d}/${m}/${y}`;
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) return "-";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function validatePriceValue(raw) {
  const str = String(raw ?? "").trim();
  if (!str) return "Price is required";
  const num = Number(str);
  if (!Number.isFinite(num)) return "Price must be a valid number";
  if (num <= 0) return "Price must be greater than 0";
  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    return "Price can have at most 2 decimal places";
  }
  if (num > 9999999.99) return "Price cannot exceed ₹99,99,999.99";
  return "";
}

export function validateWholeQuantity(raw, { min = 1, label = "Quantity" } = {}) {
  const str = String(raw ?? "").trim();
  if (!str) return `${label} is required`;
  const num = Number(str);
  if (!Number.isFinite(num)) return `${label} must be a valid number`;
  if (!Number.isInteger(num)) return `${label} must be a whole number`;
  if (num < min) {
    return min === 0
      ? `${label} cannot be negative`
      : `${label} must be at least ${min}`;
  }
  if (num > 9999999) return `${label} exceeds maximum allowed limit`;
  return "";
}
