
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Utensils,
  ShoppingCart,
  Trash2,
  FileText
} from "lucide-react";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2>Canteen Manager</h2>

      <nav>
        <NavLink to="/"> 
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>

        <NavLink to="/food-items">
          <Utensils size={20} /> Food Items
        </NavLink>

        <NavLink to="/sales">
          <ShoppingCart size={20} /> Sales
        </NavLink>

        <NavLink to="/wastage">
          <Trash2 size={20} /> Wastage
        </NavLink>

        <NavLink to="/reports">
          <FileText size={20} /> Reports
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;
