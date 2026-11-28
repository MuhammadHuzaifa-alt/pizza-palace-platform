import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useAuth } from "../context/AuthContext";

import "../styles/register.css";

interface RegisterLocationState {
  from?: string;
}

function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  const { register } = useAuth();

  const state =
    location.state as RegisterLocationState | null;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent,
  ) => {
    event.preventDefault();

    setError("");

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword ||
      !address.trim() ||
      !area.trim() ||
      !city.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters long.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        address: address.trim(),
        area: area.trim(),
        city: city.trim(),
      });

      if (!result.success) {
        setError(
          result.message ||
            "Unable to create your account.",
        );
        return;
      }

      const destination = state?.from || "/";

      navigate(destination, {
        replace: true,
      });
    } catch (registerError) {
      setError(
        registerError instanceof Error
          ? registerError.message
          : "Unable to create your account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />

      <main className="auth-page__main">
        <section className="auth-card register-card">
          <div className="auth-card__header">
            <span className="auth-card__eyebrow">
              JOIN PIZZA PALACE
            </span>

            <h1 className="auth-card__title">
              Create Your Account
            </h1>

            <p className="auth-card__description">
              Create an account to order your favorite
              pizzas, manage your addresses, and track
              your orders.
            </p>
          </div>

          {error && (
            <div className="auth-form__error">
              {error}
            </div>
          )}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >
            <div className="auth-form__field">
              <label htmlFor="register-name">
                Full Name
              </label>

              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-email">
                Email Address
              </label>

              <input
                id="register-email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-phone">
                Phone Number
              </label>

              <input
                id="register-phone"
                type="tel"
                placeholder="03XXXXXXXXX"
                autoComplete="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value)
                }
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-password">
                Password
              </label>

              <input
                id="register-password"
                type="password"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-confirm-password">
                Confirm Password
              </label>

              <input
                id="register-confirm-password"
                type="password"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value,
                  )
                }
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-address">
                Address
              </label>

              <textarea
                id="register-address"
                placeholder="House number, street, etc."
                autoComplete="street-address"
                value={address}
                onChange={(event) =>
                  setAddress(event.target.value)
                }
                rows={3}
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-area">
                Area
              </label>

              <input
                id="register-area"
                type="text"
                placeholder="Enter your area"
                value={area}
                onChange={(event) =>
                  setArea(event.target.value)
                }
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="register-city">
                City
              </label>

              <input
                id="register-city"
                type="text"
                placeholder="Enter your city"
                autoComplete="address-level2"
                value={city}
                onChange={(event) =>
                  setCity(event.target.value)
                }
              />
            </div>

            <button
              type="submit"
              className="auth-form__submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Creating Account..."
                : "Create Account"}
            </button>
          </form>

          <div className="auth-card__divider">
            <span>OR</span>
          </div>

          <p className="auth-card__footer-text">
            Already have an account?{" "}
            <Link to="/login">
              Login
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Register;