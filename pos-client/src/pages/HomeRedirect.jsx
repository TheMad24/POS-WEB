import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { ROLES } from "../lib/roles";

export default function HomeRedirect() {
  const { hasRole, logout } = useAuth();

  if (hasRole(ROLES.ADMIN, ROLES.SALESMAN)) return <Navigate to="/counter" replace />;
  if (hasRole(ROLES.ECOM_SALESMAN)) return <Navigate to="/stock" replace />;

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold">No access</h1>
      <p className="mt-2 text-slate-600">This account cannot use the POS app.</p>
      <button onClick={logout} className="mt-4 rounded bg-slate-900 px-3 py-2 text-sm text-white">
        Log out
      </button>
    </div>
  );
}