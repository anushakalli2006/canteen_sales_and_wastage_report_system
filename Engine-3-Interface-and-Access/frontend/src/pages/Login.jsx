import { useState } from "react";
import { Lock, LogIn } from "lucide-react";
import { API_BASE, setAuthSession } from "../utils/api";

function Login({ onLoginSuccess, onCancel, showCancel = false }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Username and password are required.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Invalid credentials");
      }

      setAuthSession(data.token, data.user);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || "Unable to connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <Lock size={26} />
          </div>
          <h2>Admin Sign In</h2>
          <p>Canteen Sales &amp; Wastage System</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-username">
              Username <span className="required-star">*</span>
            </label>
            <input
              id="login-username"
              type="text"
              placeholder="Enter admin username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError("");
              }}
              autoComplete="username"
            />
          </div>

          <div className="form-group" style={{ marginTop: "14px" }}>
            <label htmlFor="login-password">
              Password <span className="required-star">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="field-error" role="alert" style={{ marginTop: "10px" }}>
              {error}
            </p>
          )}

          <div className="login-actions">
            <button type="submit" className="record-sale-btn" disabled={loading}>
              <LogIn size={17} />
              {loading ? "Signing in..." : "Sign In"}
            </button>

            {showCancel && onCancel && (
              <button
                type="button"
                className="food-cancel-btn"
                onClick={onCancel}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
