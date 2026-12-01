
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import FoodItems from "./pages/FoodItems";
import Sales from "./pages/Sales";
import Wastage from "./pages/Wastage";
import Reports from "./pages/Reports";

import "./style.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">

        <Sidebar />

        <div className="main-content">
          <Navbar />

          <div className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/food-items" element={<FoodItems />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/wastage" element={<Wastage />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </div>

        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
