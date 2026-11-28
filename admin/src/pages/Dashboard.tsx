import {
  ArrowRight,
  ClipboardList,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/dashboard.css";

interface DashboardSummary {
  total_orders: number;
  pending_orders: number;
  today_orders: number;
  total_revenue: number | string;
  today_revenue: number | string;
  total_customers: number;
  active_customers: number;
  total_menu_items: number;
  active_menu_items: number;
  available_menu_items: number;
  unread_contact_messages: number;
}

interface DashboardOrders {
  total: number;
  pending: number;
  confirmed: number;
  preparing: number;
  ready: number;
  out_for_delivery: number;
  delivered: number;
  cancelled: number;
  today: number;
}

interface DashboardPayments {
  pending: number;
  paid: number;
  failed: number;
}

interface DashboardMenu {
  total: number;
  active: number;
  available: number;
}

interface DashboardContacts {
  total: number;
  unread: number;
}

interface RecentOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  status: string;
  payment_status: string;
  payment_method: string;
  total_amount: number | string;
  created_at: string;
}

interface DashboardResponse {
  summary: DashboardSummary;
  orders: DashboardOrders;
  payments: DashboardPayments;
  menu: DashboardMenu;
  contacts: DashboardContacts;
  recent_orders: RecentOrder[];
}

function formatCurrency(
  value: number | string
) {
  const numericValue =
    Number(value) || 0;

  return new Intl.NumberFormat(
    "en-PK",
    {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }
  ).format(numericValue);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(
    "en-PK",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(new Date(value));
}

function formatStatus(value: string) {
  return value
    .split("_")
    .map(
      (part) =>
        part.charAt(0).toUpperCase() +
        part.slice(1)
    )
    .join(" ");
}

function getStatusClass(
  status: string
) {
  return status
    .toLowerCase()
    .replaceAll("_", "-");
}

function Dashboard() {
  const {
    isAuthenticated,
    accessToken,
  } = useAdminAuth();

  const [dashboard, setDashboard] =
    useState<DashboardResponse | null>(
      null
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      if (
        !accessToken ||
        !isAuthenticated
      ) {
        if (mounted) {
          setIsLoading(false);
        }

        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response =
          await adminRequest<DashboardResponse>(
            "/dashboard/",
            {
              method: "GET",
              token: accessToken,
            }
          );

        if (mounted) {
          setDashboard(response);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard."
          );
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, [
    accessToken,
    isAuthenticated,
  ]);

  if (isLoading) {
    return (
      <section className="dashboard-page">
        <div className="admin-page-header">
          <div>
            <p className="admin-page-header__eyebrow">
              Overview
            </p>

            <h1>Dashboard</h1>

            <p>
              Loading Pizza Palace
              performance, orders and
              customer activity...
            </p>
          </div>
        </div>

        <div className="dashboard-loading">
          Loading dashboard...
        </div>
      </section>
    );
  }

  if (error || !dashboard) {
    return (
      <section className="dashboard-page">
        <div className="admin-page-header">
          <div>
            <p className="admin-page-header__eyebrow">
              Overview
            </p>

            <h1>Dashboard</h1>

            <p>
              Unable to load the latest
              dashboard information.
            </p>
          </div>

          <Link
            to="/login"
            className="dashboard-header-action"
          >
            Login Again
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="dashboard-error">
          {error ||
            "Dashboard data is unavailable."}
        </div>
      </section>
    );
  }

  const {
    summary,
    orders,
    menu,
    contacts,
    recent_orders,
  } = dashboard;

  const inProgressOrders =
    orders.confirmed +
    orders.preparing +
    orders.ready +
    orders.out_for_delivery;

  const orderStatusData = [
    {
      label: "Pending",
      count: orders.pending,
      className:
        "dashboard-status--pending",
    },
    {
      label: "Preparing",
      count: orders.preparing,
      className:
        "dashboard-status--preparing",
    },
    {
      label: "Out for Delivery",
      count: orders.out_for_delivery,
      className:
        "dashboard-status--delivery",
    },
    {
      label: "Delivered",
      count: orders.delivered,
      className:
        "dashboard-status--delivered",
    },
    {
      label: "Cancelled",
      count: orders.cancelled,
      className:
        "dashboard-status--cancelled",
    },
  ];

  return (
    <section className="dashboard-page">
      <div className="admin-page-header">
        <div>
          <p className="admin-page-header__eyebrow">
            Overview
          </p>

          <h1>Dashboard</h1>

          <p>
            Monitor Pizza Palace
            performance, orders,
            customers and menu activity.
          </p>
        </div>

        <Link
          to="/orders"
          className="dashboard-header-action"
        >
          View Orders
          <ArrowRight size={17} />
        </Link>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__icon">
            <ClipboardList size={21} />
          </div>

          <div className="dashboard-stat-card__content">
            <span>Total Orders</span>

            <strong>
              {summary.total_orders}
            </strong>

            <small>
              {inProgressOrders} currently in progress
            </small>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__icon dashboard-stat-card__icon--red">
            <DollarSign size={21} />
          </div>

          <div className="dashboard-stat-card__content">
            <span>Total Revenue</span>

            <strong>
              {formatCurrency(
                summary.total_revenue
              )}
            </strong>

            <small>
              {formatCurrency(
                summary.today_revenue
              )}{" "}
              today
            </small>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__icon dashboard-stat-card__icon--orange">
            <Package size={21} />
          </div>

          <div className="dashboard-stat-card__content">
            <span>Pending Orders</span>

            <strong>
              {summary.pending_orders}
            </strong>

            <small>
              Need attention
            </small>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__icon dashboard-stat-card__icon--green">
            <Users size={21} />
          </div>

          <div className="dashboard-stat-card__content">
            <span>Active Customers</span>

            <strong>
              {summary.active_customers}
            </strong>

            <small>
              {summary.total_customers} registered
            </small>
          </div>
        </div>
      </div>

      <div className="dashboard-main-grid">
        <div className="dashboard-panel dashboard-panel--orders">
          <div className="dashboard-panel__header">
            <div>
              <p className="dashboard-panel__eyebrow">
                Latest activity
              </p>

              <h2>Recent Orders</h2>
            </div>

            <Link to="/orders">
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="dashboard-orders">
            {recent_orders.length ===
            0 ? (
              <div className="dashboard-empty">
                No orders found.
              </div>
            ) : (
              recent_orders
                .slice(0, 6)
                .map((order) => (
                  <div
                    key={order.id}
                    className="dashboard-order"
                  >
                    <div className="dashboard-order__icon">
                      <ShoppingBag
                        size={18}
                      />
                    </div>

                    <div className="dashboard-order__info">
                      <strong>
                        {
                          order.order_number
                        }
                      </strong>

                      <span>
                        {
                          order.customer_name
                        }
                      </span>
                    </div>

                    <div className="dashboard-order__meta">
                      <strong>
                        {formatCurrency(
                          order.total_amount
                        )}
                      </strong>

                      <span>
                        {formatDate(
                          order.created_at
                        )}
                      </span>
                    </div>

                    <span
                      className={`dashboard-order__status dashboard-order__status--${getStatusClass(
                        order.status
                      )}`}
                    >
                      {formatStatus(
                        order.status
                      )}
                    </span>
                  </div>
                ))
            )}
          </div>
        </div>

        <div className="dashboard-panel dashboard-panel--status">
          <div className="dashboard-panel__header">
            <div>
              <p className="dashboard-panel__eyebrow">
                Order health
              </p>

              <h2>Order Status</h2>
            </div>
          </div>

          <div className="dashboard-status-list">
            {orderStatusData.map(
              (item) => (
                <div
                  key={item.label}
                  className="dashboard-status-row"
                >
                  <div className="dashboard-status-row__label">
                    <span
                      className={`dashboard-status-dot ${item.className}`}
                    />

                    <span>
                      {item.label}
                    </span>
                  </div>

                  <strong>
                    {item.count}
                  </strong>
                </div>
              )
            )}
          </div>

          <div className="dashboard-status-total">
            <span>
              Delivered Orders
            </span>

            <strong>
              {orders.delivered}
            </strong>
          </div>
        </div>
      </div>

      <div className="dashboard-bottom-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel__header">
            <div>
              <p className="dashboard-panel__eyebrow">
                Live data
              </p>

              <h2>
                Restaurant Overview
              </h2>
            </div>
          </div>

          <div className="dashboard-products">
            <div className="dashboard-product">
              <div className="dashboard-product__rank">
                01
              </div>

              <div className="dashboard-product__info">
                <strong>
                  Menu Items
                </strong>

                <span>
                  Active menu
                </span>
              </div>

              <div className="dashboard-product__sales">
                <strong>
                  {menu.active}
                </strong>

                <span>active</span>
              </div>

              <div className="dashboard-product__revenue">
                {menu.available}{" "}
                available
              </div>
            </div>

            <div className="dashboard-product">
              <div className="dashboard-product__rank">
                02
              </div>

              <div className="dashboard-product__info">
                <strong>
                  Today's Orders
                </strong>

                <span>
                  Orders received today
                </span>
              </div>

              <div className="dashboard-product__sales">
                <strong>
                  {summary.today_orders}
                </strong>

                <span>orders</span>
              </div>

              <div className="dashboard-product__revenue">
                {formatCurrency(
                  summary.today_revenue
                )}
              </div>
            </div>

            <div className="dashboard-product">
              <div className="dashboard-product__rank">
                03
              </div>

              <div className="dashboard-product__info">
                <strong>
                  Contact Messages
                </strong>

                <span>
                  Customer enquiries
                </span>
              </div>

              <div className="dashboard-product__sales">
                <strong>
                  {contacts.unread}
                </strong>

                <span>unread</span>
              </div>

              <div className="dashboard-product__revenue">
                {contacts.total} total
              </div>
            </div>

            <div className="dashboard-product">
              <div className="dashboard-product__rank">
                04
              </div>

              <div className="dashboard-product__info">
                <strong>
                  Delivered Orders
                </strong>

                <span>
                  Completed deliveries
                </span>
              </div>

              <div className="dashboard-product__sales">
                <strong>
                  {orders.delivered}
                </strong>

                <span>orders</span>
              </div>

              <div className="dashboard-product__revenue">
                {orders.delivered === 0
                  ? "None yet"
                  : "Completed"}
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-panel dashboard-panel--quick">
          <div className="dashboard-panel__header">
            <div>
              <p className="dashboard-panel__eyebrow">
                Shortcuts
              </p>

              <h2>Quick Actions</h2>
            </div>
          </div>

          <div className="dashboard-quick-actions">
            <Link
              to="/menu"
              className="dashboard-quick-action"
            >
              <span className="dashboard-quick-action__icon">
                <Package size={19} />
              </span>

              <span>
                <strong>
                  Manage Menu
                </strong>

                <small>
                  {summary.total_menu_items}{" "}
                  menu items
                </small>
              </span>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/orders"
              className="dashboard-quick-action"
            >
              <span className="dashboard-quick-action__icon">
                <ClipboardList
                  size={19}
                />
              </span>

              <span>
                <strong>
                  Manage Orders
                </strong>

                <small>
                  {summary.pending_orders}{" "}
                  pending
                </small>
              </span>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/users"
              className="dashboard-quick-action"
            >
              <span className="dashboard-quick-action__icon">
                <Users size={19} />
              </span>

              <span>
                <strong>
                  View Customers
                </strong>

                <small>
                  {summary.active_customers}{" "}
                  active
                </small>
              </span>

              <ArrowRight size={16} />
            </Link>

            <Link
              to="/categories"
              className="dashboard-quick-action"
            >
              <span className="dashboard-quick-action__icon">
                <TrendingUp
                  size={19}
                />
              </span>

              <span>
                <strong>
                  Categories
                </strong>

                <small>
                  Manage categories
                </small>
              </span>

              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;