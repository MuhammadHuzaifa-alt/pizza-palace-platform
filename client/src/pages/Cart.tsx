import { useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useCart } from "../context/CartContext";

import "../styles/cart.css";

function Cart() {
  const navigate = useNavigate();

  const {
    items,
    increase,
    decrease,
    remove,
    clear,
    subtotal,
  } = useCart();

  const deliveryFee =
    items.length > 0 ? 100 : 0;

  const total = subtotal + deliveryFee;

  return (
    <div className="cart-page">
      <Navbar />

      <main className="cart-page__main">
        <section className="cart-page__hero">
          <div className="cart-page__hero-overlay" />

          <div className="cart-page__hero-content">
            <span className="cart-page__eyebrow">
              PIZZA PALACE
            </span>

            <h1>Your Cart</h1>

            <p>
              Review your delicious selections before
              checkout.
            </p>
          </div>
        </section>

        <section className="cart-page__content">
          {items.length === 0 ? (
            <div className="cart-page__empty">
              <div className="cart-page__empty-icon">
                🛒
              </div>

              <span className="cart-page__eyebrow">
                NOTHING HERE YET
              </span>

              <h2>Your Cart Is Empty</h2>

              <p>
                Looks like you haven't added anything
                delicious yet.
              </p>

              <button
                type="button"
                className="cart-page__primary-button"
                onClick={() => navigate("/menu")}
              >
                Explore Our Menu
              </button>
            </div>
          ) : (
            <div className="cart-page__layout">
              <div className="cart-page__items-section">
                <div className="cart-page__section-heading">
                  <div>
                    <span className="cart-page__eyebrow">
                      YOUR SELECTION
                    </span>

                    <h2>
                      {items.length}{" "}
                      {items.length === 1
                        ? "Item"
                        : "Items"}
                    </h2>
                  </div>

                  <button
                    type="button"
                    className="cart-page__clear-button"
                    onClick={clear}
                  >
                    Clear Cart
                  </button>
                </div>

                <div className="cart-page__items">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      className="cart-page__item"
                    >
                      <div className="cart-page__item-image-wrapper">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-page__item-image"
                        />
                      </div>

                      <div className="cart-page__item-info">
                        <div className="cart-page__item-title-row">
                          <div>
                            <h3>{item.name}</h3>

                            <p>
                              Rs.{" "}
                              {item.price.toLocaleString()}{" "}
                              each
                            </p>
                          </div>

                          <button
                            type="button"
                            className="cart-page__remove"
                            onClick={() =>
                              remove(item.id)
                            }
                            aria-label={`Remove ${item.name}`}
                          >
                            ×
                          </button>
                        </div>

                        <div className="cart-page__item-bottom">
                          <div className="cart-page__quantity">
                            <button
                              type="button"
                              onClick={() =>
                                decrease(item.id)
                              }
                            >
                              −
                            </button>

                            <span>
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                increase(item.id)
                              }
                            >
                              +
                            </button>
                          </div>

                          <strong>
                            Rs.{" "}
                            {(
                              item.price *
                              item.quantity
                            ).toLocaleString()}
                          </strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <button
                  type="button"
                  className="cart-page__continue"
                  onClick={() => navigate("/menu")}
                >
                  ← Continue Shopping
                </button>
              </div>

              <aside className="cart-page__summary">
                <span className="cart-page__eyebrow">
                  ORDER SUMMARY
                </span>

                <h2>Checkout</h2>

                <div className="cart-page__summary-row">
                  <span>Subtotal</span>

                  <strong>
                    Rs. {subtotal.toLocaleString()}
                  </strong>
                </div>

                <div className="cart-page__summary-row">
                  <span>Delivery</span>

                  <strong>
                    Rs. {deliveryFee.toLocaleString()}
                  </strong>
                </div>

                <div className="cart-page__summary-divider" />

                <div className="cart-page__summary-total">
                  <span>Total</span>

                  <strong>
                    Rs. {total.toLocaleString()}
                  </strong>
                </div>

                <p className="cart-page__summary-note">
                  Delivery fee may vary depending on
                  your location.
                </p>

                <button
                  type="button"
                  className="cart-page__checkout-button"
                  onClick={() =>
                    navigate("/checkout")
                  }
                >
                  Proceed to Checkout
                  <span>→</span>
                </button>
              </aside>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Cart;