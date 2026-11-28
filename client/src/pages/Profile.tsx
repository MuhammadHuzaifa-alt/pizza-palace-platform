import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Edit3,
  LogOut,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User as UserIcon,
  Mail,
  Clock3,
  CreditCard,
  Truck,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useAuth, type Order } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import "../styles/profile.css";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatPrice(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function getStatusClass(status: string) {
  switch (status) {
    case "Delivered":
      return "profile-order__status profile-order__status--delivered";

    case "Preparing":
      return "profile-order__status profile-order__status--preparing";

    case "Out for Delivery":
      return "profile-order__status profile-order__status--delivery";

    case "Cancelled":
      return "profile-order__status profile-order__status--cancelled";

    default:
      return "profile-order__status profile-order__status--pending";
  }
}

function getBackendOrderId(orderId: string) {
  const normalizedId = orderId.replace(
    /^order_/,
    "",
  );

  const numericId = Number(normalizedId);

  return Number.isInteger(numericId) && numericId > 0
    ? numericId
    : null;
}

function Profile() {
  const navigate = useNavigate();

  const { user, logout, getUserOrders } = useAuth();
  const { addToCart, clear } = useCart();

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      setOrdersLoading(true);

      const customerOrders =
        await getUserOrders();

      if (isMounted) {
        setOrders(customerOrders);
        setOrdersLoading(false);
      }
    };

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, [getUserOrders]);

  const totalSpent = useMemo(() => {
    return orders.reduce(
      (total, order) => total + order.total,
      0,
    );
  }, [orders]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleOrderAgain = (
    orderItems: Order["items"],
  ) => {
    clear();

    orderItems.forEach((item) => {
      for (let i = 0; i < item.quantity; i += 1) {
        addToCart({
          id: item.id,
          name: item.name,
          description: "",
          price: item.price,
          category: "",
          image: item.image,
        });
      }
    });

    navigate("/cart");
  };

  const handleTrackOrder = (order: Order) => {
    const backendOrderId = getBackendOrderId(
      order.id,
    );

    if (!backendOrderId) {
      console.error(
        "Unable to determine backend order ID:",
        order.id,
      );

      return;
    }

    navigate(
      `/order-tracking/${backendOrderId}`,
      {
        state: {
          orderNumber: order.id
            .replace(/^order_/, "")
            .toUpperCase(),
        },
      },
    );
  };

  if (!user) {
    return null;
  }

  const initials = user.name
    .trim()
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="profile-page">
      <Navbar />

      <main className="profile-page__main">
        <section className="profile-hero">
          <div className="profile-hero__glow profile-hero__glow--one" />
          <div className="profile-hero__glow profile-hero__glow--two" />

          <div className="profile-container">
            <div className="profile-hero__content">
              <div className="profile-avatar">
                {initials || <UserIcon size={34} />}
              </div>

              <div className="profile-hero__info">
                <span className="profile-eyebrow">
                  MY ACCOUNT
                </span>

                <h1>
                  Welcome back,{" "}
                  <span>{user.name.split(" ")[0]}</span>
                </h1>

                <p>
                  Manage your profile, track your
                  orders, and discover your next
                  favorite meal.
                </p>
              </div>

              <Link
                to="/profile/edit"
                className="profile-hero__edit"
              >
                <Edit3 size={17} />
                Edit Profile
              </Link>
            </div>
          </div>
        </section>

        <section className="profile-content">
          <div className="profile-container">
            <div className="profile-layout">
              <div className="profile-main-column">
                <section className="profile-card profile-details">
                  <div className="profile-card__header">
                    <div>
                      <span className="profile-card__eyebrow">
                        ACCOUNT
                      </span>

                      <h2>Personal Information</h2>
                    </div>

                    <Link
                      to="/profile/edit"
                      className="profile-card__edit"
                    >
                      <Edit3 size={16} />
                      Edit
                    </Link>
                  </div>

                  <div className="profile-details__grid">
                    <div className="profile-detail">
                      <div className="profile-detail__icon">
                        <UserIcon size={18} />
                      </div>

                      <div>
                        <span>Full Name</span>
                        <strong>{user.name}</strong>
                      </div>
                    </div>

                    <div className="profile-detail">
                      <div className="profile-detail__icon">
                        <Mail size={18} />
                      </div>

                      <div>
                        <span>Email Address</span>
                        <strong>{user.email}</strong>
                      </div>
                    </div>

                    <div className="profile-detail">
                      <div className="profile-detail__icon">
                        <Phone size={18} />
                      </div>

                      <div>
                        <span>Phone Number</span>
                        <strong>{user.phone}</strong>
                      </div>
                    </div>

                    <div className="profile-detail">
                      <div className="profile-detail__icon">
                        <MapPin size={18} />
                      </div>

                      <div>
                        <span>Delivery Address</span>

                        <strong>
                          {user.address}
                          {user.area
                            ? `, ${user.area}`
                            : ""}
                          {user.city
                            ? `, ${user.city}`
                            : ""}
                        </strong>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="profile-card profile-orders">
                  <div className="profile-card__header">
                    <div>
                      <span className="profile-card__eyebrow">
                        ORDER HISTORY
                      </span>

                      <h2>My Orders</h2>
                    </div>

                    <span className="profile-orders__count">
                      {ordersLoading
                        ? "Loading..."
                        : `${orders.length} ${
                            orders.length === 1
                              ? "Order"
                              : "Orders"
                          }`}
                    </span>
                  </div>

                  {ordersLoading ? (
                    <div className="profile-orders__empty">
                      <div className="profile-orders__empty-icon">
                        <Package size={30} />
                      </div>

                      <h3>Loading your orders...</h3>

                      <p>
                        We are getting your latest
                        orders from Pizza Palace.
                      </p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="profile-orders__empty">
                      <div className="profile-orders__empty-icon">
                        <ShoppingBag size={30} />
                      </div>

                      <h3>No orders yet</h3>

                      <p>
                        Your delicious journey starts
                        with your first order.
                      </p>

                      <Link
                        to="/menu"
                        className="profile-primary-button"
                      >
                        Explore Menu
                        <ArrowRight size={17} />
                      </Link>
                    </div>
                  ) : (
                    <div className="profile-orders__list">
                      {orders.map((order) => (
                        <article
                          key={order.id}
                          className="profile-order"
                        >
                          <div className="profile-order__top">
                            <div className="profile-order__number">
                              <div className="profile-order__icon">
                                <Package size={19} />
                              </div>

                              <div>
                                <span>Order</span>

                                <strong>
                                  #
                                  {order.id
                                    .replace(
                                      "order_",
                                      "",
                                    )
                                    .slice(-8)
                                    .toUpperCase()}
                                </strong>
                              </div>
                            </div>

                            <span
                              className={getStatusClass(
                                order.status,
                              )}
                            >
                              {order.status}
                            </span>
                          </div>

                          <div className="profile-order__meta">
                            <span>
                              <CalendarDays size={15} />
                              {formatDate(
                                order.createdAt,
                              )}
                            </span>

                            <span>
                              <CreditCard size={15} />
                              {order.paymentMethod ===
                              "cod"
                                ? "Cash on Delivery"
                                : "Card"}
                            </span>

                            <span>
                              <Truck size={15} />
                              Delivery
                            </span>
                          </div>

                          <div className="profile-order__items">
                            {order.items.map((item) => (
                              <div
                                className="profile-order-item"
                                key={item.id}
                              >
                                <div className="profile-order-item__image">
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                    />
                                  ) : (
                                    <Package
                                      size={24}
                                    />
                                  )}
                                </div>

                                <div className="profile-order-item__info">
                                  <strong>
                                    {item.name}
                                  </strong>

                                  <span>
                                    {item.quantity} ×{" "}
                                    {formatPrice(
                                      item.price,
                                    )}
                                  </span>
                                </div>

                                <strong className="profile-order-item__total">
                                  {formatPrice(
                                    item.price *
                                      item.quantity,
                                  )}
                                </strong>
                              </div>
                            ))}
                          </div>

                          <div className="profile-order__bottom">
                            <div>
                              <span>Total</span>

                              <strong>
                                {formatPrice(
                                  order.total,
                                )}
                              </strong>
                            </div>

                            <div className="profile-order__actions">
                              <button
                                type="button"
                                className="profile-order__track"
                                onClick={() =>
                                  handleTrackOrder(
                                    order,
                                  )
                                }
                              >
                                <Truck size={16} />
                                Track Order
                              </button>

                              <button
                                type="button"
                                className="profile-order__again"
                                onClick={() =>
                                  handleOrderAgain(
                                    order.items,
                                  )
                                }
                              >
                                Order Again
                                <ArrowRight size={16} />
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <aside className="profile-sidebar">
                <section className="profile-card profile-stats">
                  <div className="profile-card__header">
                    <div>
                      <span className="profile-card__eyebrow">
                        OVERVIEW
                      </span>

                      <h2>Account</h2>
                    </div>
                  </div>

                  <div className="profile-stat">
                    <div className="profile-stat__icon">
                      <Package size={20} />
                    </div>

                    <div>
                      <strong>
                        {ordersLoading
                          ? "—"
                          : orders.length}
                      </strong>

                      <span>Total Orders</span>
                    </div>
                  </div>

                  <div className="profile-stat">
                    <div className="profile-stat__icon">
                      <ShoppingBag size={20} />
                    </div>

                    <div>
                      <strong>
                        {ordersLoading
                          ? "—"
                          : formatPrice(
                              totalSpent,
                            )}
                      </strong>

                      <span>Total Spent</span>
                    </div>
                  </div>

                  <div className="profile-stat">
                    <div className="profile-stat__icon">
                      <Clock3 size={20} />
                    </div>

                    <div>
                      <strong>
                        {ordersLoading
                          ? "—"
                          : orders.length > 0
                            ? "Active"
                            : "Ready"}
                      </strong>

                      <span>Order Status</span>
                    </div>
                  </div>
                </section>

                <section className="profile-card profile-actions">
                  <Link to="/menu">
                    <span>
                      <ShoppingBag size={18} />
                      Browse Menu
                    </span>

                    <ChevronRight size={17} />
                  </Link>

                  <Link to="/profile/edit">
                    <span>
                      <Edit3 size={18} />
                      Edit Profile
                    </span>

                    <ChevronRight size={17} />
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    <span>
                      <LogOut size={18} />
                      Logout
                    </span>

                    <ChevronRight size={17} />
                  </button>
                </section>

                <div className="profile-sidebar__promo">
                  <span>🍕</span>

                  <h3>
                    Hungry for something
                    delicious?
                  </h3>

                  <p>
                    Explore our menu and find your
                    next favorite.
                  </p>

                  <Link to="/menu">
                    Order Now
                    <ArrowRight size={16} />
                  </Link>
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

export default Profile;