import { Link } from "react-router-dom";
import { Home, AlertTriangle } from "lucide-react";

function NotFound() {
  return (
    <div className="not-found-card">
      <div className="not-found-icon">
        <AlertTriangle size={40} />
      </div>
      <h1>Page Not Found</h1>
      <p>
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link to="/" className="not-found-btn">
        <Home size={18} />
        Back to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;
