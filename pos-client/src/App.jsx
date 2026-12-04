import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider"
import ProtectedRoute from "./auth/ProtectedRoute";
import Login from "./pages/Login";
import Home from "./pages/Home";
import AdminOnly from "./pages/AdminOnly";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
          </Route>
          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route path="/admin" element={<AdminOnly />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}