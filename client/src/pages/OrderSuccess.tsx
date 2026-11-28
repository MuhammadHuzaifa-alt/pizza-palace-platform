import {
  ArrowRight,
  Check,
  Clock3,
  MapPin,
  Package,
  ShoppingBag,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import "../styles/order-success.css";

interface BackendOrderItem {
  id: number;
  menu_item: number;
  item_name: string;
  item_price: string | number;
  quantity: number;
  subtotal: string | number;
  created_at: string;
}

interface BackendOrder {
  id: number;
  order_number: string;
  customer_email: string;

  status: string;
  status_display: string;

  payment_status: string;
  payment_status_display: string;

  payment_method: string;

  delivery_full_name: string;
  delivery_phone: string;
  delivery_address: string;
  delivery_area: string;
  delivery_city: string;
  delivery_postal_code: string;
  delivery_instructions: string;

  subtotal: string | number;
  delivery_fee: string | number;
  discount: string | number;
  total_amount: string | number;

  notes: string;

  items: BackendOrderItem[];

  created_at: string;
  updated_at: string;
}

interface OrderSuccessLocationState {
  order?: BackendOrder;
}

function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  const state =
    location.state as
      | OrderSuccessLocationState
      | null;

  const order = state?.order;

  if (!order) {
    return (
      <div className="order-success-page">
        <Navbar />

        <main className="order-success-page__missing">
          <div className="order-success-page__missing-icon">
            <ShoppingBag size={30} />
          </div>

          <h1>
            Order information unavailable
          </h1>

          <p>
            Your order may already have
            been placed. Check your
            profile for your order history.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/profile")
            }
            className="order-success-page__button"
          >
            View My Orders
            <ArrowRight size={18} />
          </button>
        </main>

        <Footer />
      </div>
    );
  }

  const formatAmount = (
    value: string | number
  ) =>
    Number(value).toLocaleString(
      "en-PK"
    );

  const formattedDate =
    new Date(
      order.created_at
    ).toLocaleString(
      "en-PK",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );

  const paymentLabel =
    order.payment_method ===
    "cash_on_delivery"
      ? "Cash on Delivery"
      : order.payment_method === "card"
        ? "Card Payment"
        : order.payment_method === "online"
          ? "Online Payment"
          : order.payment_method;

  const statusLabel =
    order.status_display ||
    order.status;

  const handleTrackOrder = () => {
    navigate(
      `/order-tracking/${order.id}`,
      {
        state: {
          orderNumber:
            order.order_number,
        },
      }
    );
  };

  return (
    <div className="order-success-page">
      <Navbar />

      <main className="order-success-page__main">
        <section className="order-success-page__hero">
          <div className="order-success-page__check">
            <Check size={42} />
          </div>

          <p className="order-success-page__eyebrow">
            ORDER CONFIRMED
          </p>

          <h1>
            Thank you for
            <br />
            ordering!
          </h1>

          <p className="order-success-page__message">
            Your order has been received
            and our kitchen is getting
            ready.
          </p>

          <div className="order-success-page__order-number">
            <span>
              ORDER NUMBER
            </span>

            <strong>
              {order.order_number}
            </strong>
          </div>
        </section>

        <section className="order-success-page__content">
          <div className="order-success-page__details">
            <div className="success-card">
              <div className="success-card__heading">
                <Clock3 size={18} />

                <div>
                  <span>
                    STATUS
                  </span>

                  <h2>
                    {statusLabel}
                  </h2>
                </div>
              </div>

              <div className="order-status">
                <div
                  className={`order-status__step ${
                    order.status === "pending" ||
                    order.status === "confirmed" ||
                    order.status === "preparing" ||
                    order.status === "ready" ||
                    order.status === "out_for_delivery" ||
                    order.status === "delivered"
                      ? "order-status__step--active"
                      : ""
                  }`}
                >
                  <span>
                    <Check size={13} />
                  </span>

                  <div>
                    <strong>
                      Order Confirmed
                    </strong>

                    <small>
                      {formattedDate}
                    </small>
                  </div>
                </div>

                <div className="order-status__line" />

                <div
                  className={`order-status__step ${
                    order.status === "preparing" ||
                    order.status === "ready" ||
                    order.status ===
                      "out_for_delivery" ||
                    order.status === "delivered"
                      ? "order-status__step--active"
                      : ""
                  }`}
                >
                  <span>
                    2
                  </span>

                  <div>
                    <strong>
                      Preparing
                    </strong>

                    <small>
                      Our kitchen will
                      prepare your order.
                    </small>
                  </div>
                </div>

                <div className="order-status__line" />

                <div
                  className={`order-status__step ${
                    order.status ===
                      "out_for_delivery" ||
                    order.status === "delivered"
                      ? "order-status__step--active"
                      : ""
                  }`}
                >
                  <span>
                    3
                  </span>

                  <div>
                    <strong>
                      Out for Delivery
                    </strong>

                    <small>
                      Your order is on
                      its way.
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <div className="success-card">
              <div className="success-card__heading">
                <MapPin size={18} />

                <div>
                  <span>
                    DELIVERY
                  </span>

                  <h2>
                    Delivery Details
                  </h2>
                </div>
              </div>

              <div className="delivery-details">
                <strong>
                  {order.delivery_full_name}
                </strong>

                <p>
                  {order.delivery_phone}
                </p>

                <p>
                  {order.delivery_address}
                  <br />
                  {order.delivery_area},{" "}
                  {order.delivery_city}
                  {order.delivery_postal_code
                    ? `, ${order.delivery_postal_code}`
                    : ""}
                </p>

                {order.delivery_instructions && (
                  <p>
                    <strong>
                      Delivery Instructions:
                    </strong>{" "}
                    {order.delivery_instructions}
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside className="order-success-page__summary">
            <div className="success-card">
              <div className="success-card__heading">
                <ShoppingBag size={18} />

                <div>
                  <span>
                    YOUR ORDER
                  </span>

                  <h2>
                    Order Summary
                  </h2>
                </div>
              </div>

              <div className="success-order-items">
                {order.items.map(
                  (item) => (
                    <div
                      key={item.id}
                      className="success-order-item"
                    >
                      <div className="success-order-item__image">
                        <div className="success-order-item__placeholder">
                          <ShoppingBag
                            size={20}
                          />
                        </div>

                        <span>
                          {item.quantity}
                        </span>
                      </div>

                      <div>
                        <strong>
                          {item.item_name}
                        </strong>

                        <small>
                          Rs.{" "}
                          {formatAmount(
                            item.item_price
                          )}{" "}
                          each
                        </small>
                      </div>

                      <b>
                        Rs.{" "}
                        {formatAmount(
                          item.subtotal
                        )}
                      </b>
                    </div>
                  )
                )}
              </div>

              <div className="success-summary-rows">
                <div>
                  <span>
                    Subtotal
                  </span>

                  <strong>
                    Rs.{" "}
                    {formatAmount(
                      order.subtotal
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Delivery
                  </span>

                  <strong>
                    Rs.{" "}
                    {formatAmount(
                      order.delivery_fee
                    )}
                  </strong>
                </div>

                {Number(order.discount) > 0 && (
                  <div>
                    <span>
                      Discount
                    </span>

                    <strong>
                      - Rs.{" "}
                      {formatAmount(
                        order.discount
                      )}
                    </strong>
                  </div>
                )}

                <div className="success-summary-total">
                  <span>
                    Total
                  </span>

                  <strong>
                    Rs.{" "}
                    {formatAmount(
                      order.total_amount
                    )}
                  </strong>
                </div>
              </div>

              <div className="success-payment">
                <span>
                  Payment
                </span>

                <strong>
                  {paymentLabel}
                </strong>
              </div>
            </div>
          </aside>
        </section>

        <section className="order-success-page__actions">
          <button
            type="button"
            className="order-success-page__secondary-button"
            onClick={() =>
              navigate("/menu")
            }
          >
            Order Something Else
          </button>

          <button
            type="button"
            className="order-success-page__secondary-button"
            onClick={handleTrackOrder}
          >
            <Package size={18} />
            Track Order
          </button>

          <button
            type="button"
            className="order-success-page__button"
            onClick={() =>
              navigate("/profile")
            }
          >
            View My Orders
            <ArrowRight size={18} />
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default OrderSuccess;