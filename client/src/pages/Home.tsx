import { Link } from "react-router-dom";

import ExperienceShell from "../experience/components/ExperienceShell";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { categories } from "../data/categories";
import { menuItems } from "../data/menu";
import { offers } from "../data/offers";
import { reviews } from "../data/reviews";

import galleryImage from "../assets/images/gallery-1.jpg";

import "../styles/home.css";

function Home() {
  const popularItems = menuItems
    .filter((item) => item.isPopular)
    .slice(0, 6);

  return (
    <div className="home-page">
      {/* =========================================
          CINEMATIC EXPERIENCE
      ========================================== */}

      <ExperienceShell />

      {/* =========================================
          MAIN WEBSITE
      ========================================== */}

      <div className="home-page__website">
        <Navbar />

        <main className="home-page__content">
          {/* =========================================
              HERO
          ========================================== */}

          <section className="home-page__hero">
            <div className="home-page__hero-overlay" />

            <div className="home-page__content-inner">
              <span className="home-page__eyebrow">
                WELCOME TO PIZZA PALACE
              </span>

              <h1 className="home-page__title">
                Great Pizza.
                <br />
                <span>Great Moments.</span>
              </h1>

              <p className="home-page__description">
                Freshly prepared food, premium ingredients,
                warm hospitality, and an experience worth
                coming back for.
              </p>

              <div className="home-page__actions">
                <Link
                  to="/menu"
                  className="home-page__button home-page__button--primary"
                >
                  Explore Menu
                </Link>

                <Link
                  to="/menu"
                  className="home-page__button home-page__button--secondary"
                >
                  Order Now
                </Link>
              </div>
            </div>

            <div className="home-page__scroll-indicator">
              <span>Scroll to explore</span>
              <span className="home-page__scroll-line" />
            </div>
          </section>

          {/* =========================================
              OFFERS
          ========================================== */}

          <section className="home-page__section home-page__offers">
            <div className="home-page__section-header">
              <span className="home-page__eyebrow">
                TODAY'S SPECIAL
              </span>

              <h2 className="home-page__section-title">
                Delicious Deals
              </h2>

              <p className="home-page__section-description">
                Great food tastes even better when you get
                more of it for less.
              </p>
            </div>

            <div className="home-page__offers-grid">
              {offers.slice(0, 3).map((offer) => (
                <article
                  key={offer.id}
                  className="home-page__offer-card"
                >
                  <div className="home-page__offer-image">
                    <img
                      src={offer.image}
                      alt={offer.title}
                      loading="lazy"
                    />

                    <span className="home-page__offer-badge">
                      SPECIAL
                    </span>
                  </div>

                  <div className="home-page__offer-content">
                    <h3>{offer.title}</h3>

                    <p>{offer.description}</p>

                    <Link to="/menu">
                      View Deal
                      <span aria-hidden="true"> →</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* =========================================
              CATEGORIES
          ========================================== */}

          <section className="home-page__section home-page__categories">
            <div className="home-page__section-header">
              <span className="home-page__eyebrow">
                WHAT ARE YOU CRAVING?
              </span>

              <h2 className="home-page__section-title">
                Explore Our Menu
              </h2>

              <p className="home-page__section-description">
                From cheesy pizzas to crispy sides and
                refreshing drinks, find exactly what you're
                craving.
              </p>
            </div>

            <div className="home-page__categories-grid">
              {categories
                .filter((category) => category.id !== "all")
                .map((category) => (
                  <Link
                    key={category.id}
                    to={`/menu?category=${category.id}`}
                    className="home-page__category-card"
                  >
                    <span className="home-page__category-icon">
                      {category.icon}
                    </span>

                    <span className="home-page__category-name">
                      {category.name}
                    </span>

                    <span
                      className="home-page__category-arrow"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </Link>
                ))}
            </div>
          </section>

          {/* =========================================
              POPULAR MENU
          ========================================== */}

          <section className="home-page__section home-page__popular">
            <div className="home-page__section-header home-page__section-header--row">
              <div>
                <span className="home-page__eyebrow">
                  CUSTOMER FAVORITES
                </span>

                <h2 className="home-page__section-title">
                  Most Popular
                </h2>

                <p className="home-page__section-description">
                  Our guests' favorite dishes, made fresh
                  and served hot.
                </p>
              </div>

              <Link
                to="/menu"
                className="home-page__view-all"
              >
                View Full Menu
                <span aria-hidden="true"> →</span>
              </Link>
            </div>

            <div className="home-page__popular-grid">
              {popularItems.map((item) => (
                <article
                  key={item.id}
                  className="home-page__food-card"
                >
                  <div className="home-page__food-image">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                    />

                    {item.isPopular && (
                      <span className="home-page__popular-badge">
                        POPULAR
                      </span>
                    )}
                  </div>

                  <div className="home-page__food-content">
                    <span className="home-page__food-category">
                      {item.category}
                    </span>

                    <h3>{item.name}</h3>

                    <p>{item.description}</p>

                    <div className="home-page__food-bottom">
                      <strong>
                        Rs. {item.price.toLocaleString()}
                      </strong>

                      <Link to="/menu">
                        Order
                        <span aria-hidden="true"> →</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* =========================================
              ABOUT
          ========================================== */}

          <section className="home-page__about">
            <div className="home-page__about-image">
              <img
                src={galleryImage}
                alt="Pizza Palace restaurant"
                loading="lazy"
              />
            </div>

            <div className="home-page__about-content">
              <span className="home-page__eyebrow">
                OUR STORY
              </span>

              <h2 className="home-page__section-title">
                Made With Passion.
                <br />
                Served With Love.
              </h2>

              <p>
                At Pizza Palace, we believe great food
                brings people together. Every pizza is
                prepared with carefully selected
                ingredients and baked fresh for you.
              </p>

              <p>
                Whether you're enjoying dinner with
                family, meeting friends, or simply
                treating yourself, we're here to make
                every visit memorable.
              </p>

              <Link
                to="/menu"
                className="home-page__button home-page__button--primary"
              >
                Discover Our Menu
              </Link>
            </div>
          </section>

          {/* =========================================
              REVIEWS
          ========================================== */}

          <section className="home-page__section home-page__reviews">
            <div className="home-page__section-header">
              <span className="home-page__eyebrow">
                WHAT OUR GUESTS SAY
              </span>

              <h2 className="home-page__section-title">
                Loved By Pizza Lovers
              </h2>

              <p className="home-page__section-description">
                Don't just take our word for it. Here's what
                our guests have to say.
              </p>
            </div>

            <div className="home-page__reviews-grid">
              {reviews.slice(0, 3).map((review) => (
                <article
                  key={review.id}
                  className="home-page__review-card"
                >
                  <div
                    className="home-page__stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(review.rating)}
                  </div>

                  <p className="home-page__review-text">
                    "{review.comment}"
                  </p>

                  <div className="home-page__review-author">
                    <div className="home-page__review-avatar">
                      {review.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{review.name}</strong>

                      <span>Verified Guest</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* =========================================
              CTA
          ========================================== */}

          <section className="home-page__cta">
            <div className="home-page__cta-content">
              <span className="home-page__eyebrow">
                READY TO EAT?
              </span>

              <h2>
                Your Next Favorite Pizza
                <br />
                Is Waiting.
              </h2>

              <p>
                Explore our menu and discover something
                delicious today.
              </p>

              <Link
                to="/menu"
                className="home-page__button home-page__button--primary"
              >
                Order Now
              </Link>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default Home;