import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserCircle, ChevronDown, Menu, LogOut, LogIn, ShieldCheck, LayoutDashboard, FileText } from "lucide-react";

function Navbar({ onToggleSidebar, user, requireAuth, onLogout, onOpenLogin }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleNavigate = (path) => {
    setDropdownOpen(false);
    navigate(path);
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="navbar-title">
          <h3>Canteen Sales &amp; Wastage System</h3>
          <p>Management Dashboard</p>
        </div>
      </div>

      <div className="admin-dropdown-wrap" ref={dropdownRef}>
        <button
          type="button"
          className="user-info"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-expanded={dropdownOpen}
          aria-haspopup="menu"
          aria-label="Admin menu"
        >
          <span className="user-avatar">
            <UserCircle size={22} />
          </span>

          <span>{user?.username || "Admin"}</span>
          <ChevronDown size={16} />
        </button>

        {dropdownOpen && (
          <div className="admin-dropdown-menu" role="menu">
            <div className="admin-dropdown-header">
              <ShieldCheck size={16} />
              <div>
                <strong>{user?.username || "Admin"}</strong>
                <span>{requireAuth ? "Authenticated Session" : "Canteen Manager"}</span>
              </div>
            </div>

            <button
              type="button"
              className="admin-dropdown-item"
              role="menuitem"
              onClick={() => handleNavigate("/")}
            >
              <LayoutDashboard size={15} />
              Dashboard Overview
            </button>

            <button
              type="button"
              className="admin-dropdown-item"
              role="menuitem"
              onClick={() => handleNavigate("/reports")}
            >
              <FileText size={15} />
              View Reports
            </button>

            {user ? (
              <button
                type="button"
                className="admin-dropdown-item admin-dropdown-danger"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                className="admin-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenLogin();
                }}
              >
                <LogIn size={15} />
                Admin Sign In
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
