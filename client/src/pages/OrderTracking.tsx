import {
  ArrowLeft,
  Check,
  Clock3,
  Package,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { apiRequest } from "../api/client";

import "../styles/order-tracking.css";

interface TrackingTimelineItem {
  status: string;
  label: string;
  completed: boolean;
  current: boolean;
}

interface OrderTrackingResponse {
  id: number;
  order_number: string;
  status: string;
  status_display: string;
  timeline: TrackingTimelineItem[];
  created_at: string;
  updated_at: string;
}

interface LocationState {
  orderNumber?: string;
}

const statusIcons: Record<string, typeof Package> = {
  pending: Clock3,
  confirmed: Check,
  preparing: Package,
  ready: Package,
  out_for_delivery: Truck,
  delivered: Check,
};

function OrderTracking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { orderId } = useParams<{ orderId: string }>();

  const [order, setOrder] = useState<OrderTrackingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const locationState = location.state as LocationState | null;

  useEffect(() => {
    const loadTracking = async () => {
      if (!orderId) {
        setError("Order ID is missing.");
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("pizza_palace_access_token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await apiRequest<OrderTrackingResponse>(
          `/orders/${orderId}/tracking/`,
          {
            token,
          },
        );

        setOrder(data);
      } catch (err) {
        console.error("Failed to load order tracking:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load order tracking.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadTracking();
  }, [orderId, navigate]);

  const getStatusDescription = (status: string) => {
    switch (status) {
      case "pending":
        return "Your order has been received and is waiting for confirmation.";

      case "confirmed":
        return "Your order has been confirmed by Pizza Palace.";

      case "preparing":
        return "Our kitchen is preparing your order.";

      case "ready":
        return "Your order is ready for delivery.";

      case "out_for_delivery":
        return "Your order is on its way to you.";

      case "delivered":
        return "Your order has been delivered. Enjoy your meal!";

      default:
        return "Your order is being processed.";
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="order-tracking-page">
          <div className="order-tracking-container">
            <div className="tracking-loading">
              <div className="tracking-spinner" />
              <p>Loading your order...</p>
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <Navbar />

        <main className="order-tracking-page">
          <div className="order-tracking-container">
            <div className="tracking-error">
              <Package size={48} />

              <h1>Unable to Load Order</h1>

              <p>{error || "Order information could not be found."}</p>

              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="tracking-button"
              >
                View My Orders
              </button>
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  const formattedDate = new Date(order.created_at).toLocaleString(
    "en-PK",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    },
  );

  return (
    <>
      <Navbar />

      <main className="order-tracking-page">
        <div className="order-tracking-container">
          <button
            type="button"
            className="tracking-back-button"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <section className="tracking-header">
            <div className="tracking-header-icon">
              <Truck size={30} />
            </div>

            <div>
              <p className="tracking-eyebrow">ORDER TRACKING</p>

              <h1>
                {locationState?.orderNumber || order.order_number}
              </h1>

              <p className="tracking-created">
                Placed on {formattedDate}
              </p>
            </div>
          </section>

          <section className="tracking-status-card">
            <div className="tracking-status-heading">
              <div>
                <span className="tracking-label">
                  CURRENT STATUS
                </span>

                <h2>
                  {order.status_display || order.status}
                </h2>
              </div>

              <span className="tracking-status-badge">
                {order.status_display || order.status}
              </span>
            </div>

            <p className="tracking-status-description">
              {getStatusDescription(order.status)}
            </p>
          </section>

          <section className="tracking-timeline-card">
            <div className="tracking-section-heading">
              <h2>Order Progress</h2>

              <span>
                {order.timeline.filter(
                  (item) => item.completed || item.current,
                ).length}{" "}
                / {order.timeline.length}
              </span>
            </div>

            <div className="tracking-timeline">
              {order.timeline.map((item, index) => {
                const Icon =
                  statusIcons[item.status] || Package;

                return (
                  <div
                    key={item.status}
                    className={`tracking-step ${
                      item.current
                        ? "tracking-step-current"
                        : ""
                    } ${
                      item.completed
                        ? "tracking-step-completed"
                        : ""
                    }`}
                  >
                    <div className="tracking-step-marker">
                      <Icon size={19} />
                    </div>

                    <div className="tracking-step-content">
                      <div className="tracking-step-title">
                        <h3>{item.label}</h3>

                        {item.completed && (
                          <span className="tracking-completed">
                            Completed
                          </span>
                        )}

                        {item.current && (
                          <span className="tracking-current">
                            Current
                          </span>
                        )}
                      </div>

                      <p>
                        {item.current
                          ? getStatusDescription(item.status)
                          : item.completed
                            ? "This step has been completed."
                            : "This step will update when your order progresses."}
                      </p>
                    </div>

                    {index < order.timeline.length - 1 && (
                      <div className="tracking-step-line" />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="tracking-info-card">
            <div className="tracking-info-item">
              <span className="tracking-label">
                ORDER NUMBER
              </span>

              <strong>{order.order_number}</strong>
            </div>

            <div className="tracking-info-item">
              <span className="tracking-label">
                LAST UPDATED
              </span>

              <strong>
                {new Date(order.updated_at).toLocaleString(
                  "en-PK",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  },
                )}
              </strong>
            </div>
          </section>

          <div className="tracking-actions">
            <button
              type="button"
              className="tracking-button tracking-button-secondary"
              onClick={() => navigate("/menu")}
            >
              Order Something Else
            </button>

            <button
              type="button"
              className="tracking-button"
              onClick={() => navigate("/profile")}
            >
              View My Orders
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default OrderTracking;