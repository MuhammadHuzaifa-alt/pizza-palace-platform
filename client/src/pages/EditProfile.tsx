import {
  useEffect,
  useState,
} from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Save,
  User as UserIcon,
  Mail,
} from "lucide-react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import {
  useAuth,
} from "../context/AuthContext";

import "../styles/edit-profile.css";

function EditProfile() {
  const navigate = useNavigate();

  const {
    user,
    updateProfile,
  } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setName(user.name);
    setPhone(user.phone);
    setAddress(user.address);
    setArea(user.area);
    setCity(user.city);
  }, [user]);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedArea = area.trim();
    const trimmedCity = city.trim();

    if (
      !trimmedName ||
      !trimmedPhone ||
      !trimmedAddress ||
      !trimmedArea ||
      !trimmedCity
    ) {
      setError(
        "Please complete all profile fields."
      );
      return;
    }

    if (trimmedName.length < 2) {
      setError(
        "Please enter a valid name."
      );
      return;
    }

    if (trimmedPhone.length < 7) {
      setError(
        "Please enter a valid phone number."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const result =
        await updateProfile({
          name: trimmedName,
          phone: trimmedPhone,
          address: trimmedAddress,
          area: trimmedArea,
          city: trimmedCity,
        });

      if (!result.success) {
        setError(
          result.message ||
            "Unable to update your profile."
        );
        setIsSubmitting(false);
        return;
      }

      setSuccess(
        "Your profile has been updated successfully."
      );

      window.setTimeout(() => {
        navigate("/profile", {
          replace: true,
        });
      }, 900);
    } catch {
      setError(
        "Something went wrong. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="edit-profile-page">
      <Navbar />

      <main className="edit-profile-main">
        <section className="edit-profile-hero">
          <div className="edit-profile-hero__glow edit-profile-hero__glow--one" />
          <div className="edit-profile-hero__glow edit-profile-hero__glow--two" />

          <div className="edit-profile-container">
            <Link
              to="/profile"
              className="edit-profile-back"
            >
              <ArrowLeft size={17} />
              Back to Profile
            </Link>

            <div className="edit-profile-heading">
              <span>
                ACCOUNT SETTINGS
              </span>

              <h1>Edit Profile</h1>

              <p>
                Keep your personal and delivery
                information up to date.
              </p>
            </div>
          </div>
        </section>

        <section className="edit-profile-content">
          <div className="edit-profile-container">
            <div className="edit-profile-layout">
              <div className="edit-profile-card">
                <div className="edit-profile-card__header">
                  <div>
                    <span>
                      PERSONAL DETAILS
                    </span>

                    <h2>
                      Your Information
                    </h2>
                  </div>

                  <div className="edit-profile-card__icon">
                    <UserIcon size={20} />
                  </div>
                </div>

                <form
                  className="edit-profile-form"
                  onSubmit={handleSubmit}
                >
                  {error && (
                    <div className="edit-profile-alert edit-profile-alert--error">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="edit-profile-alert edit-profile-alert--success">
                      <CheckCircle2
                        size={17}
                      />
                      {success}
                    </div>
                  )}

                  <div className="edit-profile-field">
                    <label htmlFor="name">
                      Full Name
                    </label>

                    <div className="edit-profile-input">
                      <UserIcon size={17} />

                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(event) =>
                          setName(
                            event.target.value
                          )
                        }
                        placeholder="Enter your full name"
                        autoComplete="name"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="edit-profile-field">
                    <label htmlFor="email">
                      Email Address
                    </label>

                    <div className="edit-profile-input edit-profile-input--disabled">
                      <Mail size={17} />

                      <input
                        id="email"
                        type="email"
                        value={user.email}
                        disabled
                        readOnly
                      />
                    </div>

                    <small>
                      Email address cannot be changed
                      from your profile.
                    </small>
                  </div>

                  <div className="edit-profile-form__row">
                    <div className="edit-profile-field">
                      <label htmlFor="phone">
                        Phone Number
                      </label>

                      <div className="edit-profile-input">
                        <Phone size={17} />

                        <input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(event) =>
                            setPhone(
                              event.target.value
                            )
                          }
                          placeholder="03XX XXXXXXX"
                          autoComplete="tel"
                          disabled={
                            isSubmitting
                          }
                        />
                      </div>
                    </div>

                    <div className="edit-profile-field">
                      <label htmlFor="city">
                        City
                      </label>

                      <div className="edit-profile-input">
                        <MapPin size={17} />

                        <input
                          id="city"
                          type="text"
                          value={city}
                          onChange={(event) =>
                            setCity(
                              event.target.value
                            )
                          }
                          placeholder="Your city"
                          autoComplete="address-level2"
                          disabled={
                            isSubmitting
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="edit-profile-field">
                    <label htmlFor="area">
                      Area / Sector
                    </label>

                    <div className="edit-profile-input">
                      <MapPin size={17} />

                      <input
                        id="area"
                        type="text"
                        value={area}
                        onChange={(event) =>
                          setArea(
                            event.target.value
                          )
                        }
                        placeholder="Your area or sector"
                        autoComplete="address-line2"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="edit-profile-field">
                    <label htmlFor="address">
                      Complete Address
                    </label>

                    <div className="edit-profile-input edit-profile-input--textarea">
                      <MapPin size={17} />

                      <textarea
                        id="address"
                        value={address}
                        onChange={(event) =>
                          setAddress(
                            event.target.value
                          )
                        }
                        placeholder="House number, street, building..."
                        rows={4}
                        autoComplete="street-address"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="edit-profile-form__actions">
                    <Link
                      to="/profile"
                      className="edit-profile-cancel"
                    >
                      Cancel
                    </Link>

                    <button
                      type="submit"
                      className="edit-profile-save"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="edit-profile-spinner" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={17} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              <aside className="edit-profile-sidebar">
                <div className="edit-profile-side-card">
                  <div className="edit-profile-side-icon">
                    <MapPin size={21} />
                  </div>

                  <span>
                    DELIVERY ADDRESS
                  </span>

                  <h3>
                    Where should we deliver?
                  </h3>

                  <p>
                    Make sure your address is
                    accurate so our delivery team
                    can find you easily.
                  </p>
                </div>

                <div className="edit-profile-side-card edit-profile-side-card--account">
                  <div className="edit-profile-mini-avatar">
                    {user.name
                      .split(" ")
                      .map(
                        (part) =>
                          part.charAt(0)
                      )
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>

                  <strong>
                    {user.name}
                  </strong>

                  <span>
                    {user.email}
                  </span>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default EditProfile;