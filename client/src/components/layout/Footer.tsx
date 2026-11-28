import { Link } from "react-router-dom";

import logo from "../../assets/logo/pizza-palace-logo.jpg";

import "../../styles/footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__container">
          {/* BRAND */}

          <div className="footer__brand">
            <Link
              to="/"
              className="footer__logo-link"
            >
              <img
                src={logo}
                alt="Pizza Palace"
                className="footer__logo"
              />

              <div className="footer__brand-name">
                <strong>Pizza</strong>
                <span>Palace</span>
              </div>
            </Link>

            <p className="footer__description">
              Fresh ingredients, bold flavors, and
              unforgettable moments. Welcome to Pizza
              Palace.
            </p>

            <div className="footer__socials">
              <a
                href="#"
                aria-label="Instagram"
              >
                Instagram
              </a>

              <a
                href="#"
                aria-label="Facebook"
              >
                Facebook
              </a>

              <a
                href="#"
                aria-label="TikTok"
              >
                TikTok
              </a>
            </div>
          </div>

          {/* EXPLORE */}

          <div className="footer__column">
            <h3>Explore</h3>

            <Link to="/">Home</Link>

            <Link to="/menu">Our Menu</Link>

            <a href="/#about">About Us</a>

            <a href="/#contact">Contact</a>
          </div>

          {/* CUSTOMER */}

          <div className="footer__column">
            <h3>Customer</h3>

            <Link to="/profile">
              My Account
            </Link>

            <Link to="/cart">
              Cart
            </Link>

            <Link to="/login">
              Login
            </Link>

            <Link to="/register">
              Create Account
            </Link>
          </div>

          {/* CONTACT */}

          <div
            className="footer__column footer__contact"
            id="contact"
          >
            <h3>Visit Us</h3>

            <p>
              Pizza Palace
              <br />
              Islamabad, Pakistan
            </p>

            <a href="tel:+923001234567">
              +92 300 1234567
            </a>

            <a href="mailto:hello@pizzapalace.com">
              hello@pizzapalace.com
            </a>

            <p className="footer__hours">
              Mon – Sun
              <br />
              11:00 AM – 12:00 AM
            </p>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="footer__container footer__bottom-inner">
          <p>
            © {new Date().getFullYear()} Pizza Palace.
            All rights reserved.
          </p>

          <div className="footer__bottom-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;