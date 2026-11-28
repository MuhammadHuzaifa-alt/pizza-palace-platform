import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import galleryImage from "../assets/images/gallery-1.jpg";
import pizzaImage from "../assets/images/pizza-cheese.jpg";
import familyImage from "../assets/images/family-deal.jpg";

import "../styles/about.css";

function About() {
  return (
    <div className="about-page">
      <Navbar />

      {/* =====================================================
          HERO
      ===================================================== */}
      <header className="about-page__hero">
        <div className="about-page__hero-overlay" />

        <div className="about-page__hero-content">
          <span className="about-page__eyebrow">
            WELCOME TO PIZZA PALACE
          </span>

          <h1 className="about-page__hero-title">
            More Than Pizza.
            <br />
            <span>It's an Experience.</span>
          </h1>

          <p className="about-page__hero-description">
            Great food, warm hospitality, and memorable moments
            come together under one roof.
          </p>
        </div>
      </header>

      <main className="about-page__content">

        {/* =====================================================
            STORY
        ===================================================== */}
        <section className="about-page__story">
          <div className="about-page__story-image">
            <img
              src={galleryImage}
              alt="Pizza Palace restaurant"
              loading="lazy"
            />
          </div>

          <div className="about-page__story-content">
            <span className="about-page__eyebrow">
              OUR STORY
            </span>

            <h2 className="about-page__section-title">
              Made With Passion.
              <br />
              Served With Love.
            </h2>

            <p>
              At Pizza Palace, we believe that great food has
              the power to bring people together. What starts
              with fresh ingredients and a carefully prepared
              pizza becomes something much more meaningful
              when shared with family and friends.
            </p>

            <p>
              From the kitchen to your table, we focus on
              quality, freshness, and a welcoming atmosphere
              that makes every visit special.
            </p>

            <Link
              to="/menu"
              className="about-page__button"
            >
              Explore Our Menu
            </Link>
          </div>
        </section>

        {/* =====================================================
            VALUES
        ===================================================== */}
        <section className="about-page__values">
          <div className="about-page__section-header">
            <span className="about-page__eyebrow">
              WHAT WE BELIEVE
            </span>

            <h2 className="about-page__section-title">
              Simple Values.
              <br />
              Great Food.
            </h2>

            <p>
              Everything we do is built around giving our
              guests a delicious experience worth coming back for.
            </p>
          </div>

          <div className="about-page__values-grid">

            <article className="about-page__value-card">
              <div className="about-page__value-icon">
                🍕
              </div>

              <h3>Fresh Food</h3>

              <p>
                We believe great pizza starts with quality
                ingredients and careful preparation.
              </p>
            </article>

            <article className="about-page__value-card">
              <div className="about-page__value-icon">
                ❤️
              </div>

              <h3>Made With Love</h3>

              <p>
                Every dish is prepared with attention to
                detail and passion for great food.
              </p>
            </article>

            <article className="about-page__value-card">
              <div className="about-page__value-icon">
                👨‍👩‍👧‍👦
              </div>

              <h3>For Everyone</h3>

              <p>
                Whether it is family dinner or a night out
                with friends, everyone is welcome at Pizza Palace.
              </p>
            </article>

            <article className="about-page__value-card">
              <div className="about-page__value-icon">
                ⭐
              </div>

              <h3>Quality First</h3>

              <p>
                From ingredients to service, we always aim
                to give our guests the best experience possible.
              </p>
            </article>

          </div>
        </section>

        {/* =====================================================
            FOOD FEATURE
        ===================================================== */}
        <section className="about-page__feature">

          <div className="about-page__feature-content">
            <span className="about-page__eyebrow">
              OUR KITCHEN
            </span>

            <h2 className="about-page__section-title">
              Fresh Ingredients.
              <br />
              Big Flavor.
            </h2>

            <p>
              Every great pizza begins with the right
              ingredients. We carefully prepare our food
              to bring together rich flavors, satisfying
              textures, and the taste our guests love.
            </p>

            <p>
              From cheesy pizzas and juicy burgers to crispy
              sides and refreshing drinks, there is something
              for everyone at Pizza Palace.
            </p>

            <Link
              to="/menu"
              className="about-page__button"
            >
              Discover Our Menu
            </Link>
          </div>

          <div className="about-page__feature-images">
            <div className="about-page__feature-image about-page__feature-image--large">
              <img
                src={pizzaImage}
                alt="Fresh Pizza"
                loading="lazy"
              />
            </div>

            <div className="about-page__feature-image about-page__feature-image--small">
              <img
                src={familyImage}
                alt="Pizza Palace family meal"
                loading="lazy"
              />
            </div>
          </div>

        </section>

        {/* =====================================================
            CTA
        ===================================================== */}
        <section className="about-page__cta">
          <div className="about-page__cta-content">
            <span className="about-page__eyebrow">
              COME VISIT US
            </span>

            <h2>
              Your Table Is
              <br />
              Waiting.
            </h2>

            <p>
              Discover your next favorite pizza and make
              your next meal a memorable one.
            </p>

            <div className="about-page__cta-actions">
              <Link
                to="/menu"
                className="about-page__button about-page__button--light"
              >
                Explore Menu
              </Link>

              <Link
                to="/contact"
                className="about-page__button about-page__button--outline"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}

export default About;