import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import type { MenuItem } from "../../data/menu";

interface FoodCardProps {
  item: MenuItem;
}

function FoodCard({ item }: FoodCardProps) {
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: "/menu",
          message: "Please login to add items to your cart.",
        },
      });

      return;
    }

    addToCart(item);
  };

  return (
    <article className="menu-page__card">
      {/* Image */}
      <div className="menu-page__card-image">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
        />

        <div className="menu-page__card-overlay" />

        {item.isPopular && (
          <span className="menu-page__popular-badge">
            Popular
          </span>
        )}

        <span className="menu-page__category-badge">
          {item.category}
        </span>
      </div>

      {/* Content */}
      <div className="menu-page__card-content">
        <div className="menu-page__card-top">
          <div>
            <span className="menu-page__card-category">
              {item.category}
            </span>

            <h3 className="menu-page__card-title">
              {item.name}
            </h3>
          </div>
        </div>

        <p className="menu-page__card-description">
          {item.description}
        </p>

        <div className="menu-page__card-bottom">
          <span className="menu-page__card-price">
            Rs. {item.price.toLocaleString()}
          </span>

          <button
            type="button"
            className="menu-page__order-button"
            onClick={handleAddToCart}
          >
            <span>
              {isAuthenticated
                ? "Add to Cart"
                : "Login to Order"}
            </span>

            <span className="menu-page__order-button-icon">
              +
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default FoodCard;