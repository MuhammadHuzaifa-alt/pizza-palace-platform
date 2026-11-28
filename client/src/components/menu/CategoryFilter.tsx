import type { MenuCategory } from "../../data/categories";

interface CategoryFilterProps {
  categories: MenuCategory[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  return (
    <div className="menu-page__filter" role="tablist">
      {categories.map((category) => {
        const isActive = activeCategory === category.id;

        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Show ${category.name}`}
            className={`menu-page__filter-button ${
              isActive
                ? "menu-page__filter-button--active"
                : ""
            }`}
            onClick={() => onCategoryChange(category.id)}
          >
            <span
              className="menu-page__filter-icon"
              aria-hidden="true"
            >
              {category.icon}
            </span>

            <span className="menu-page__filter-name">
              {category.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;