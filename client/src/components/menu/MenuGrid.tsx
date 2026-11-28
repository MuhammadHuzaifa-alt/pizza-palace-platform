import type { MenuItem } from "../../data/menu";

import FoodCard from "./FoodCard";

interface MenuGridProps {
  items: MenuItem[];
}

function MenuGrid({ items }: MenuGridProps) {
  if (items.length === 0) {
    return (
      <div className="menu-page__empty">
        <div className="menu-page__empty-icon">
          🍕
        </div>

        <h3>No items found</h3>

        <p>
          We couldn't find anything in this category
          right now.
        </p>
      </div>
    );
  }

  return (
    <div className="menu-page__grid">
      {items.map((item) => (
        <FoodCard
          key={item.id}
          item={item}
        />
      ))}
    </div>
  );
}

export default MenuGrid;