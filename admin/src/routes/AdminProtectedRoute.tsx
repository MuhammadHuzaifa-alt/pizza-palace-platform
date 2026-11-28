import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useState } from "react";

import { useAdminAuth } from "../context/AdminAuthContext";

import AdminNavbar from "../components/layout/AdminNavbar";
import AdminSidebar from "../components/layout/AdminSidebar";

function AdminProtectedRoute() {
  const {
    isAuthenticated,
    isLoading,
  } = useAdminAuth();

  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  if (isLoading) {
    return (
      <div className="admin-layout">
        <main className="admin-main">
          <div className="admin-content">
            <div className="admin-auth-loading">
              Checking admin session...
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      <AdminNavbar
        onMenuClick={() =>
          setSidebarOpen(true)
        }
      />

      <main className="admin-main">
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminProtectedRoute;