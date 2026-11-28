import {
  Bell,
  Menu,
  Search,
} from "lucide-react";

import { useAdminAuth } from "../../context/AdminAuthContext";

interface AdminNavbarProps {
  onMenuClick: () => void;
}

function AdminNavbar({
  onMenuClick,
}: AdminNavbarProps) {
  const { admin } = useAdminAuth();

  return (
    <header className="admin-navbar">
      <div className="admin-navbar__left">
        <button
          type="button"
          className="admin-navbar__menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="admin-navbar__title">
          <span>Pizza Palace</span>
          <strong>Administration</strong>
        </div>
      </div>

      <div className="admin-navbar__right">
        <button
          type="button"
          className="admin-navbar__icon-button"
          aria-label="Search"
        >
          <Search size={18} />
        </button>

        <button
          type="button"
          className="admin-navbar__icon-button"
          aria-label="Notifications"
        >
          <Bell size={18} />

          <span className="admin-navbar__notification-dot" />
        </button>

        <div className="admin-navbar__profile">
          <div className="admin-navbar__avatar">
            {admin?.name?.charAt(0).toUpperCase() ||
              "A"}
          </div>

          <div className="admin-navbar__profile-info">
            <strong>
              {admin?.name || "Administrator"}
            </strong>

            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;