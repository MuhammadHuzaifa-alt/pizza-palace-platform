import {
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Lock,
  Plus,
  ShoppingBag,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import { menuItems } from "../../data/menu";
import { categories } from "../../data/categories";

import "../styles/ordering.css";

interface OrderingSceneProps {
  onSkip: () => void;
}

function OrderingScene({
  onSkip,
}: OrderingSceneProps) {
  const navigate = useNavigate();

  const {
    isAuthenticated,
  } = useAuth();

  const {
    addToCart,
    totalItems,
  } = useCart();

  const [
    activeCategory,
    setActiveCategory,
  ] = useState("all");

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") {
      return menuItems;
    }

    const category = categories.find(
      (item) => item.id === activeCategory
    );

    if (!category) {
      return menuItems;
    }

    return menuItems.filter(
      (item) => item.category === category.name
    );
  }, [activeCategory]);

  /*
   * ----------------------------------------
   * LOGIN REDIRECT
   * ----------------------------------------
   */

  const requireLogin = (
    destination: string,
    message: string
  ) => {
    navigate("/login", {
      state: {
        from: destination,
        message,
      },
    });
  };

  /*
   * ----------------------------------------
   * EXPLORE FULL MENU
   * ----------------------------------------
   */

  const handleExploreMenu = () => {
    navigate("/menu");
  };

  /*
   * ----------------------------------------
   * ADD TO CART
   * ----------------------------------------
   */

  const handleAdd = (
    item: (typeof menuItems)[number]
  ) => {
    if (!isAuthenticated) {
      requireLogin(
        "/menu",
        "Please login to add items to your order."
      );

      return;
    }

    addToCart(item);
  };

  /*
   * ----------------------------------------
   * CART
   * ----------------------------------------
   */

  const handleCart = () => {
    if (!isAuthenticated) {
      requireLogin(
        "/cart",
        "Please login to view your cart."
      );

      return;
    }

    navigate("/cart");
  };

  /*
   * ----------------------------------------
   * RENDER
   * ----------------------------------------
   */

  return (
    <section className="ordering-scene">
      {/* HEADER */}

      <header className="ordering-scene__header">
        <div className="ordering-scene__brand">
          <span className="ordering-scene__brand-mark">
            P
          </span>

          <div>
            <strong>
              Pizza Palace
            </strong>

            <span>
              Freshly made for you
            </span>
          </div>
        </div>

        <div className="ordering-scene__actions">
          <button
            type="button"
            className="ordering-scene__skip"
            onClick={onSkip}
          >
            Back to experience
          </button>

          <button
            type="button"
            className="ordering-scene__cart"
            onClick={handleCart}
            aria-label={
              isAuthenticated
                ? "Open cart"
                : "Login to open cart"
            }
          >
            <ShoppingBag size={18} />

            <span>
              Cart
            </span>

            {totalItems > 0 && (
              <b>
                {totalItems}
              </b>
            )}
          </button>
        </div>
      </header>

      {/* MAIN */}

      <main className="ordering-scene__main">

        {/* INTRO */}

        <div className="ordering-scene__intro">
          <div>
            <p className="ordering-scene__eyebrow">
              PIZZA PALACE MENU
            </p>

            <h1>
              What would you
              <br />
              like to order?
            </h1>

            <p className="ordering-scene__description">
              Choose something delicious
              from our freshly prepared
              menu.
            </p>
          </div>

          <div className="ordering-scene__intro-actions">
            {!isAuthenticated && (
              <div className="ordering-scene__login-note">
                <Lock size={15} />

                <span>
                  Login is required to
                  place an order.
                </span>
              </div>
            )}

            <button
              type="button"
              className="ordering-scene__explore"
              onClick={handleExploreMenu}
            >
              <span>
                Explore Full Menu
              </span>

              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* CATEGORIES */}

        <div
          className="ordering-scene__categories"
          role="tablist"
          aria-label="Menu categories"
        >
          {categories.map(
            (category) => {
              const isActive =
                activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={
                    isActive
                      ? "ordering-scene__category ordering-scene__category--active"
                      : "ordering-scene__category"
                  }
                  onClick={() =>
                    setActiveCategory(
                      category.id
                    )
                  }
                >
                  <span>
                    {category.icon}
                  </span>

                  <span>
                    {category.name}
                  </span>
                </button>
              );
            }
          )}
        </div>

        {/* MENU */}

        <div className="ordering-scene__grid">
          {filteredItems.map(
            (item) => (
              <article
                key={item.id}
                className="ordering-card"
              >
                <div className="ordering-card__image">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                  />

                  {item.isPopular && (
                    <span className="ordering-card__badge">
                      Popular
                    </span>
                  )}
                </div>

                <div className="ordering-card__body">
                  <div>
                    <h2>
                      {item.name}
                    </h2>

                    <p>
                      {item.description}
                    </p>
                  </div>

                  <div className="ordering-card__footer">
                    <strong>
                      Rs.{" "}
                      {item.price.toLocaleString()}
                    </strong>

                    <button
                      type="button"
                      onClick={() =>
                        handleAdd(item)
                      }
                    >
                      {!isAuthenticated ? (
                        <Lock size={15} />
                      ) : (
                        <Plus size={17} />
                      )}

                      <span>
                        {isAuthenticated
                          ? "Add"
                          : "Login"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )
          )}
        </div>

        {/* EMPTY */}

        {filteredItems.length === 0 && (
          <div className="ordering-scene__empty">
            <ShoppingBag size={28} />

            <p>
              No menu items found.
            </p>
          </div>
        )}

        {/* BOTTOM ACTIONS */}

        <div className="ordering-scene__bottom">

          <button
            type="button"
            className="ordering-scene__bottom-menu"
            onClick={handleExploreMenu}
          >
            <span>
              Explore Full Menu
            </span>

            <span>
              <ArrowRight size={17} />
            </span>
          </button>

          <button
            type="button"
            className="ordering-scene__bottom-cart"
            onClick={handleCart}
          >
            <span>
              {isAuthenticated
                ? totalItems > 0
                  ? `View cart (${totalItems})`
                  : "View your cart"
                : "Login to order"}
            </span>

            <span>
              <ArrowRight size={17} />
            </span>
          </button>

        </div>
      </main>
    </section>
  );
}

export default OrderingScene;