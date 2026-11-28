export type MenuCategory = {
  id: string;
  name: string;
  icon: string;
  description: string;
};

export const categories: MenuCategory[] = [
  {
    id: "all",
    name: "All",
    icon: "🍽️",
    description:
      "Explore everything from Pizza Palace.",
  },
  {
    id: "pizza",
    name: "Pizza",
    icon: "🍕",
    description:
      "Freshly baked pizzas with premium toppings.",
  },
  {
    id: "burgers",
    name: "Burgers",
    icon: "🍔",
    description:
      "Juicy burgers made fresh to order.",
  },
  {
    id: "sides",
    name: "Sides",
    icon: "🍟",
    description:
      "Perfect sides to complete your meal.",
  },
  {
    id: "desserts",
    name: "Desserts",
    icon: "🍰",
    description:
      "Sweet treats for the perfect finish.",
  },
  {
    id: "drinks",
    name: "Drinks",
    icon: "🥤",
    description:
      "Refreshing drinks for every meal.",
  },
  {
    id: "deals",
    name: "Deals",
    icon: "🔥",
    description:
      "Our best meals at special prices.",
  },
];