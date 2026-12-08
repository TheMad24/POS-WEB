import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";
import { ToastProvider } from "./ui/ToastProvider";
import Layout from "./layout/Layout";
import Login from "./pages/Login";
import HomeRedirect from "./pages/HomeRedirect";
import NotFound from "./pages/NotFound";
import Placeholder from "./pages/Placeholder";
import { ROLES } from "./lib/roles";

const { ADMIN, SALESMAN, ECOM_SALESMAN } = ROLES;

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route index element={<HomeRedirect />} />

                <Route element={<ProtectedRoute roles={[ADMIN, SALESMAN]} />}>
                  <Route path="counter" element={<Placeholder title="Counter" />} />
                  <Route path="sales" element={<Placeholder title="Sales" />} />
                  <Route path="reports" element={<Placeholder title="Daily summary" />} />
                </Route>

                <Route element={<ProtectedRoute roles={[ADMIN, SALESMAN, ECOM_SALESMAN]} />}>
                  <Route path="stock" element={<Placeholder title="Stock" />} />
                </Route>

                <Route element={<ProtectedRoute roles={[ADMIN]} />}>
                  <Route path="products" element={<Placeholder title="Products" />} />
                  <Route path="categories" element={<Placeholder title="Categories" />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}