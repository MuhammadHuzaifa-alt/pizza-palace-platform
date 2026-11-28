import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AdminAuthProvider from "../context/AdminAuthContext";
import AdminProtectedRoute from "./AdminProtectedRoute";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Menu from "../pages/Menu";
import Categories from "../pages/Categories";
import Orders from "../pages/Orders";
import Delivery from "../pages/Delivery";
import Payments from "../pages/Payments";
import Users from "../pages/Users";
import Reports from "../pages/Reports";
import Inventory from "../pages/Inventory";
import ContactMessages from "../pages/ContactMessages";

function AppRoutes() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <Routes>
          {/* ========================================
              PUBLIC ROUTES
          ======================================== */}

          <Route
            path="/login"
            element={<Login />}
          />

          {/* ========================================
              PROTECTED ADMIN ROUTES
          ======================================== */}

          <Route
            element={<AdminProtectedRoute />}
          >
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/menu"
              element={<Menu />}
            />

            <Route
              path="/categories"
              element={<Categories />}
            />

            <Route
              path="/orders"
              element={<Orders />}
            />

            <Route
              path="/delivery"
              element={<Delivery />}
            />

            <Route
              path="/payments"
              element={<Payments />}
            />

            <Route
              path="/users"
              element={<Users />}

            />
            <Route
              path="/reports"
              element={<Reports />}
            />
            <Route
              path="/inventory"
              element={<Inventory />}
            />
            <Route
              path="/contact-messages"
              element={<ContactMessages />}
            />
          </Route>

          {/* ========================================
              DEFAULT ROUTE
          ======================================== */}

          <Route
            path="/"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

          {/* ========================================
              UNKNOWN ROUTES
          ======================================== */}

          <Route
            path="*"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />
        </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;