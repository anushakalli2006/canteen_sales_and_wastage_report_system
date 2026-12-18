import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Utensils,
  ShoppingCart,
  Trash2,
  FileText,
  Store,
  X
} from "lucide-react";

import "./Sidebar.css";

function Sidebar({ isOpen = false, onClose }) {
  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        {/* Canteen Logo and Name */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Store size={25} />
          </div>

          <div className="brand-text">
            <h2>Canteen</h2>
            <span>Manager</span>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Single Divider */}
        <div className="sidebar-divider"></div>

        {/* Navigation Links */}
        <nav className="sidebar-nav" aria-label="Main navigation">
          <NavLink to="/" end onClick={handleNavClick}>
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/food-items" onClick={handleNavClick}>
            <Utensils size={19} />
            <span>Food Items</span>
          </NavLink>

          <NavLink to="/sales" onClick={handleNavClick}>
            <ShoppingCart size={19} />
            <span>Sales</span>
          </NavLink>

          <NavLink to="/wastage" onClick={handleNavClick}>
            <Trash2 size={19} />
            <span>Wastage</span>
          </NavLink>

          <NavLink to="/reports" onClick={handleNavClick}>
            <FileText size={19} />
            <span>Reports</span>
          </NavLink>
        </nav>

        {/* Food Image at Bottom */}
        <div className="sidebar-footer">
          <div className="sidebar-food-image">
            <img src="/idli.png" alt="South Indian food" />
          </div>

          <p className="food-caption">
            Good Food, Good Mood
          </p>

          <div className="sidebar-footer-line"></div>

          <span>
            © 2026 Canteen Management System
          </span>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
