import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();

  // 1. Wait for /auth/me to finish so an admin isn't redirected on refresh
  if (loading) {
    return (
      <div className="min-h-screen bg-[#101412] flex items-center justify-center text-gray-400 text-sm">
        Checking permissions...
      </div>
    );
  }

  // 2. Not logged in → send to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 3. Logged in, but not an admin → send to customer homepage
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // 4. Verified admin → render the dashboard
  return children;
}
