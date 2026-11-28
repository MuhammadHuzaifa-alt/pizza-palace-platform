import { useNavigate } from "react-router-dom";

import { useCart } from "../../context/CartContext";

import "../../styles/cart.css";

function CartDrawer() {
  const navigate = useNavigate();

  const {
    items,
    isCartOpen,
    close,
    increase,
    decrease,
    remove,
    subtotal,
    totalItems,
  } = useCart();

  if (!isCartOpen) {
    return null;
  }

  const handleCheckout = () => {
    close();
    navigate("/checkout");
  };

  const handleViewCart = () => {
    close();
    navigate("/cart");
  };

  return (
    <div
      className="cart-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <button
        type="button"
        className="cart-drawer__backdrop"
        onClick={close}
        aria-label="Close cart"
      />

      <aside className="cart-drawer__panel">
        <header className="cart-drawer__header">
          <div>
            <span className="cart-drawer__eyebrow">
              YOUR ORDER
            </span>

            <h2>
              Cart
              {totalItems > 0 && (
                <span className="cart-drawer__count">
                  {totalItems}
                </span>
              )}
            </h2>
          </div>

          <button
            type="button"
            className="cart-drawer__close"
            onClick={close}
            aria-label="Close cart"
          >
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <div className="cart-drawer__empty-icon">
              🛒
            </div>

            <h3>Your cart is empty</h3>

            <p>
              Add something delicious from our menu
              and it will appear here.
            </p>

            <button
              type="button"
              className="cart-drawer__primary-button"
              onClick={() => {
                close();
                navigate("/menu");
              }}
            >
              Explore Menu
            </button>
          </div>
        ) : (
          <>
            <div className="cart-drawer__items">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="cart-drawer__item"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-drawer__item-image"
                  />

                  <div className="cart-drawer__item-content">
                    <div className="cart-drawer__item-heading">
                      <h3>{item.name}</h3>

                      <button
                        type="button"
                        className="cart-drawer__remove"
                        onClick={() =>
                          remove(item.id)
                        }
                        aria-label={`Remove ${item.name}`}
                      >
                        ×
                      </button>
                    </div>

                    <span className="cart-drawer__item-price">
                      Rs.{" "}
                      {item.price.toLocaleString()}
                    </span>

                    <div className="cart-drawer__item-bottom">
                      <div className="cart-drawer__quantity">
                        <button
                          type="button"
                          onClick={() =>
                            decrease(item.id)
                          }
                          aria-label={`Decrease ${item.name}`}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            increase(item.id)
                          }
                          aria-label={`Increase ${item.name}`}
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

            <div className="cart-drawer__footer">
              <div className="cart-drawer__subtotal">
                <span>Subtotal</span>

                <strong>
                  Rs. {subtotal.toLocaleString()}
                </strong>
              </div>

              <p className="cart-drawer__note">
                Delivery charges are calculated at
                checkout.
              </p>

              <button
                type="button"
                className="cart-drawer__primary-button"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>

              <button
                type="button"
                className="cart-drawer__secondary-button"
                onClick={handleViewCart}
              >
                View Full Cart
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;