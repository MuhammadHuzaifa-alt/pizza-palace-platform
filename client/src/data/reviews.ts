export type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  role?: string;
};

export const reviews: Review[] = [
  {
    id: "review-1",
    name: "Ahmed",
    rating: 5,
    comment:
      "The pizza was fresh, delicious and full of flavor. The atmosphere was even better.",
  },

  {
    id: "review-2",
    name: "Ayesha",
    rating: 5,
    comment:
      "Beautiful place for families. The food was excellent and the service was very friendly.",
  },

  {
    id: "review-3",
    name: "Hamza",
    rating: 5,
    comment:
      "The Palace Special pizza is definitely worth trying. One of my favorite pizzas now.",
  },

  {
    id: "review-4",
    name: "Sara",
    rating: 4,
    comment:
      "Great food, warm atmosphere and very good portions. Definitely coming back.",
  },

  {
    id: "review-5",
    name: "Usman",
    rating: 5,
    comment:
      "Loved the family deal. Everything arrived fresh and tasted amazing.",
  },
];

export const averageRating =
  reviews.reduce(
    (total, review) =>
      total + review.rating,
    0
  ) / reviews.length;