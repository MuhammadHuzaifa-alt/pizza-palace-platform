import {
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import {
  useAuth,
} from "../context/AuthContext";

import "../styles/edit-profile.css";

export default function EditProfile() {
  const navigate =
    useNavigate();

  const {
    user,
    updateProfile,
  } = useAuth();

  const [
    name,
    setName,
  ] = useState(
    user?.name || ""
  );

  const [
    phone,
    setPhone,
  ] = useState(
    user?.phone || ""
  );

  const [
    address,
    setAddress,
  ] = useState(
    user?.address || ""
  );

  const [
    area,
    setArea,
  ] = useState(
    user?.area || ""
  );

  const [
    city,
    setCity,
  ] = useState(
    user?.city || ""
  );

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState(false);

  if (!user) {
    navigate("/login", {
      replace: true,
    });

    return null;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess(false);

    const trimmedName =
      name.trim();

    const trimmedPhone =
      phone.trim();

    const trimmedAddress =
      address.trim();

    const trimmedArea =
      area.trim();

    const trimmedCity =
      city.trim();

    if (!trimmedName) {
      setError(
        "Please enter your name."
      );

      return;
    }

    if (trimmedName.length < 2) {
      setError(
        "Name must contain at least 2 characters."
      );

      return;
    }

    if (!trimmedPhone) {
      setError(
        "Please enter your phone number."
      );

      return;
    }

    if (trimmedPhone.length < 7) {
      setError(
        "Please enter a valid phone number."
      );

      return;
    }

    if (!trimmedAddress) {
      setError(
        "Please enter your address."
      );

      return;
    }

    if (!trimmedArea) {
      setError(
        "Please enter your area."
      );

      return;
    }

    if (!trimmedCity) {
      setError(
        "Please enter your city."
      );

      return;
    }

    setIsSubmitting(true);

    try {
      await updateProfile({
        name: trimmedName,
        phone: trimmedPhone,
        address:
          trimmedAddress,
        area: trimmedArea,
        city: trimmedCity,
      });

      setSuccess(true);

      window.setTimeout(() => {
        navigate("/profile");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="edit-profile-page">
      <Navbar />

      <main className="edit-profile-main">
        <div className="edit-profile-container">
          <div className="edit-profile-header">
            <Link
              to="/profile"
              className="edit-profile-back"
            >
              <ArrowLeft
                size={18}
              />

              <span>
                Back to Profile
              </span>
            </Link>

            <span className="edit-profile-eyebrow">
              ACCOUNT SETTINGS
            </span>

            <h1>
              Edit Profile
            </h1>

            <p>
              Keep your personal
              and delivery
              information up to
              date.
            </p>
          </div>

          <div className="edit-profile-layout">
            <aside className="edit-profile-sidebar">
              <div className="edit-profile-avatar">
                <User
                  size={38}
                />
              </div>

              <h2>
                {user.name}
              </h2>

              <p>
                {user.email}
              </p>

              <div className="edit-profile-sidebar-divider" />

              <div className="edit-profile-sidebar-info">
                <div>
                  <MapPin
                    size={17}
                  />

                  <span>
                    {user.city ||
                      "City not set"}
                  </span>
                </div>

                <div>
                  <Phone
                    size={17}
                  />

                  <span>
                    {user.phone ||
                      "Phone not set"}
                  </span>
                </div>
              </div>
            </aside>

            <form
              className="edit-profile-form"
              onSubmit={
                handleSubmit
              }
            >
              <div className="edit-profile-form-heading">
                <h2>
                  Personal Information
                </h2>

                <p>
                  Update your account
                  details below.
                </p>
              </div>

              <div className="edit-profile-fields">
                <div className="edit-profile-field">
                  <label htmlFor="name">
                    Full Name
                  </label>

                  <div className="edit-profile-input-wrapper">
                    <User
                      size={18}
                    />

                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(
                        event
                      ) =>
                        setName(
                          event.target
                            .value
                        )
                      }
                      placeholder="Your full name"
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="edit-profile-field">
                  <label htmlFor="email">
                    Email Address
                  </label>

                  <div className="edit-profile-input-wrapper">
                    <Mail
                      size={18}
                    />

                    <input
                      id="email"
                      type="email"
                      value={
                        user.email
                      }
                      disabled
                      readOnly
                    />
                  </div>

                  <small>
                    Email address cannot
                    be changed here.
                  </small>
                </div>

                <div className="edit-profile-field">
                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <div className="edit-profile-input-wrapper">
                    <Phone
                      size={18}
                    />

                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(
                        event
                      ) =>
                        setPhone(
                          event.target
                            .value
                        )
                      }
                      placeholder="03XX-XXXXXXX"
                      autoComplete="tel"
                    />
                  </div>
                </div>

                <div className="edit-profile-field">
                  <label htmlFor="city">
                    City
                  </label>

                  <div className="edit-profile-input-wrapper">
                    <MapPin
                      size={18}
                    />

                    <input
                      id="city"
                      type="text"
                      value={city}
                      onChange={(
                        event
                      ) =>
                        setCity(
                          event.target
                            .value
                        )
                      }
                      placeholder="Your city"
                      autoComplete="address-level2"
                    />
                  </div>
                </div>

                <div className="edit-profile-field edit-profile-field-full">
                  <label htmlFor="area">
                    Area
                  </label>

                  <div className="edit-profile-input-wrapper">
                    <MapPin
                      size={18}
                    />

                    <input
                      id="area"
                      type="text"
                      value={area}
                      onChange={(
                        event
                      ) =>
                        setArea(
                          event.target
                            .value
                        )
                      }
                      placeholder="Your area"
                    />
                  </div>
                </div>

                <div className="edit-profile-field edit-profile-field-full">
                  <label htmlFor="address">
                    Delivery Address
                  </label>

                  <textarea
                    id="address"
                    value={address}
                    onChange={(
                      event
                    ) =>
                      setAddress(
                        event.target
                          .value
                      )
                    }
                    placeholder="House number, street, building..."
                    rows={4}
                    autoComplete="street-address"
                  />
                </div>
              </div>

              {error && (
                <div
                  className="edit-profile-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  className="edit-profile-success"
                  role="status"
                >
                  <CheckCircle2
                    size={18}
                  />

                  <span>
                    Profile updated
                    successfully.
                    Redirecting...
                  </span>
                </div>
              )}

              <div className="edit-profile-actions">
                <Link
                  to="/profile"
                  className="edit-profile-cancel"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  className="edit-profile-save"
                  disabled={
                    isSubmitting ||
                    success
                  }
                >
                  <Save
                    size={18}
                  />

                  {isSubmitting
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}