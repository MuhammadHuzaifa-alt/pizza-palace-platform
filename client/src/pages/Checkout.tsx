import {
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import {
  useAuth,
} from "../context/AuthContext";
import {
  useCart,
} from "../context/CartContext";
import {
  apiRequest,
} from "../api/client";

import "../styles/checkout.css";

const ACCESS_TOKEN_KEY =
  "pizza_palace_access_token";

interface CheckoutOrderItem {
  id: number;
  menu_item: number;
  menu_item_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

interface CheckoutOrderResponse {
  id: number;
  order_number: string;
  status: string;
  subtotal: string;
  delivery_fee: string;
  discount: string;
  total: string;
  payment_method: string;
  payment_status: string;
  items: CheckoutOrderItem[];
}

interface PaymentResponse {
  id: number;
  order: number;
  method: string;
  status: string;
  amount: string;
  transaction_id: string | null;
}

function getAccessToken(): string | null {
  return localStorage.getItem(
    ACCESS_TOKEN_KEY
  );
}

function PaymentMethod({
  selectedMethod,
  onChange,
}: {
  selectedMethod: string;
  onChange: (method: string) => void;
}) {
  return (
    <label>
      <input
        type="radio"
        name="paymentMethod"
        value="cash_on_delivery"
        checked={
          selectedMethod ===
          "cash_on_delivery"
        }
        onChange={() =>
          onChange("cash_on_delivery")
        }
      />
      Cash on Delivery
    </label>
  );
}

export default function Checkout() {
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
  } = useAuth();

  const {
    items,
    subtotal,
    totalItems,
    clear,
  } = useCart();

  const [
    name,
    setName,
  ] = useState(
    user?.name || ""
  );

  const [
    phone,
    setPhone,
  ] = useState(
    user?.phone || ""
  );

  const [
    address,
    setAddress,
  ] = useState(
    user?.address || ""
  );

  const [
    area,
    setArea,
  ] = useState(
    user?.area || ""
  );

  const [
    city,
    setCity,
  ] = useState(
    user?.city || ""
  );

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState(
    "cash_on_delivery"
  );

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  if (!isAuthenticated) {
    navigate("/login", {
      replace: true,
    });

    return null;
  }

  const deliveryFee = 100;

  const total =
    subtotal + deliveryFee;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (items.length === 0) {
      setError(
        "Your cart is empty."
      );

      return;
    }

    if (!name.trim()) {
      setError(
        "Please enter your name."
      );

      return;
    }

    if (!phone.trim()) {
      setError(
        "Please enter your phone number."
      );

      return;
    }

    if (!address.trim()) {
      setError(
        "Please enter your delivery address."
      );

      return;
    }

    if (!area.trim()) {
      setError(
        "Please enter your area."
      );

      return;
    }

    if (!city.trim()) {
      setError(
        "Please enter your city."
      );

      return;
    }

    if (
      paymentMethod !==
      "cash_on_delivery"
    ) {
      setError(
        "Only Cash on Delivery is currently available."
      );

      return;
    }

    if (!user?.addressId) {
      setError(
        "Please select or save a delivery address before placing your order."
      );

      return;
    }

    const token =
      getAccessToken();

    if (!token) {
      setError(
        "Your session has expired. Please log in again."
      );

      navigate("/login");

      return;
    }

    setIsSubmitting(true);

    try {
      const order =
        await apiRequest<CheckoutOrderResponse>(
          "/orders/checkout/",
          {
            method: "POST",
            token,
            body: JSON.stringify({
              address_id:
                user.addressId,
              payment_method:
                "cash_on_delivery",
            }),
          }
        );

      const payment =
        await apiRequest<PaymentResponse>(
          "/payments/cash-on-delivery/",
          {
            method: "POST",
            token,
            body: JSON.stringify({
              order_id: order.id,
            }),
          }
        );

      clear();

      navigate(
        "/order-success",
        {
          replace: true,
          state: {
            order,
            payment,
          },
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <Navbar />

        <main className="checkout-empty">
          <div className="checkout-empty-card">
            <h1>
              Your cart is empty
            </h1>

            <p>
              Add some delicious
              items from our menu
              before checking out.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/menu")
              }
              className="checkout-primary-button"
            >
              Browse Menu
            </button>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Navbar />

      <main className="checkout-main">
        <div className="checkout-hero">
          <span className="checkout-eyebrow">
            PIZZA PALACE
          </span>

          <h1>
            Complete Your Order
          </h1>

          <p>
            Freshly prepared.
            Carefully packed.
            Delivered to your door.
          </p>
        </div>

        <div className="checkout-container">
          <form
            className="checkout-form"
            onSubmit={handleSubmit}
          >
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-number">
                  01
                </span>

                <div>
                  <h2>
                    Delivery Details
                  </h2>

                  <p>
                    Where should we
                    deliver your order?
                  </p>
                </div>
              </div>

              <div className="checkout-fields">
                <div className="checkout-field">
                  <label htmlFor="name">
                    Full Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(event) =>
                      setName(
                        event.target.value
                      )
                    }
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) =>
                      setPhone(
                        event.target.value
                      )
                    }
                    placeholder="03XX-XXXXXXX"
                    autoComplete="tel"
                  />
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="address">
                    Address
                  </label>

                  <textarea
                    id="address"
                    value={address}
                    onChange={(event) =>
                      setAddress(
                        event.target.value
                      )
                    }
                    placeholder="House number, street, building..."
                    rows={3}
                    autoComplete="street-address"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="area">
                    Area
                  </label>

                  <input
                    id="area"
                    type="text"
                    value={area}
                    onChange={(event) =>
                      setArea(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Hayatabad"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="city">
                    City
                  </label>

                  <input
                    id="city"
                    type="text"
                    value={city}
                    onChange={(event) =>
                      setCity(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Peshawar"
                    autoComplete="address-level2"
                  />
                </div>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-number">
                  02
                </span>

                <div>
                  <h2>
                    Payment Method
                  </h2>

                  <p>
                    Choose how you want
                    to pay.
                  </p>
                </div>
              </div>

              <PaymentMethod
                selectedMethod={
                  paymentMethod
                }
                onChange={
                  setPaymentMethod
                }
              />
            </section>

            {error && (
              <div
                className="checkout-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="checkout-submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Placing Order..."
                : "Place Order"}
            </button>
          </form>

          <aside className="checkout-summary">
            <div className="checkout-summary-header">
              <span>
                YOUR ORDER
              </span>

              <strong>
                {totalItems}{" "}
                {totalItems === 1
                  ? "item"
                  : "items"}
              </strong>
            </div>

            <div className="checkout-summary-items">
              {items.map(
                (item) => (
                  <div
                    key={
                      item.cartItemId
                    }
                    className="checkout-summary-item"
                  >
                    <div>
                      <h3>
                        {item.name}
                      </h3>

                      <span>
                        Qty{" "}
                        {item.quantity}
                      </span>
                    </div>

                    <strong>
                      Rs.{" "}
                      {(
                        Number(
                          item.price
                        ) *
                        item.quantity
                      ).toLocaleString()}
                    </strong>
                  </div>
                )
              )}
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>
                Subtotal
              </span>

              <strong>
                Rs.{" "}
                {subtotal.toLocaleString()}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <span>
                Delivery Fee
              </span>

              <strong>
                Rs.{" "}
                {deliveryFee.toLocaleString()}
              </strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-total">
              <span>
                Total
              </span>

              <strong>
                Rs.{" "}
                {total.toLocaleString()}
              </strong>
            </div>

            <div className="checkout-summary-note">
              <span>
                Cash on Delivery
              </span>

              <p>
                Pay when your order
                arrives at your
                doorstep.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}