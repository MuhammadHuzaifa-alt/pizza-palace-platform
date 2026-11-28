export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isPopular?: boolean;
};

export const menuItems = [
  // -------------------------
  // PIZZA
  // -------------------------

  {
    id: "classic-cheese-pizza",
    name: "Classic Cheese Pizza",
    description:
      "Rich tomato sauce, mozzarella cheese and our signature pizza seasoning.",
    price: 1299,
    category: "Pizza",
    image: "/src/assets/images/pizza-cheese.jpg",
    isPopular: true,
  },

  {
    id: "pepperoni-pizza",
    name: "Pepperoni Pizza",
    description:
      "Classic mozzarella pizza topped with premium pepperoni slices.",
    price: 1499,
    category: "Pizza",
    image: "/src/assets/images/pizza-pepperoni.jpg",
    isPopular: true,
  },

  {
    id: "palace-special-pizza",
    name: "Palace Special Pizza",
    description:
      "Our signature pizza loaded with chicken, beef, vegetables and extra cheese.",
    price: 1699,
    category: "Pizza",
    image: "/src/assets/images/hero-pizza.jpg",
    isPopular: true,
  },

  {
    id: "chicken-tikka-pizza",
    name: "Chicken Tikka Pizza",
    description:
      "Tender chicken tikka, onions, peppers and mozzarella on a crispy base.",
    price: 1599,
    category: "Pizza",
    image: "/src/assets/images/pizza-chicken-tikka.jpg",
  },

  {
    id: "spicy-chicken-pizza",
    name: "Spicy Chicken Pizza",
    description:
      "Spicy chicken, jalapeños, onions and melted mozzarella.",
    price: 1599,
    category: "Pizza",
    image: "/src/assets/images/pizza-pepperoni.jpg",
  },

  {
    id: "garden-fresh-pizza",
    name: "Garden Fresh Pizza",
    description:
      "Fresh vegetables, peppers, onions, tomatoes and mozzarella.",
    price: 1399,
    category: "Pizza",
    image: "/src/assets/images/pizza-cheese.jpg",
  },

  // -------------------------
  // BURGERS
  // -------------------------

  {
    id: "classic-beef-burger",
    name: "Classic Beef Burger",
    description:
      "Juicy beef patty, fresh lettuce, tomato, cheese and house sauce.",
    price: 799,
    category: "Burgers",
    image: "/src/assets/images/burger.jpg",
    isPopular: true,
  },

  {
    id: "double-cheese-burger",
    name: "Double Cheese Burger",
    description:
      "Two juicy beef patties layered with melted cheese and signature sauce.",
    price: 999,
    category: "Burgers",
    image: "/src/assets/images/burger.jpg",
    isPopular: true,
  },

  {
    id: "crispy-chicken-burger",
    name: "Crispy Chicken Burger",
    description:
      "Golden crispy chicken fillet with lettuce and creamy house sauce.",
    price: 749,
    category: "Burgers",
    image: "/src/assets/images/burger.jpg",
  },

  {
    id: "spicy-chicken-burger",
    name: "Spicy Chicken Burger",
    description:
      "Crispy spicy chicken, fresh lettuce and our signature spicy sauce.",
    price: 799,
    category: "Burgers",
    image: "/src/assets/images/burger.jpg",
  },

  // -------------------------
  // DEALS
  // -------------------------

  {
    id: "family-feast",
    name: "Family Feast",
    description:
      "A generous family meal designed for sharing.",
    price: 1999,
    category: "Deals",
    image: "/src/assets/images/family-deal.jpg",
    isPopular: true,
  },

  {
    id: "pizza-party-deal",
    name: "Pizza Party Deal",
    description:
      "Two large pizzas with sides and drinks for the whole group.",
    price: 2499,
    category: "Deals",
    image: "/src/assets/images/family-deal.jpg",
    isPopular: true,
  },

  {
    id: "couple-combo",
    name: "Couple Combo",
    description:
      "A perfect combination of pizza, side and drinks for two.",
    price: 1499,
    category: "Deals",
    image: "/src/assets/images/family-deal.jpg",
  },

  {
    id: "lunch-combo",
    name: "Lunch Combo",
    description:
      "A satisfying lunch with your choice of main item and drink.",
    price: 699,
    category: "Deals",
    image: "/src/assets/images/family-deal.jpg",
  },

  // -------------------------
  // SIDES
  // -------------------------

  {
    id: "loaded-fries",
    name: "Loaded Fries",
    description:
      "Crispy fries topped with cheese and our signature sauces.",
    price: 499,
    category: "Sides",
    image: "/src/assets/images/fries.jpg",
    isPopular: true,
  },

  {
    id: "classic-fries",
    name: "Classic Fries",
    description:
      "Golden crispy fries lightly seasoned with our house seasoning.",
    price: 299,
    category: "Sides",
    image: "/src/assets/images/fries.jpg",
  },

  {
    id: "cheese-fries",
    name: "Cheese Fries",
    description:
      "Crispy golden fries covered with melted cheese.",
    price: 399,
    category: "Sides",
    image: "/src/assets/images/fries.jpg",
  },

  {
    id: "palace-special-fries",
    name: "Palace Special Fries",
    description:
      "Crispy fries loaded with cheese, sauces and special toppings.",
    price: 549,
    category: "Sides",
    image: "/src/assets/images/fries.jpg",
    isPopular: true,
  },

  // -------------------------
  // DESSERTS
  // -------------------------

  {
    id: "chocolate-delight",
    name: "Chocolate Delight",
    description:
      "Rich chocolate dessert finished with a smooth creamy topping.",
    price: 399,
    category: "Desserts",
    image: "/src/assets/images/gallery-2.jpg",
  },

  {
    id: "palace-sweet-special",
    name: "Palace Sweet Special",
    description:
      "Our special house dessert created for the perfect ending.",
    price: 449,
    category: "Desserts",
    image: "/src/assets/images/gallery-2.jpg",
  },

  // -------------------------
  // DRINKS
  // -------------------------

  {
    id: "soft-drink",
    name: "Soft Drink",
    description:
      "Chilled soft drink.",
    price: 120,
    category: "Drinks",
    image: "/src/assets/images/gallery-1.jpg",
  },

  {
    id: "large-soft-drink",
    name: "Large Soft Drink",
    description:
      "Large chilled soft drink.",
    price: 180,
    category: "Drinks",
    image: "/src/assets/images/gallery-1.jpg",
  },

  {
    id: "mineral-water",
    name: "Mineral Water",
    description:
      "Chilled bottled mineral water.",
    price: 100,
    category: "Drinks",
    image: "/src/assets/images/gallery-1.jpg",
  },
];

export function getMenuItemById(
  id: string
) {
  return menuItems.find(
    (item) => item.id === id
  );
}

export function getMenuItemsByCategory(
  category: string
) {
  if (
    category.toLowerCase() === "all"
  ) {
    return menuItems;
  }

  return menuItems.filter(
    (item) =>
      item.category.toLowerCase() ===
      category.toLowerCase()
  );
}

export function getPopularItems() {
  return menuItems.filter(
    (item) => item.isPopular
  );
}