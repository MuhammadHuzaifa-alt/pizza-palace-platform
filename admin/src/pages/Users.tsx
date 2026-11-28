import {
  Search,
  Users as UsersIcon,
  UserCheck,
  UserX,
  Eye,
  X,
  MapPin,
  ShoppingBag,
  Phone,
  Mail,
  CalendarDays,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import "../styles/users.css";

type UserStatus =
  | "active"
  | "inactive";

interface CustomerAddress {
  id: number;
  label?: string;
  full_name: string;
  phone: string;
  address_line: string;
  area?: string;
  city: string;
  postal_code?: string;
  delivery_instructions?: string;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

interface CustomerOrderItem {
  id: number;
  menu_item?: number | null;
  menu_item_name?: string;
  name?: string;
  quantity: number;
  unit_price?: string | number;
  total_price?: string | number;
  price?: string | number;
}

interface CustomerOrder {
  id: number;
  order_number: string;
  status: string;
  payment_status?: string;
  payment_method?: string;
  subtotal?: string | number;
  delivery_fee?: string | number;
  discount?: string | number;
  total?: string | number;
  total_amount?: string | number;
  created_at: string;
  items?: CustomerOrderItem[];
}

interface User {
  id: string;
  numericId: number;
  name: string;
  email: string;
  phone: string;
  status: UserStatus;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  lastOrderAt?: string | null;
}

interface UserApi {
  id: number;
  name?: string;
  email: string;
  phone?: string;
  is_active: boolean;
  total_orders?: number;
  total_spent?: string | number;
  created_at: string;
  last_order_at?: string | null;
}

interface UserDetailApi extends UserApi {
  addresses?: CustomerAddress[];
  orders?: CustomerOrder[];
}

const formatCurrency = (
  value: string | number | undefined | null
) => {
  const amount = Number(value ?? 0);

  return `Rs ${amount.toLocaleString(
    "en-PK",
    {
      maximumFractionDigits: 0,
    }
  )}`;
};

const formatDate = (
  value: string | undefined | null
) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString(
    "en-PK",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const formatDateTime = (
  value: string | undefined | null
) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString(
    "en-PK",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
};

const formatOrderStatus = (
  status: string
) => {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

const formatPaymentMethod = (
  method: string | undefined
) => {
  if (!method) {
    return "—";
  }

  return method
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

const mapUser = (
  user: UserApi
): User => ({
  id: String(user.id),
  numericId: user.id,
  name: user.name || "Unnamed Customer",
  email: user.email,
  phone: user.phone || "—",
  status: user.is_active
    ? "active"
    : "inactive",
  totalOrders: Number(
    user.total_orders ?? 0
  ),
  totalSpent: Number(
    user.total_spent ?? 0
  ),
  createdAt: user.created_at,
  lastOrderAt:
    user.last_order_at ?? null,
});

const mapUserDetail = (
  user: UserDetailApi
): User => mapUser(user);

function Users() {
  const { accessToken } =
    useAdminAuth();

  const [users, setUsers] =
    useState<User[]>([]);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"all" | UserStatus>("all");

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

  const [
    isDetailsLoading,
    setIsDetailsLoading,
  ] = useState(false);

  const [
    isUpdatingStatus,
    setIsUpdatingStatus,
  ] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [
    detailsError,
    setDetailsError,
  ] = useState<string | null>(null);

  const loadUsers = useCallback(
    async () => {
      if (!accessToken) {
        return;
      }

      try {
        setError(null);

        const response =
          await adminRequest<
            UserApi[] | {
              results: UserApi[];
            }
          >(
            "/users/",
            {
              method: "GET",
              token: accessToken,
            }
          );

        const data = Array.isArray(
          response
        )
          ? response
          : response.results;

        setUsers(
          data.map(mapUser)
        );
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load users."
        );
      }
    },
    [accessToken]
  );

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
     void loadUsers();
  }, [
    accessToken,
    loadUsers,
  ]);

  const openCustomerDetails =
    useCallback(
      async (user: User) => {
        if (!accessToken) {
          return;
        }

        setSelectedUser(user);
        setSelectedAddresses([]);
        setSelectedOrders([]);
        setDetailsError(null);
        setIsDetailsLoading(true);

        try {
          const response =
            await adminRequest<UserDetailApi>(
              `/users/${user.numericId}/`,
              {
                method: "GET",
                token: accessToken,
              }
            );

          const mappedUser =
            mapUserDetail(response);

          setSelectedUser(mappedUser);
          setSelectedAddresses(
            response.addresses ?? []
          );
          setSelectedOrders(
            response.orders ?? []
          );
        } catch (requestError) {
          setDetailsError(
            requestError instanceof Error
              ? requestError.message
              : "Failed to load customer details."
          );
        } finally {
          setIsDetailsLoading(false);
        }
      },
      [accessToken]
    );

  const closeCustomerDetails =
    useCallback(() => {
      if (isUpdatingStatus) {
        return;
      }

      setSelectedUser(null);
      setSelectedAddresses([]);
      setSelectedOrders([]);
      setDetailsError(null);
    }, [isUpdatingStatus]);

  const updateCustomerStatus =
    useCallback(async () => {
      if (
        !accessToken ||
        !selectedUser
      ) {
        return;
      }

      const nextIsActive =
        selectedUser.status !==
        "active";

      try {
        setIsUpdatingStatus(true);
        setDetailsError(null);

        const response =
          await adminRequest<UserDetailApi>(
            `/users/${selectedUser.numericId}/`,
            {
              method: "PATCH",
              token: accessToken,
              body: JSON.stringify({
                is_active:
                  nextIsActive,
              }),
            }
          );

        const updatedUser =
          mapUserDetail(response);

        setSelectedUser(
          updatedUser
        );

        setSelectedAddresses(
          response.addresses ?? []
        );

        setSelectedOrders(
          response.orders ?? []
        );

        setUsers((currentUsers) =>
          currentUsers.map((user) =>
            user.numericId ===
            selectedUser.numericId
              ? updatedUser
              : user
          )
        );
      } catch (requestError) {
        setDetailsError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to update customer status."
        );
      } finally {
        setIsUpdatingStatus(false);
      }
    }, [
      accessToken,
      selectedUser,
    ]);

  const filteredUsers =
    useMemo(() => {
      const normalizedSearch =
        search
          .trim()
          .toLowerCase();

      return users.filter((user) => {
        const matchesSearch =
          !normalizedSearch ||
          user.name
            .toLowerCase()
            .includes(
              normalizedSearch
            ) ||
          user.email
            .toLowerCase()
            .includes(
              normalizedSearch
            ) ||
          user.phone
            .toLowerCase()
            .includes(
              normalizedSearch
            );

        const matchesStatus =
          statusFilter === "all" ||
          user.status ===
            statusFilter;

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

  const totalUsers =
    users.length;

  const activeUsers =
    users.filter(
      (user) =>
        user.status === "active"
    ).length;

  const inactiveUsers =
    users.filter(
      (user) =>
        user.status === "inactive"
    ).length;

  const totalRevenue =
    users.reduce(
      (sum, user) =>
        sum + user.totalSpent,
      0
    );

  const selectedUserOrderTotal =
    selectedOrders.reduce(
      (sum, order) =>
        sum +
        Number(
          order.total ??
            order.total_amount ??
            0
        ),
      0
    );

  return (
    <div className="users-page">
      <div className="users-page-header">
        <div>
          <h1>Customers</h1>
          <p>
            Manage customer accounts,
            addresses, and order history.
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
          <div className="users-stat-icon">
            <UsersIcon size={20} />
          </div>

          <div>
            <span>
              Total Customers
            </span>
            <strong>
              {totalUsers}
            </strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon">
            <UserCheck size={20} />
          </div>

          <div>
            <span>
              Active Customers
            </span>
            <strong>
              {activeUsers}
            </strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon">
            <UserX size={20} />
          </div>

          <div>
            <span>
              Inactive Customers
            </span>
            <strong>
              {inactiveUsers}
            </strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon">
            <ShoppingBag size={20} />
          </div>

          <div>
            <span>
              Customer Revenue
            </span>
            <strong>
              {formatCurrency(
                totalRevenue
              )}
            </strong>
          </div>
        </div>
      </div>

      <div className="users-toolbar">
        <div className="users-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
          />
        </div>

        <div className="users-filters">
          <button
            type="button"
            className={
              statusFilter === "all"
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter("all")
            }
          >
            All
          </button>

          <button
            type="button"
            className={
              statusFilter === "active"
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter("active")
            }
          >
            Active
          </button>

          <button
            type="button"
            className={
              statusFilter ===
              "inactive"
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter(
                "inactive"
              )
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
                <th>Status</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length ===
              0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="users-empty"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(
                  (user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="user-customer-cell">
                          <div className="user-avatar">
                            {user.name
                              .charAt(
                                0
                              )
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {user.name}
                            </strong>

                            <span>
                              #{user.numericId}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="user-contact-cell">
                          <span>
                            <Mail
                              size={14}
                            />
                            {
                              user.email
                            }
                          </span>

                          <span>
                            <Phone
                              size={14}
                            />
                            {
                              user.phone
                            }
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`user-status user-status-${user.status}`}
                        >
                          {user.status ===
                          "active" ? (
                            <UserCheck
                              size={14}
                            />
                          ) : (
                            <UserX
                              size={14}
                            />
                          )}

                          {user.status ===
                          "active"
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td>
                        {user.totalOrders}
                      </td>

                      <td>
                        <strong>
                          {formatCurrency(
                            user.totalSpent
                          )}
                        </strong>
                      </td>

                      <td>
                        {formatDate(
                          user.createdAt
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="users-view-button"
                          onClick={() =>
                            void openCustomerDetails(
                              user
                            )
                          }
                        >
                          <Eye
                            size={16}
                          />
                          View
                        </button>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div
          className="users-modal-backdrop"
          onClick={closeCustomerDetails}
        >
          <div
            className="users-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="users-modal-header">
              <div>
                <h2>
                  Customer Details
                </h2>

                <p>
                  Customer #
                  {
                    selectedUser.numericId
                  }
                </p>
              </div>

              <button
                type="button"
                className="users-modal-close"
                onClick={
                  closeCustomerDetails
                }
                disabled={
                  isUpdatingStatus
                }
              >
                <X size={20} />
              </button>
            </div>

            {detailsError && (
              <div className="users-error">
                {detailsError}
              </div>
            )}

            {isDetailsLoading ? (
              <div className="users-modal-loading">
                Loading customer
                details...
              </div>
            ) : (
              <div className="users-modal-content">
                <div className="users-detail-profile">
                  <div className="users-detail-avatar">
                    {selectedUser.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3>
                      {
                        selectedUser.name
                      }
                    </h3>

                    <span
                      className={`user-status user-status-${selectedUser.status}`}
                    >
                      {selectedUser.status ===
                      "active" ? (
                        <UserCheck
                          size={14}
                        />
                      ) : (
                        <UserX
                          size={14}
                        />
                      )}

                      {selectedUser.status ===
                      "active"
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="users-detail-grid">
                  <div className="users-detail-item">
                    <Mail size={16} />
                    <div>
                      <span>
                        Email
                      </span>
                      <strong>
                        {
                          selectedUser.email
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="users-detail-item">
                    <Phone size={16} />
                    <div>
                      <span>
                        Phone
                      </span>
                      <strong>
                        {
                          selectedUser.phone
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="users-detail-item">
                    <CalendarDays
                      size={16}
                    />
                    <div>
                      <span>
                        Joined
                      </span>
                      <strong>
                        {formatDate(
                          selectedUser.createdAt
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="users-detail-item">
                    <ShoppingBag
                      size={16}
                    />
                    <div>
                      <span>
                        Total Orders
                      </span>
                      <strong>
                        {
                          selectedUser.totalOrders
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="users-detail-item">
                    <ShieldCheck
                      size={16}
                    />
                    <div>
                      <span>
                        Total Spent
                      </span>
                      <strong>
                        {formatCurrency(
                          selectedUser.totalSpent
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="users-detail-item">
                    <ShoppingBag
                      size={16}
                    />
                    <div>
                      <span>
                        Loaded Order Value
                      </span>
                      <strong>
                        {formatCurrency(
                          selectedUserOrderTotal
                        )}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="users-detail-section">
                  <div className="users-detail-section-header">
                    <div>
                      <MapPin
                        size={18}
                      />
                      <h3>
                        Saved Addresses
                      </h3>
                    </div>

                    <span>
                      {
                        selectedAddresses.length
                      }
                    </span>
                  </div>

                  {selectedAddresses.length ===
                  0 ? (
                    <div className="users-detail-empty">
                      No saved addresses.
                    </div>
                  ) : (
                    <div className="users-address-list">
                      {selectedAddresses.map(
                        (address) => (
                          <div
                            className="users-address-card"
                            key={
                              address.id
                            }
                          >
                            <div className="users-address-card-header">
                              <strong>
                                {address.label ||
                                  "Address"}
                              </strong>

                              {address.is_default && (
                                <span>
                                  Default
                                </span>
                              )}
                            </div>

                            <p>
                              {
                                address.full_name
                              }
                            </p>

                            <p>
                              {
                                address.address_line
                              }
                              {address.area
                                ? `, ${address.area}`
                                : ""}
                              {address.city
                                ? `, ${address.city}`
                                : ""}
                              {address.postal_code
                                ? ` ${address.postal_code}`
                                : ""}
                            </p>

                            <p>
                              {
                                address.phone
                              }
                            </p>

                            {address.delivery_instructions && (
                              <small>
                                {
                                  address.delivery_instructions
                                }
                              </small>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="users-detail-section">
                  <div className="users-detail-section-header">
                    <div>
                      <ShoppingBag
                        size={18}
                      />
                      <h3>
                        Order History
                      </h3>
                    </div>

                    <span>
                      {
                        selectedOrders.length
                      }
                    </span>
                  </div>

                  {selectedOrders.length ===
                  0 ? (
                    <div className="users-detail-empty">
                      No orders found.
                    </div>
                  ) : (
                    <div className="users-orders-list">
                      {selectedOrders.map(
                        (order) => (
                          <div
                            className="users-order-card"
                            key={
                              order.id
                            }
                          >
                            <div className="users-order-header">
                              <div>
                                <strong>
                                  {
                                    order.order_number
                                  }
                                </strong>

                                <span>
                                  {formatDateTime(
                                    order.created_at
                                  )}
                                </span>
                              </div>

                              <span
                                className={`users-order-status users-order-status-${order.status}`}
                              >
                                {formatOrderStatus(
                                  order.status
                                )}
                              </span>
                            </div>

                            <div className="users-order-meta">
                              <span>
                                Payment:{" "}
                                {formatPaymentMethod(
                                  order.payment_method
                                )}
                              </span>

                              <strong>
                                {formatCurrency(
                                  order.total ??
                                    order.total_amount
                                )}
                              </strong>
                            </div>

                            {order.items &&
                              order.items
                                .length >
                                0 && (
                                <div className="users-order-items">
                                  {order.items.map(
                                    (
                                      item
                                    ) => (
                                      <div
                                        key={
                                          item.id
                                        }
                                      >
                                        <span>
                                          {item.name ||
                                            item.menu_item_name ||
                                            "Menu Item"}
                                        </span>

                                        <span>
                                          ×{" "}
                                          {
                                            item.quantity
                                          }
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              )}
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="users-modal-footer">
              <button
                type="button"
                className={
                  selectedUser.status ===
                  "active"
                    ? "users-deactivate-button"
                    : "users-activate-button"
                }
                onClick={() =>
                  void updateCustomerStatus()
                }
                disabled={
                  isUpdatingStatus ||
                  isDetailsLoading
                }
              >
                {selectedUser.status ===
                "active" ? (
                  <>
                    <ShieldOff
                      size={16}
                    />
                    {isUpdatingStatus
                      ? "Deactivating..."
                      : "Deactivate Customer"}
                  </>
                ) : (
                  <>
                    <ShieldCheck
                      size={16}
                    />
                    {isUpdatingStatus
                      ? "Activating..."
                      : "Activate Customer"}
                  </>
                )}
              </button>

              <button
                type="button"
                className="users-cancel-button"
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
      )}
    </div>
  );
}

export default Users;