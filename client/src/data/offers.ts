export type Offer = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  discount?: string;
  price?: number;
  image: string;
  badge?: string;
};

export const offers: Offer[] = [
  {
    id: "family-feast",
    title: "Family Feast",
    subtitle: "Made for sharing",
    description:
      "Bring everyone together with our generous family meal.",
    price: 1999,
    image:
      "/src/assets/images/family-deal.jpg",
    badge: "POPULAR",
  },

  {
    id: "pizza-party",
    title: "Pizza Party",
    subtitle: "More pizza. More memories.",
    description:
      "The perfect spread for parties, friends and family gatherings.",
    price: 2499,
    image:
      "/src/assets/images/family-deal.jpg",
    badge: "BEST VALUE",
  },

  {
    id: "couple-combo",
    title: "Couple Combo",
    subtitle: "Perfect for two",
    description:
      "A delicious combination created for two.",
    price: 1499,
    image:
      "/src/assets/images/family-deal.jpg",
  },
];