import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth";

export default function ProtectedRoute({ roles }) {
  const { user, loading, hasRole } = useAuth();

  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !hasRole(...roles)) return <h2>Not allowed</h2>;

  return <Outlet />;
}