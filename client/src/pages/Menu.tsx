import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import pizzaCheese from "../assets/images/pizza-cheese.jpg";

import burger from "../assets/images/burger.jpg";
import familyDeal from "../assets/images/family-deal.jpg";
import fries from "../assets/images/fries.jpg";
import gallery1 from "../assets/images/gallery-1.jpg";
import gallery2 from "../assets/images/gallery-2.jpg";

import CategoryFilter from "../components/menu/CategoryFilter";
import MenuGrid from "../components/menu/MenuGrid";

import { apiRequest } from "../api/client";

import type { MenuCategory } from "../data/categories";
import type { MenuItem } from "../data/menu";

import "../styles/menu.css";

type BackendCategory = {
  id: number;
  name: string;
  description: string;
  image?: string | null;
  is_active?: boolean;
};

type BackendMenuItem = {
  id: number;
  category:
    | number
    | string
    | {
        id: number;
        name: string;
      };
  name: string;
  description: string;
  price: string | number;
  image?: string | null;
  is_available?: boolean;
  is_active?: boolean;
};

const categoryIcons: Record<string, string> = {
  all: "🍽️",
  pizza: "🍕",
  burgers: "🍔",
  sides: "🍟",
  desserts: "🍰",
  drinks: "🥤",
  deals: "🔥",
};

const fallbackImages: Record<string, string> = {
  pizza: pizzaCheese,
  burgers: burger,
  sides: fries,
  desserts: gallery2,
  drinks: gallery1,
  deals: familyDeal,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getCategoryName(
  category: BackendMenuItem["category"],
  backendCategories: BackendCategory[],
) {
  if (
    typeof category === "object" &&
    category !== null
  ) {
    return category.name;
  }

  if (typeof category === "number") {
    const matchedCategory =
      backendCategories.find(
        (item) => item.id === category,
      );

    return matchedCategory?.name || "";
  }

  return category;
}

function getFallbackImage(categoryName: string) {
  const categorySlug = slugify(categoryName);

  return (
    fallbackImages[categorySlug] ||
    pizzaCheese
  );
}

function Menu() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const selectedCategory =
    searchParams.get("category") || "all";

  const [categories, setCategories] = useState<
    MenuCategory[]
  >([]);

  const [menuItems, setMenuItems] = useState<
    MenuItem[]
  >([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadMenu = async () => {
      setIsLoading(true);
      setError("");

      try {
        const [
          backendCategories,
          backendMenuItems,
        ] = await Promise.all([
          apiRequest<BackendCategory[]>(
            "/menu/categories/",
          ),
          apiRequest<BackendMenuItem[]>(
            "/menu/",
          ),
        ]);

        if (!isMounted) {
          return;
        }

        const activeBackendCategories =
          backendCategories.filter(
            (category) =>
              category.is_active !== false,
          );

        const mappedCategories: MenuCategory[] = [
          {
            id: "all",
            name: "All",
            icon: categoryIcons.all,
            description:
              "Explore everything from Pizza Palace.",
          },
          ...activeBackendCategories.map(
            (category) => ({
              id: slugify(category.name),
              name: category.name,
              icon:
                categoryIcons[
                  slugify(category.name)
                ] || "🍽️",
              description:
                category.description ||
                `Explore our ${category.name.toLowerCase()} selection.`,
            }),
          ),
        ];

        const mappedMenuItems: MenuItem[] =
          backendMenuItems
            .filter(
              (item) =>
                item.is_active !== false &&
                item.is_available !== false,
            )
            .map((item) => {
              const categoryName =
                getCategoryName(
                  item.category,
                  activeBackendCategories,
                );
              return {
                id: String(item.id),
                name: item.name,
                description: item.description,
                price: Number(item.price),
                category: categoryName,
                image:
                  item.image ||
                  getFallbackImage(
                    categoryName,
                  ),
              };
            });

        setCategories(mappedCategories);
        setMenuItems(mappedMenuItems);
      } catch (menuError) {
        if (!isMounted) {
          return;
        }

        setError(
          menuError instanceof Error
            ? menuError.message
            : "Unable to load the menu.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") {
      return menuItems;
    }

    return menuItems.filter(
      (item) =>
        slugify(item.category) ===
        selectedCategory,
    );
  }, [menuItems, selectedCategory]);

  const selectedCategoryData =
    categories.find(
      (category) =>
        category.id === selectedCategory,
    ) ||
    categories.find(
      (category) => category.id === "all",
    ) || {
      id: "all",
      name: "All",
      icon: "🍽️",
      description:
        "Explore everything from Pizza Palace.",
    };

  const handleCategoryChange = (
    category: string,
  ) => {
    if (category === "all") {
      setSearchParams({});
      return;
    }

    setSearchParams({
      category,
    });
  };

  return (
    <div className="menu-page">
      <Navbar />

      {/* Hero */}
      <header className="menu-page__hero">
        <div className="menu-page__hero-overlay" />

        <div className="menu-page__hero-content">
          <span className="menu-page__eyebrow">
            PIZZA PALACE
          </span>

          <h1 className="menu-page__hero-title">
            Our <span>Menu</span>
          </h1>

          <p className="menu-page__hero-description">
            Freshly prepared pizzas, burgers, sides,
            desserts, drinks, and delicious deals.
            Choose your favorite and enjoy Pizza Palace.
          </p>
        </div>
      </header>

      <main className="menu-page__content">
        {/* Category Filter */}
        <section
          className="menu-page__filter-wrapper"
          aria-label="Menu categories"
        >
          {!isLoading && categories.length > 0 && (
            <CategoryFilter
              categories={categories}
              activeCategory={selectedCategory}
              onCategoryChange={
                handleCategoryChange
              }
            />
          )}
        </section>

        {/* Menu Header */}
        <section className="menu-page__header">
          <div className="menu-page__header-text">
            <span className="menu-page__eyebrow">
              {selectedCategory === "all"
                ? "ALL FAVORITES"
                : selectedCategoryData.name.toUpperCase()}
            </span>

            <h2 className="menu-page__title">
              {selectedCategory === "all"
                ? "Everything Delicious"
                : selectedCategoryData.name}
            </h2>

            <p className="menu-page__subtitle">
              {selectedCategoryData.description}
            </p>
          </div>

          {!isLoading && !error && (
            <span className="menu-page__result-count">
              {filteredItems.length}{" "}
              {filteredItems.length === 1
                ? "item"
                : "items"}
            </span>
          )}
        </section>

        {/* Loading */}
        {isLoading && (
          <div className="menu-page__empty">
            <div className="menu-page__empty-icon">
              🍕
            </div>

            <h3>Loading menu...</h3>

            <p>
              Fresh Pizza Palace favorites are
              being loaded.
            </p>
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="menu-page__empty">
            <div className="menu-page__empty-icon">
              ⚠️
            </div>

            <h3>Unable to load menu</h3>

            <p>{error}</p>

            <button
              type="button"
              className="menu-page__empty-button"
              onClick={() =>
                window.location.reload()
              }
            >
              Try Again
            </button>
          </div>
        )}

        {/* Menu Items */}
        {!isLoading &&
          !error &&
          (filteredItems.length > 0 ? (
            <MenuGrid items={filteredItems} />
          ) : (
            <div className="menu-page__empty">
              <div className="menu-page__empty-icon">
                🍕
              </div>

              <h3>No items found</h3>

              <p>
                We couldn't find anything in this
                category right now. Try another
                category.
              </p>

              <button
                type="button"
                className="menu-page__empty-button"
                onClick={() =>
                  setSearchParams({})
                }
              >
                View All Items
              </button>
            </div>
          ))}

        {/* Guest CTA */}
        <section className="menu-page__guest-cta">
          <div className="menu-page__guest-cta-content">
            <span className="menu-page__eyebrow">
              READY WHEN YOU ARE
            </span>

            <h3>Ready to order?</h3>

            <p>
              Create an account to add your favorite
              items to the cart and complete your order.
            </p>
          </div>

          <Link
            to="/login"
            className="menu-page__guest-cta-button"
          >
            Login to Order
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Menu;
