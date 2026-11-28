import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useAuth } from "../context/AuthContext";

import "../styles/login.css";

interface LoginLocationState {
  from?: string;
  message?: string;
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const state =
    location.state as LoginLocationState | null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setError("");

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setError(
        "Please enter your email and password."
      );

      return;
    }

    setIsSubmitting(true);

    try {
      const result = await login({
        email: cleanEmail,
        password,
      });

      if (!result.success) {
        setError(
          result.message ||
            "Invalid email or password."
        );

        return;
      }

      const destination =
        state?.from || "/";

      navigate(destination, {
        replace: true,
      });
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Invalid email or password."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />

      <main className="auth-page__main">
        <section className="auth-card">
          <div className="auth-card__header">
            <span className="auth-card__eyebrow">
              WELCOME BACK
            </span>

            <h1 className="auth-card__title">
              Login to Pizza Palace
            </h1>

            <p className="auth-card__description">
              Sign in to continue ordering your favorite
              pizzas, deals, and more.
            </p>
          </div>

          {state?.message && (
            <div className="auth-form__notice">
              {state.message}
            </div>
          )}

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
              <label htmlFor="login-email">
                Email Address
              </label>

              <input
                id="login-email"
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
              <div className="auth-form__label-row">
                <label htmlFor="login-password">
                  Password
                </label>

                <button
                  type="button"
                  className="auth-form__forgot"
                >
                  Forgot password?
                </button>
              </div>

              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
              />
            </div>

            <button
              type="submit"
              className="auth-form__submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Logging in..."
                : "Login"}
            </button>
          </form>

          <div className="auth-card__divider">
            <span>OR</span>
          </div>

          <p className="auth-card__footer-text">
            Don't have an account?{" "}
            <Link to="/register">
              Create one
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Login;