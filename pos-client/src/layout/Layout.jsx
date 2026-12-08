import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { NAV } from "../lib/nav";

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const items = NAV.filter((item) => hasRole(...item.roles));

  return (
    <div className="flex h-screen bg-slate-100 text-slate-900">
      <aside className="flex w-56 shrink-0 flex-col bg-slate-900 text-slate-100">
        <div className="px-4 py-4 text-lg font-semibold">POS</div>

        <nav className="flex-1 space-y-1 px-2">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block rounded px-3 py-2 text-sm ${isActive ? "bg-slate-700" : "hover:bg-slate-800"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-700 p-3 text-sm">
          <div className="font-medium">{user.name}</div>
          <div className="text-xs text-slate-400">{user.roles.join(", ")}</div>
          <button onClick={logout} className="mt-2 text-xs underline">
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}