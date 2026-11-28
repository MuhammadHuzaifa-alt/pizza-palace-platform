import {
  useEffect,
  useState,
} from "react";

import type { FormEvent } from "react";

import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { Eye, EyeOff, Lock, Mail } from "lucide-react";

import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/login.css";

function Login() {
  const {
    isAuthenticated,
    login,
  } = useAdminAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const from =
    (
      location.state as
        | { from?: string }
        | null
    )?.from || "/dashboard";

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [
    isAuthenticated,
    navigate,
  ]);

  if (isAuthenticated) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    const success = login(
      email,
      password
    );

    if (!success) {
      setError(
        "Invalid admin email or password."
      );
      setIsSubmitting(false);
      return;
    }

    navigate(from, {
      replace: true,
    });
  };

  return (
    <main className="admin-login">
      <div className="admin-login__background" />

      <section className="admin-login__card">
        <div className="admin-login__brand">
          <div className="admin-login__logo">
            <img
              src="/src/assets/logo/pizza-palace-logo.jpg"
              alt="Pizza Palace"
            />
          </div>

          <div>
            <p className="admin-login__brand-name">
              PIZZA PALACE
            </p>

            <p className="admin-login__brand-label">
              ADMIN PORTAL
            </p>
          </div>
        </div>

        <div className="admin-login__heading">
          <p>WELCOME BACK</p>

          <h1>
            Admin
            <br />
            <span>Dashboard</span>
          </h1>

          <span>
            Sign in to manage your restaurant.
          </span>
        </div>

        <form
          className="admin-login__form"
          onSubmit={handleSubmit}
        >
          <label>
            <span>Email address</span>

            <div className="admin-login__input">
              <Mail size={17} />

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="admin@pizzapalace.pk"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label>
            <span>Password</span>

            <div className="admin-login__input">
              <Lock size={17} />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-login__password-toggle"
                onClick={() =>
                  setShowPassword(
                    (value) => !value
                  )
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </label>

          {error && (
            <div className="admin-login__error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login__submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Signing in..."
              : "Sign in to Admin"}
          </button>
        </form>

        <div className="admin-login__demo">
          <span>Demo credentials</span>

          <strong>
            admin@pizzapalace.pk
          </strong>

          <small>
            Password: admin123
          </small>
        </div>
      </section>
    </main>
  );
}

export default Login;