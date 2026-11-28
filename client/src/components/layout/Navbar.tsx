import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import logo from "../../assets/logo/pizza-palace-logo.jpg";

import "../../styles/navbar.css";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { isAuthenticated, user: currentUser, logout } = useAuth();

  const {
    totalItems,
  } = useCart();

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `navbar__link ${isActive ? "navbar__link--active" : ""}`;

  return (
    <header className="navbar">
      <div className="navbar__container">
        {/* Logo */}
        <Link
          to="/"
          className="navbar__brand"
          onClick={closeMenu}
          aria-label="Pizza Palace Home"
        >
          <img
            src={logo}
            alt="Pizza Palace"
            className="navbar__logo"
          />

          <span className="navbar__brand-name">
            Pizza Palace
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className={`navbar__nav ${
            isMenuOpen ? "navbar__nav--open" : ""
          }`}
          aria-label="Main navigation"
        >
          <NavLink
            to="/"
            end
            className={navLinkClass}
            onClick={closeMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/menu"
            className={navLinkClass}
            onClick={closeMenu}
          >
            Menu
          </NavLink>

          <NavLink
            to="/about"
            className={navLinkClass}
            onClick={closeMenu}
          >
            About
          </NavLink>

          <NavLink
            to="/contact"
            className={navLinkClass}
            onClick={closeMenu}
          >
            Contact
          </NavLink>

          {/* Mobile-only account actions */}
          <div className="navbar__mobile-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="navbar__mobile-link"
                  onClick={closeMenu}
                >
                  Profile
                </Link>

                <button
                  type="button"
                  className="navbar__mobile-logout"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="navbar__mobile-link"
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="navbar__mobile-register"
                  onClick={closeMenu}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* Desktop Actions */}
        <div className="navbar__actions">
          {/* Cart */}
          {isAuthenticated && (
            <Link
              to="/cart"
              className="navbar__cart"
              aria-label={`Open cart with ${totalItems} items`}
            >
              <span
                className="navbar__cart-icon"
                aria-hidden="true"
              >
                🛒
              </span>

              {totalItems > 0 && (
                <span className="navbar__cart-count">
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {/* Account */}
          {isAuthenticated ? (
            <div className="navbar__account">
              <Link
                to="/profile"
                className="navbar__profile"
                aria-label="Open profile"
              >
                <span className="navbar__avatar">
                  {currentUser?.name?.charAt(0).toUpperCase() || "U"}
                </span>

                <span className="navbar__profile-name">
                  {currentUser?.name || "Profile"}
                </span>
              </Link>

              <button
                type="button"
                className="navbar__logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar__auth">
              <Link
                to="/login"
                className="navbar__login"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="navbar__signup"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className={`navbar__menu-toggle ${
            isMenuOpen
              ? "navbar__menu-toggle--open"
              : ""
          }`}
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={
            isMenuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

export default Navbar;