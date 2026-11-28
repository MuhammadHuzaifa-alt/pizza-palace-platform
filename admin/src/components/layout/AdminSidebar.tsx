import {
  BarChart3,
  ClipboardList,
  CreditCard,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Truck,
  Package,
  Mail,
  Users,
  X,
} from "lucide-react";
import pizzaPalaceLogo from "../../assets/logo/pizza-palace-logo.jpg";
import { NavLink } from "react-router-dom";

import { useAdminAuth } from "../../context/AdminAuthContext";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Menu",
    path: "/menu",
    icon: MenuIcon,
  },
  {
    label: "Categories",
    path: "/categories",
    icon: FolderOpen,
  },
  {
    label: "Orders",
    path: "/orders",
    icon: ClipboardList,
  },
  {
    label: "Delivery",
    path: "/delivery",
    icon: Truck,
  },
  {
    label: "Payments",
    path: "/payments",
    icon: CreditCard,
  },
  {
    label: "Users",
    path: "/users",
    icon: Users,
  },
  {
  label: "Reports",
  path: "/reports",
  icon: BarChart3,
},
{
  label: "Inventory",
  path: "/inventory",
  icon: Package,
},
{
  label: "Contact Messages",
  path: "/contact-messages",
  icon: Mail,
},
];

function AdminSidebar({
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const { admin, logout } = useAdminAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`admin-sidebar-overlay ${
          isOpen
            ? "admin-sidebar-overlay--visible"
            : ""
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${
          isOpen
            ? "admin-sidebar--open"
            : ""
        }`}
      >
        {/* Brand */}
        <div className="admin-sidebar__brand">
          <div className="admin-sidebar__logo">
            <img
              src={pizzaPalaceLogo}
              alt="Pizza Palace"
            />
          </div>

          <div className="admin-sidebar__brand-text">
            <strong>Pizza Palace</strong>
            <span>Admin Portal</span>
          </div>

          {/* Mobile Close */}
          <button
            type="button"
            className="admin-sidebar__close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          className="admin-sidebar__nav"
          aria-label="Admin navigation"
        >
          <p className="admin-sidebar__section-title">
            Management
          </p>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `admin-sidebar__link ${
                    isActive
                      ? "admin-sidebar__link--active"
                      : ""
                  }`
                }
              >
                <span className="admin-sidebar__link-icon">
                  <Icon size={18} />
                </span>

                <span className="admin-sidebar__link-label">
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="admin-sidebar__bottom">
          {/* Admin User */}
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__avatar">
              {admin?.name
                ?.charAt(0)
                .toUpperCase() || "A"}
            </div>

            <div className="admin-sidebar__user-info">
              <strong>
                {admin?.name || "Administrator"}
              </strong>

              <span>
                {admin?.email ||
                  "admin@pizzapalace.pk"}
              </span>
            </div>
          </div>

          {/* Logout */}
          <button
            type="button"
            className="admin-sidebar__logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />

            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;