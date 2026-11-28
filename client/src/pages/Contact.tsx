import { useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { apiRequest } from "../api/client";

import "../styles/contact.css";

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

function Contact() {
  const whatsappNumber = "929112345678";

  const whatsappMessage = encodeURIComponent(
    "Hello Pizza Palace! I would like to know more about your menu and offers."
  );

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      await apiRequest("/contact/", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });

      setSuccessMessage(
        "Thank you! Your message has been sent successfully. We'll get back to you soon."
      );
    } catch (error) {
      console.error(
        "Contact form submission failed:",
        error
      );

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to send your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      <Navbar />

      <header className="contact-page__hero">
        <div className="contact-page__hero-overlay" />

        <div className="contact-page__hero-content">
          <span className="contact-page__eyebrow">
            PIZZA PALACE
          </span>

          <h1 className="contact-page__hero-title">
            We'd Love To
            <br />
            <span>Hear From You.</span>
          </h1>

          <p className="contact-page__hero-description">
            Have a question, feedback, or simply want to say
            hello? Get in touch with the Pizza Palace team.
          </p>
        </div>
      </header>

      <main className="contact-page__content">
        {/* =====================================================
            CONTACT INFORMATION
        ====================================================== */}

        <section className="contact-page__info-section">
          <div className="contact-page__section-header">
            <span className="contact-page__eyebrow">
              GET IN TOUCH
            </span>

            <h2 className="contact-page__section-title">
              Come Visit Us.
            </h2>

            <p>
              Whether you're joining us for a family dinner,
              meeting friends, or grabbing your favorite pizza,
              we're always happy to welcome you.
            </p>
          </div>

          <div className="contact-page__info-grid">
            {/* Location */}
            <article className="contact-page__info-card">
              <div className="contact-page__info-icon">
                📍
              </div>

              <span>VISIT US</span>

              <h3>Pizza Palace</h3>

              <p>
                Warsak Road
                <br />
                Peshawar, Pakistan
              </p>

              <a
                href="https://maps.google.com"
                target="_blank"
                rel="noreferrer"
              >
                Get Directions →
              </a>
            </article>

            {/* Phone */}
            <article className="contact-page__info-card">
              <div className="contact-page__info-icon">
                📞
              </div>

              <span>CALL US</span>

              <h3>Let's Talk</h3>

              <p>
                Have a question or need help with an order?
                Give us a call.
              </p>

              <a href="tel:+929112345678">
                +92 911 1234567 →
              </a>
            </article>

            {/* WhatsApp */}
            <article className="contact-page__info-card contact-page__info-card--whatsapp">
              <div className="contact-page__info-icon">
                💬
              </div>

              <span>WHATSAPP</span>

              <h3>Chat With Us</h3>

              <p>
                Have a quick question? Send us a message
                directly on WhatsApp.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-page__whatsapp-link"
              >
                Chat on WhatsApp →
              </a>
            </article>

            {/* Opening Hours */}
            <article className="contact-page__info-card">
              <div className="contact-page__info-icon">
                🕐
              </div>

              <span>OPENING HOURS</span>

              <h3>We're Open</h3>

              <p>
                Monday – Sunday
                <br />
                12:00 PM – 12:00 AM
              </p>

              <strong>
                Open Daily
              </strong>
            </article>
          </div>
        </section>

        {/* =====================================================
            CONTACT FORM
        ====================================================== */}

        <section className="contact-page__contact-section">
          <div className="contact-page__contact-details">
            <span className="contact-page__eyebrow">
              SEND US A MESSAGE
            </span>

            <h2 className="contact-page__section-title">
              Let's Start
              <br />
              A Conversation.
            </h2>

            <p>
              Have feedback about your experience? Want to
              ask about our menu or share a suggestion?
              Send us a message and our team will get back
              to you.
            </p>

            <div className="contact-page__quick-links">
              {/* Phone */}
              <a href="tel:+929112345678">
                <span className="contact-page__quick-icon">
                  📞
                </span>

                <div>
                  <strong>Call Us</strong>
                  <small>+92 911 1234567</small>
                </div>
              </a>

              {/* Email */}
              <a href="mailto:info@pizzapalace.pk">
                <span className="contact-page__quick-icon">
                  ✉️
                </span>

                <div>
                  <strong>Email Us</strong>
                  <small>info@pizzapalace.pk</small>
                </div>
              </a>

              {/* WhatsApp */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-page__quick-link--whatsapp"
              >
                <span className="contact-page__quick-icon">
                  💬
                </span>

                <div>
                  <strong>WhatsApp</strong>
                  <small>Chat with us directly</small>
                </div>
              </a>
            </div>

            {/* WhatsApp CTA */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="contact-page__whatsapp-button"
            >
              <span className="contact-page__whatsapp-button-icon">
                💬
              </span>

              <span>
                <strong>Chat With Us on WhatsApp</strong>
                <small>Usually replies quickly</small>
              </span>

              <span className="contact-page__whatsapp-arrow">
                →
              </span>
            </a>
          </div>

          <form
            className="contact-page__form"
            onSubmit={handleSubmit}
          >
            <div className="contact-page__form-row">
              <label>
                <span>Your Name</span>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                />
              </label>

              <label>
                <span>Email Address</span>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                />
              </label>
            </div>

            <label>
              <span>Phone Number</span>

              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleChange}
                disabled={isSubmitting}
              />
            </label>

            <label>
              <span>Subject</span>

              <input
                type="text"
                name="subject"
                placeholder="How can we help?"
                value={formData.subject}
                onChange={handleChange}
                disabled={isSubmitting}
              />
            </label>

            <label>
              <span>Your Message</span>

              <textarea
                name="message"
                rows={6}
                placeholder="Write your message here..."
                value={formData.message}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </label>

            {successMessage && (
              <div
                role="status"
                aria-live="polite"
              >
                {successMessage}
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="contact-page__submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Sending..."
                : "Send Message"}

              <span aria-hidden="true">
                →
              </span>
            </button>
          </form>
        </section>

        {/* =====================================================
            LOCATION
        ====================================================== */}

        <section className="contact-page__location">
          <div className="contact-page__location-content">
            <span className="contact-page__eyebrow">
              FIND US
            </span>

            <h2 className="contact-page__section-title">
              Your Next Meal
              <br />
              Is Waiting.
            </h2>

            <p>
              Come by Pizza Palace and enjoy fresh food,
              great company, and an atmosphere made for
              memorable moments.
            </p>

            <a
              href="https://maps.google.com"
              target="_blank"
              rel="noreferrer"
              className="contact-page__button"
            >
              Open in Google Maps
            </a>
          </div>

          <div className="contact-page__map">
            <div className="contact-page__map-overlay">
              <div className="contact-page__map-pin">
                🍕
              </div>

              <strong>
                Pizza Palace
              </strong>

              <span>
                Warsak Road, Peshawar
              </span>
            </div>
          </div>
        </section>

        {/* =====================================================
            FINAL CTA
        ====================================================== */}

        <section className="contact-page__cta">
          <div className="contact-page__cta-content">
            <span className="contact-page__eyebrow">
              HUNGRY YET?
            </span>

            <h2>
              Great Pizza
              <br />
              Is Just A Click Away.
            </h2>

            <p>
              Explore our menu or message us directly on
              WhatsApp for quick assistance.
            </p>

            <div className="contact-page__cta-actions">
              <Link
                to="/menu"
                className="contact-page__button contact-page__button--light"
              >
                Explore Menu
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="contact-page__button contact-page__button--whatsapp"
              >
                💬 WhatsApp Us
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Contact;