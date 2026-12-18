import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import FoodItems from "./pages/FoodItems";
import Sales from "./pages/Sales";
import Wastage from "./pages/Wastage";
import Reports from "./pages/Reports";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";

import {
  API_BASE,
  getAuthToken,
  getStoredUser,
  clearAuthSession
} from "./utils/api";

import "./style.css";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [requireAuth, setRequireAuth] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const checkAuthConfig = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/config`);
        if (res.ok) {
          const cfg = await res.json();
          setRequireAuth(Boolean(cfg.requireAuth));

          if (cfg.requireAuth && getAuthToken()) {
            const verifyRes = await fetch(`${API_BASE}/api/auth/verify`, {
              headers: { Authorization: `Bearer ${getAuthToken()}` }
            });
            if (!verifyRes.ok) {
              clearAuthSession();
              setUser(null);
            }
          }
        }
      } catch {
        // Backend offline; let pages display connection error + retry
      } finally {
        setAuthChecked(true);
      }
    };

    checkAuthConfig();

    const handleUnauthorized = () => {
      clearAuthSession();
      setUser(null);
      setRequireAuth(true);
    };

    window.addEventListener("canteen:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("canteen:unauthorized", handleUnauthorized);
    };
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setShowLoginModal(false);
  };

  if (authChecked && requireAuth && !user) {
    return (
      <Login
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setShowLoginModal(false);
        }}
      />
    );
  }

  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="main-content">
          <Navbar
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            user={user}
            requireAuth={requireAuth}
            onLogout={handleLogout}
            onOpenLogin={() => setShowLoginModal(true)}
          />

          <div className="page-content">
            {showLoginModal ? (
              <Login
                showCancel
                onCancel={() => setShowLoginModal(false)}
                onLoginSuccess={(loggedInUser) => {
                  setUser(loggedInUser);
                  setShowLoginModal(false);
                }}
              />
            ) : (
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/food-items" element={<FoodItems />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/wastage" element={<Wastage />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            )}
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
