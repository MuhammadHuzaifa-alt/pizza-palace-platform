import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import type { PaymentMethod } from "../context/AuthContext";

import { apiRequest } from "../api/client";

import "../styles/checkout.css";

const ACCESS_TOKEN_KEY = "pizza_palace_access_token";

type CheckoutOrderItem = {
  id: number;
  menu_item: number;
  item_name: string;
  item_price: string | number;
  quantity: number;
  subtotal: string | number;
  created_at: string;
};

type CheckoutOrderResponse = {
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

  items: CheckoutOrderItem[];

  created_at: string;
  updated_at: string;
};

type PaymentResponse = {
  id: number;
  order: number;
  order_number: string;
  payment_method: string;
  payment_method_display: string;
  status: string;
  status_display: string;
  amount: string | number;
};

function getAccessToken(): string | null {
  try {
    return localStorage.getItem(
      ACCESS_TOKEN_KEY,
    );
  } catch {
    return null;
  }
}

function Checkout() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    items,
    subtotal,
    clear,
  } = useCart();

  const deliveryFee =
    items.length > 0 ? 100 : 0;

  const total =
    subtotal + deliveryFee;

  const [name, setName] = useState(
    user?.name || "",
  );

  const [phone, setPhone] = useState(
    user?.phone || "",
  );

  const [address, setAddress] = useState(
    user?.address || "",
  );

  const [area, setArea] = useState(
    user?.area || "",
  );

  const [city, setCity] = useState(
    user?.city || "",
  );

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [error, setError] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setName(user.name || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");
    setArea(user.area || "");
    setCity(user.city || "");
  }, [user]);

  const isFormValid = useMemo(() => {
    return Boolean(
      name.trim() &&
        phone.trim() &&
        address.trim() &&
        area.trim() &&
        city.trim() &&
        items.length > 0,
    );
  }, [
    name,
    phone,
    address,
    area,
    city,
    items.length,
  ]);

  const handleSubmit = async (
    event: React.FormEvent,
  ) => {
    event.preventDefault();

    setError("");

    if (items.length === 0) {
      setError(
        "Your cart is empty. Please add items before checkout.",
      );

      return;
    }

    if (
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !area.trim() ||
      !city.trim()
    ) {
      setError(
        "Please complete all delivery details.",
      );

      return;
    }

    if (paymentMethod === "card") {
      setError(
        "Card payment is not available yet. Please select Cash on Delivery.",
      );

      return;
    }

    if (!user?.addressId) {
      setError(
        "No delivery address is available. Please update your profile address first.",
      );

      navigate("/profile");

      return;
    }

    const token = getAccessToken();

    if (!token) {
      setError(
        "Your session has expired. Please login again.",
      );

      navigate("/login");

      return;
    }

    setIsSubmitting(true);

    try {
      /*
       * STEP 1
       * Create the order using the customer's
       * saved backend address.
       */
      const order =
        await apiRequest<CheckoutOrderResponse>(
          "/orders/checkout/",
          {
            method: "POST",
            token,
            body: JSON.stringify({
              address_id: user.addressId,
              payment_method:
                "cash_on_delivery",
            }),
          },
        );

      /*
       * STEP 2
       * Create the Cash on Delivery payment
       * for the newly created order.
       */
      const payment =
        await apiRequest<PaymentResponse>(
          "/payments/cash-on-delivery/",
          {
            method: "POST",
            token,
            body: JSON.stringify({
              order_id: order.id,
            }),
          },
        );

      /*
       * STEP 3
       * The backend checkout has already
       * cleared the cart.
       */
      clear();

      /*
       * STEP 4
       * Pass the REAL backend order response
       * directly to the success page.
       *
       * We do not remap the backend fields here.
       * This prevents mismatches such as:
       *
       * orderNumber vs order_number
       * deliveryFee vs delivery_fee
       * total vs total_amount
       * createdAt vs created_at
       */
      navigate("/order-success", {
        replace: true,
        state: {
          order,
          payment,
        },
      });
    } catch (submitError) {
      console.error(
        "Checkout failed:",
        submitError,
      );

      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while placing your order. Please try again.",
      );

      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <Navbar />

        <main className="checkout-page__main">
          <section className="checkout-page__empty">
            <div className="checkout-page__empty-icon">
              🛒
            </div>

            <span className="checkout-page__eyebrow">
              YOUR CART
            </span>

            <h1>
              Your Cart Is Empty
            </h1>

            <p>
              Add some delicious food before
              continuing to checkout.
            </p>

            <button
              type="button"
              className="checkout-page__primary-button"
              onClick={() =>
                navigate("/menu")
              }
            >
              Explore Menu
            </button>
          </section>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Navbar />

      <main className="checkout-page__main">
        <section className="checkout-page__hero">
          <div className="checkout-page__hero-content">
            <span className="checkout-page__eyebrow">
              PIZZA PALACE
            </span>

            <h1>Checkout</h1>

            <p>
              Almost there. Complete your
              delivery details and place your
              order.
            </p>
          </div>
        </section>

        <section className="checkout-page__content">
          <form
            className="checkout-page__layout"
            onSubmit={handleSubmit}
          >
            <div className="checkout-page__form-section">
              <div className="checkout-page__section-heading">
                <span className="checkout-page__eyebrow">
                  STEP 01
                </span>

                <h2>
                  Delivery Details
                </h2>

                <p>
                  Where should we deliver
                  your order?
                </p>
              </div>

              {error && (
                <div className="checkout-page__error">
                  {error}
                </div>
              )}

              <div className="checkout-page__fields">
                <div className="checkout-page__field checkout-page__field--full">
                  <label htmlFor="checkout-name">
                    Full Name
                  </label>

                  <input
                    id="checkout-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) =>
                      setName(
                        event.target.value,
                      )
                    }
                    autoComplete="name"
                  />
                </div>

                <div className="checkout-page__field">
                  <label htmlFor="checkout-phone">
                    Phone Number
                  </label>

                  <input
                    id="checkout-phone"
                    type="tel"
                    placeholder="03XX XXXXXXX"
                    value={phone}
                    onChange={(event) =>
                      setPhone(
                        event.target.value,
                      )
                    }
                    autoComplete="tel"
                  />
                </div>

                <div className="checkout-page__field">
                  <label htmlFor="checkout-city">
                    City
                  </label>

                  <input
                    id="checkout-city"
                    type="text"
                    placeholder="Enter your city"
                    value={city}
                    onChange={(event) =>
                      setCity(
                        event.target.value,
                      )
                    }
                    autoComplete="address-level2"
                  />
                </div>

                <div className="checkout-page__field">
                  <label htmlFor="checkout-area">
                    Area
                  </label>

                  <input
                    id="checkout-area"
                    type="text"
                    placeholder="Enter your area"
                    value={area}
                    onChange={(event) =>
                      setArea(
                        event.target.value,
                      )
                    }
                  />
                </div>

                <div className="checkout-page__field">
                  <label htmlFor="checkout-address">
                    Complete Address
                  </label>

                  <textarea
                    id="checkout-address"
                    placeholder="House number, street, building..."
                    value={address}
                    onChange={(event) =>
                      setAddress(
                        event.target.value,
                      )
                    }
                    rows={4}
                    autoComplete="street-address"
                  />
                </div>
              </div>

              <div className="checkout-page__payment-section">
                <div className="checkout-page__section-heading">
                  <span className="checkout-page__eyebrow">
                    STEP 02
                  </span>

                  <h2>
                    Payment Method
                  </h2>

                  <p>
                    Choose how you'd like
                    to pay.
                  </p>
                </div>

                <div className="checkout-page__payment-options">
                  <button
                    type="button"
                    className={`checkout-page__payment-option ${
                      paymentMethod ===
                      "cod"
                        ? "checkout-page__payment-option--active"
                        : ""
                    }`}
                    onClick={() =>
                      setPaymentMethod(
                        "cod",
                      )
                    }
                  >
                    <span className="checkout-page__payment-icon">
                      💵
                    </span>

                    <span>
                      <strong>
                        Cash on Delivery
                      </strong>

                      <small>
                        Pay when your
                        order arrives.
                      </small>
                    </span>

                    <span className="checkout-page__radio">
                      {paymentMethod ===
                      "cod"
                        ? "✓"
                        : ""}
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`checkout-page__payment-option ${
                      paymentMethod ===
                      "card"
                        ? "checkout-page__payment-option--active"
                        : ""
                    }`}
                    onClick={() =>
                      setPaymentMethod(
                        "card",
                      )
                    }
                  >
                    <span className="checkout-page__payment-icon">
                      💳
                    </span>

                    <span>
                      <strong>
                        Card Payment
                      </strong>

                      <small>
                        Pay securely by
                        card.
                      </small>
                    </span>

                    <span className="checkout-page__radio">
                      {paymentMethod ===
                      "card"
                        ? "✓"
                        : ""}
                    </span>
                  </button>
                </div>

                {paymentMethod ===
                  "card" && (
                  <div className="checkout-page__card-notice">
                    Card payment integration
                    will be connected when
                    the payment gateway is
                    added. Please select Cash
                    on Delivery for now.
                  </div>
                )}
              </div>
            </div>

            <aside className="checkout-page__summary">
              <span className="checkout-page__eyebrow">
                YOUR ORDER
              </span>

              <h2>
                Order Summary
              </h2>

              <div className="checkout-page__items">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="checkout-page__item"
                  >
                    <div className="checkout-page__item-image-wrapper">
                      <img
                        src={item.image}
                        alt={item.name}
                      />

                      <span>
                        {item.quantity}
                      </span>
                    </div>

                    <div className="checkout-page__item-info">
                      <h3>
                        {item.name}
                      </h3>

                      <p>
                        Rs.{" "}
                        {item.price.toLocaleString()}
                      </p>
                    </div>

                    <strong>
                      Rs.{" "}
                      {(
                        item.price *
                        item.quantity
                      ).toLocaleString()}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="checkout-page__summary-line">
                <span>
                  Subtotal
                </span>

                <strong>
                  Rs.{" "}
                  {subtotal.toLocaleString()}
                </strong>
              </div>

              <div className="checkout-page__summary-line">
                <span>
                  Delivery
                </span>

                <strong>
                  Rs.{" "}
                  {deliveryFee.toLocaleString()}
                </strong>
              </div>

              <div className="checkout-page__summary-divider" />

              <div className="checkout-page__total">
                <span>Total</span>

                <strong>
                  Rs.{" "}
                  {total.toLocaleString()}
                </strong>
              </div>

              <button
                type="submit"
                className="checkout-page__submit"
                disabled={
                  isSubmitting ||
                  !isFormValid
                }
              >
                {isSubmitting
                  ? "Placing Order..."
                  : "Place Order"}
              </button>

              <p className="checkout-page__secure-note">
                🔒 Your order details are
                securely stored for this
                demo.
              </p>
            </aside>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Checkout;