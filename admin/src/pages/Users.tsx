import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Search,
  ShoppingBag,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { adminRequest } from "../api/adminApi";

import "../styles/users.css";

type UserStatus = "Active" | "Inactive";

interface CustomerAddress {
  id: number;
  label: string;
  full_name: string;
  phone: string;
  address_line: string;
  area: string;
  city: string;
  postal_code: string;
  delivery_instructions: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

interface CustomerOrderItem {
  id: number;
  menu_item: number;
  item_name: string;
  item_price: string | number;
  quantity: number;
  subtotal: string | number;
  created_at: string;
}

interface CustomerOrder {
  id: number;
  order_number: string;
  status: string;
  payment_status: string;
  payment_method: string;
  delivery_full_name: string;
  delivery_phone: string;
  delivery_address: string;
  delivery_area: string;
  delivery_city: string;
  delivery_postal_code: string;
  delivery_instructions: string;
  subtotal: string | number;
  delivery_fee: string | number;
  discount: string | number;
  total_amount: string | number;
  notes: string;
  items: CustomerOrderItem[];
  created_at: string;
  updated_at: string;
}

interface User {
  id: string;
  numericId: number;
  name: string;
  email: string;
  phone: string;
  registered: string;
  orders: number;
  spending: number;
  status: UserStatus;
}

interface UserApi {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  is_active: boolean;
  date_joined: string;
  updated_at: string;
  order_count: number;
  total_spent: number | string;
}

interface UserDetailApi extends UserApi {
  addresses: CustomerAddress[];
  orders: CustomerOrder[];
}

const ACCESS_TOKEN_KEY =
  "pizza_palace_admin_access_token";

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString()}`;
}

function formatDate(value: string) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatOrderStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function formatPaymentMethod(method: string) {
  return method
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function mapUser(user: UserApi): User {
  return {
    id: `USR-${String(user.id).padStart(3, "0")}`,
    numericId: user.id,
    name: user.full_name || "Unnamed Customer",
    email: user.email,
    phone: user.phone || "—",
    registered: formatDate(user.date_joined),
    orders: user.order_count,
    spending: Number(user.total_spent) || 0,
    status: user.is_active ? "Active" : "Inactive",
  };
}

function mapUserDetail(user: UserDetailApi) {
  return {
    user: mapUser(user),
    addresses: user.addresses || [],
    orders: user.orders || [],
  };
}

function Users() {
  const [users, setUsers] = useState<User[]>([]);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | UserStatus>("All");

  const [selectedUser, setSelectedUser] =
    useState<User | null>(null);

  const [
    selectedAddresses,
    setSelectedAddresses,
  ] = useState<CustomerAddress[]>([]);

  const [
    selectedOrders,
    setSelectedOrders,
  ] = useState<CustomerOrder[]>([]);

  const [isDetailsOpen, setIsDetailsOpen] =
    useState(false);

  const [
    isDetailsLoading,
    setIsDetailsLoading,
  ] = useState(false);

  const [
    isUpdatingStatus,
    setIsUpdatingStatus,
  ] = useState(false);

  const [
    detailsError,
    setDetailsError,
  ] = useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadUsers = useCallback(async () => {
    const token =
      localStorage.getItem(
        ACCESS_TOKEN_KEY
      ) || "";

    if (!token) {
      setError(
        "Admin authentication token was not found."
      );

      setIsLoading(false);

      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response =
        await adminRequest<UserApi[]>(
          "/users/",
          {
            token,
          }
        );

      setUsers(
        response.map(mapUser)
      );
    } catch (requestError) {
      console.error(
        "Failed to load customers:",
        requestError
      );

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to load customers."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const stats = useMemo(() => {
    const totalCustomers = users.length;

    const activeCustomers =
      users.filter(
        (user) => user.status === "Active"
      ).length;

    const inactiveCustomers =
      users.filter(
        (user) => user.status === "Inactive"
      ).length;

    const totalOrders =
      users.reduce(
        (sum, user) => sum + user.orders,
        0
      );

    const totalSpending =
      users.reduce(
        (sum, user) => sum + user.spending,
        0
      );

    return {
      totalCustomers,
      activeCustomers,
      inactiveCustomers,
      totalOrders,
      totalSpending,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name
          .toLowerCase()
          .includes(query) ||
        user.email
          .toLowerCase()
          .includes(query) ||
        user.phone
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        user.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    users,
    search,
    statusFilter,
  ]);

  const openCustomerDetails = async (
    user: User
  ) => {
    const token =
      localStorage.getItem(
        ACCESS_TOKEN_KEY
      ) || "";

    setSelectedUser(user);
    setSelectedAddresses([]);
    setSelectedOrders([]);
    setDetailsError("");
    setIsDetailsOpen(true);

    if (!token) {
      setDetailsError(
        "Admin authentication token was not found."
      );

      return;
    }

    setIsDetailsLoading(true);

    try {
      const response =
        await adminRequest<UserDetailApi>(
          `/users/${user.numericId}/`,
          {
            token,
          }
        );

      const details =
        mapUserDetail(response);

      setSelectedUser(details.user);

      setSelectedAddresses(
        details.addresses
      );

      setSelectedOrders(
        details.orders
      );
    } catch (requestError) {
      console.error(
        "Failed to load customer details:",
        requestError
      );

      setDetailsError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to load customer details."
      );
    } finally {
      setIsDetailsLoading(false);
    }
  };

  const updateCustomerStatus =
    async () => {
      if (!selectedUser) {
        return;
      }

      const token =
        localStorage.getItem(
          ACCESS_TOKEN_KEY
        ) || "";

      if (!token) {
        setDetailsError(
          "Admin authentication token was not found."
        );

        return;
      }

      const nextIsActive =
        selectedUser.status !== "Active";

      const actionLabel = nextIsActive
        ? "activate"
        : "deactivate";

      const confirmed = window.confirm(
        `Are you sure you want to ${actionLabel} ${selectedUser.name}?`
      );

      if (!confirmed) {
        return;
      }

      setIsUpdatingStatus(true);
      setDetailsError("");

      try {
        const response =
          await adminRequest<UserDetailApi>(
            `/users/${selectedUser.numericId}/`,
            {
              token,
              method: "PATCH",
              body: JSON.stringify({
                is_active: nextIsActive,
              }),
            }
          );

        const details =
          mapUserDetail(response);

        setSelectedUser(details.user);

        setSelectedAddresses(
          details.addresses
        );

        setSelectedOrders(
          details.orders
        );

        setUsers((currentUsers) =>
          currentUsers.map((user) =>
            user.numericId ===
            selectedUser.numericId
              ? details.user
              : user
          )
        );
      } catch (requestError) {
        console.error(
          "Failed to update customer status:",
          requestError
        );

        setDetailsError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to update customer status."
        );
      } finally {
        setIsUpdatingStatus(false);
      }
    };

  const closeCustomerDetails = () => {
    setIsDetailsOpen(false);
    setSelectedUser(null);
    setSelectedAddresses([]);
    setSelectedOrders([]);
    setDetailsError("");
    setIsUpdatingStatus(false);
  };

  return (
    <section className="users-page">
      <div className="users-page__header">
        <div>
          <span className="users-page__eyebrow">
            CUSTOMER MANAGEMENT
          </span>

          <h1>Customers</h1>

          <p>
            Manage customer accounts,
            activity and order history.
          </p>
        </div>
      </div>

      {error && (
        <div className="users-error">
          {error}
        </div>
      )}

      <div className="users-stats">
        <div className="users-stat-card">
          <div className="users-stat-card__icon">
            <UserRound size={20} />
          </div>

          <div>
            <span>Total Customers</span>
            <strong>
              {stats.totalCustomers}
            </strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-card__icon users-stat-card__icon--success">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Active Customers</span>
            <strong>
              {stats.activeCustomers}
            </strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-card__icon users-stat-card__icon--warning">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Inactive</span>
            <strong>
              {stats.inactiveCustomers}
            </strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-card__icon users-stat-card__icon--red">
            <ShoppingBag size={20} />
          </div>

          <div>
            <span>Total Orders</span>
            <strong>
              {stats.totalOrders}
            </strong>
          </div>
        </div>
      </div>

      <div className="users-toolbar">
        <div className="users-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search customer, email or phone..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="users-filters">
          <button
            type="button"
            className={
              statusFilter === "All"
                ? "users-filter users-filter--active"
                : "users-filter"
            }
            onClick={() =>
              setStatusFilter("All")
            }
          >
            All
          </button>

          <button
            type="button"
            className={
              statusFilter === "Active"
                ? "users-filter users-filter--active"
                : "users-filter"
            }
            onClick={() =>
              setStatusFilter("Active")
            }
          >
            Active
          </button>

          <button
            type="button"
            className={
              statusFilter === "Inactive"
                ? "users-filter users-filter--active"
                : "users-filter"
            }
            onClick={() =>
              setStatusFilter("Inactive")
            }
          >
            Inactive
          </button>
        </div>
      </div>

      <div className="users-table-card">
        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Registered</th>
                <th>Orders</th>
                <th>Total Spending</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="users-loading"
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.numericId}
                  >
                    <td>
                      <div className="user-table-customer">
                        <div className="user-table-avatar">
                          {user.name
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {user.name}
                          </strong>

                          <span>
                            {user.id}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="user-contact">
                        <span>
                          <Mail size={13} />
                          {user.email}
                        </span>

                        <span>
                          <Phone size={13} />
                          {user.phone}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="user-date">
                        {user.registered}
                      </span>
                    </td>

                    <td>
                      <strong className="user-orders-count">
                        {user.orders}
                      </strong>
                    </td>

                    <td>
                      <strong className="user-spending">
                        {formatCurrency(
                          user.spending
                        )}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`user-status user-status--${user.status.toLowerCase()}`}
                      >
                        <span />
                        {user.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="user-view-button"
                        onClick={() =>
                          void openCustomerDetails(
                            user
                          )
                        }
                      >
                        View
                        <ChevronRight
                          size={15}
                        />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!isLoading &&
          filteredUsers.length === 0 && (
            <div className="users-empty">
              <UserRound size={34} />

              <h3>
                No customers found
              </h3>

              <p>
                Try changing your search
                or status filter.
              </p>
            </div>
          )}
      </div>

      {isDetailsOpen &&
        selectedUser && (
          <div
            className="customer-modal-backdrop"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                closeCustomerDetails();
              }
            }}
          >
            <div
              className="customer-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="customer-modal-title"
            >
              <div className="customer-modal__header">
                <div className="customer-modal__identity">
                  <div className="customer-modal__avatar">
                    {selectedUser.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <span className="customer-modal__eyebrow">
                      CUSTOMER PROFILE
                    </span>

                    <h2 id="customer-modal-title">
                      {selectedUser.name}
                    </h2>

                    <p>
                      {selectedUser.id}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="customer-modal__close"
                  onClick={
                    closeCustomerDetails
                  }
                  aria-label="Close customer details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="customer-modal__body">
                {isDetailsLoading ? (
                  <div className="users-loading">
                    Loading customer details...
                  </div>
                ) : (
                  <>
                    {detailsError && (
                      <div className="users-error">
                        {detailsError}
                      </div>
                    )}

                    <div className="customer-profile-grid">
                      <div className="customer-profile-card">
                        <span>
                          Account Status
                        </span>

                        <div
                          className={`customer-profile-status customer-profile-status--${selectedUser.status.toLowerCase()}`}
                        >
                          {selectedUser.status ===
                          "Active" ? (
                            <CheckCircle2
                              size={15}
                            />
                          ) : (
                            <XCircle
                              size={15}
                            />
                          )}

                          {selectedUser.status}
                        </div>
                      </div>

                      <div className="customer-profile-card">
                        <span>
                          Total Orders
                        </span>

                        <strong>
                          {selectedUser.orders}
                        </strong>
                      </div>

                      <div className="customer-profile-card">
                        <span>
                          Total Spending
                        </span>

                        <strong>
                          {formatCurrency(
                            selectedUser.spending
                          )}
                        </strong>
                      </div>

                      <div className="customer-profile-card">
                        <span>
                          Average Order
                        </span>

                        <strong>
                          {formatCurrency(
                            Math.round(
                              selectedUser.spending /
                                Math.max(
                                  selectedUser.orders,
                                  1
                                )
                            )
                          )}
                        </strong>
                      </div>
                    </div>

                    <div className="customer-section">
                      <div className="customer-section__heading">
                        <div>
                          <span>
                            CUSTOMER INFORMATION
                          </span>

                          <h3>
                            Contact Details
                          </h3>
                        </div>
                      </div>

                      <div className="customer-contact-grid">
                        <div className="customer-contact-item">
                          <div>
                            <Mail size={17} />
                          </div>

                          <span>
                            Email
                          </span>

                          <strong>
                            {selectedUser.email}
                          </strong>
                        </div>

                        <div className="customer-contact-item">
                          <div>
                            <Phone size={17} />
                          </div>

                          <span>
                            Phone
                          </span>

                          <strong>
                            {selectedUser.phone}
                          </strong>
                        </div>

                        <div className="customer-contact-item">
                          <div>
                            <CalendarDays
                              size={17}
                            />
                          </div>

                          <span>
                            Registered
                          </span>

                          <strong>
                            {selectedUser.registered}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="customer-section">
                      <div className="customer-section__heading">
                        <div>
                          <span>
                            DELIVERY INFORMATION
                          </span>

                          <h3>
                            Saved Addresses
                          </h3>
                        </div>

                        <strong>
                          {
                            selectedAddresses.length
                          }{" "}
                          saved
                        </strong>
                      </div>

                      <div className="customer-address-grid">
                        {selectedAddresses.length ===
                        0 ? (
                          <div className="customer-address-card">
                            <div className="customer-address-card__top">
                              <div className="customer-address-icon">
                                <MapPin
                                  size={17}
                                />
                              </div>

                              <div>
                                <strong>
                                  No saved addresses
                                </strong>
                              </div>
                            </div>

                            <p>
                              This customer has
                              no saved delivery
                              addresses.
                            </p>
                          </div>
                        ) : (
                          selectedAddresses.map(
                            (address) => (
                              <div
                                className="customer-address-card"
                                key={
                                  address.id
                                }
                              >
                                <div className="customer-address-card__top">
                                  <div className="customer-address-icon">
                                    <MapPin
                                      size={17}
                                    />
                                  </div>

                                  <div>
                                    <strong>
                                      {
                                        address.label
                                      }
                                    </strong>

                                    {address.is_default && (
                                      <span className="customer-address-default">
                                        Default
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <p>
                                  {
                                    address.address_line
                                  }
                                </p>

                                <span>
                                  {address.area
                                    ? `${address.area}, `
                                    : ""}
                                  {
                                    address.city
                                  }

                                  {address.postal_code
                                    ? `, ${address.postal_code}`
                                    : ""}
                                </span>

                                <span>
                                  {
                                    address.full_name
                                  }{" "}
                                  •{" "}
                                  {
                                    address.phone
                                  }
                                </span>

                                {address.delivery_instructions && (
                                  <span>
                                    Instructions:{" "}
                                    {
                                      address.delivery_instructions
                                    }
                                  </span>
                                )}
                              </div>
                            )
                          )
                        )}
                      </div>
                    </div>

                    <div className="customer-section">
                      <div className="customer-section__heading">
                        <div>
                          <span>
                            ORDER ACTIVITY
                          </span>

                          <h3>
                            Order History
                          </h3>
                        </div>

                        <strong>
                          {selectedOrders.length}{" "}
                          orders
                        </strong>
                      </div>

                      <div className="customer-orders">
                        {selectedOrders.length ===
                        0 ? (
                          <div className="customer-order">
                            <div className="customer-order__icon">
                              <ShoppingBag
                                size={17}
                              />
                            </div>

                            <div className="customer-order__main">
                              <strong>
                                No orders yet
                              </strong>

                              <p>
                                This customer
                                has not placed
                                any orders.
                              </p>
                            </div>
                          </div>
                        ) : (
                          selectedOrders.map(
                            (order) => (
                              <div
                                className="customer-order"
                                key={order.id}
                              >
                                <div className="customer-order__icon">
                                  <ShoppingBag
                                    size={17}
                                  />
                                </div>

                                <div className="customer-order__main">
                                  <div>
                                    <strong>
                                      {
                                        order.order_number
                                      }
                                    </strong>

                                    <span className="customer-order-status">
                                      {formatOrderStatus(
                                        order.status
                                      )}
                                    </span>
                                  </div>

                                  <p>
                                    {order.items
                                      .map(
                                        (
                                          item
                                        ) =>
                                          `${item.item_name} × ${item.quantity}`
                                      )
                                      .join(
                                        ", "
                                      )}
                                  </p>

                                  <span>
                                    {formatDateTime(
                                      order.created_at
                                    )}
                                    {" • "}
                                    {formatPaymentMethod(
                                      order.payment_method
                                    )}
                                    {" • "}
                                    {formatOrderStatus(
                                      order.payment_status
                                    )}
                                  </span>
                                </div>

                                <div className="customer-order__right">
                                  <strong>
                                    {formatCurrency(
                                      Number(
                                        order.total_amount
                                      ) || 0
                                    )}
                                  </strong>

                                  <span className="customer-order-status">
                                    {formatOrderStatus(
                                      order.payment_status
                                    )}
                                  </span>
                                </div>
                              </div>
                            )
                          )
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="customer-modal__footer">
                <span>
                  Customer information is loaded
                  directly from the Pizza Palace
                  database.
                </span>

                <div className="customer-modal__footer-actions">
                  <button
                    type="button"
                    className={
                      selectedUser.status ===
                      "Active"
                        ? "customer-status-action customer-status-action--danger"
                        : "customer-status-action customer-status-action--success"
                    }
                    onClick={() =>
                      void updateCustomerStatus()
                    }
                    disabled={
                      isUpdatingStatus
                    }
                  >
                    {isUpdatingStatus
                      ? "Updating..."
                      : selectedUser.status ===
                        "Active"
                        ? "Deactivate Customer"
                        : "Activate Customer"}
                  </button>

                  <button
                    type="button"
                    className="customer-toggle-button"
                    onClick={
                      closeCustomerDetails
                    }
                    disabled={
                      isUpdatingStatus
                    }
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
    </section>
  );
}

export default Users;