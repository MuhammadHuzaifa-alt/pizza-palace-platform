import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Eye,
  MapPin,
  PackageCheck,
  Phone,
  Printer,
  Search,
  Truck,
  X,
} from "lucide-react";

import "../styles/orders.css";

const API_BASE_URL = "http://127.0.0.1:8000/api/admin";
const ACCESS_TOKEN_KEY = "pizza_palace_admin_access_token";

type BackendOrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

type PaymentStatus =
  | "Paid"
  | "Pending"
  | "Failed"
  | "Refunded";

interface AdminOrderItem {
  id: number;
  menu_item: number;
  item_name: string;
  item_price: string;
  quantity: number;
  subtotal: string;
  created_at: string;
}

interface AdminOrderResponse {
  id: number;
  order_number: string;

  customer_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;

  status: BackendOrderStatus;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  payment_method: string;

  delivery_full_name: string;
  delivery_phone: string;
  delivery_address: string;
  delivery_area: string;
  delivery_city: string;
  delivery_postal_code: string;
  delivery_instructions: string;

  subtotal: string;
  delivery_fee: string;
  discount: string;
  total_amount: string;

  notes: string;
  items: AdminOrderItem[];

  created_at: string;
  updated_at: string;
}

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  postalCode: string;
  instructions: string;
  date: string;

  backendStatus: BackendOrderStatus;
  status: OrderStatus;

  payment: PaymentStatus;
  paymentMethod: string;

  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;

  notes: string;
  items: OrderItem[];
}

const statusSteps: {
  status: OrderStatus;
  label: string;
  icon: typeof Clock3;
}[] = [
  {
    status: "Pending",
    label: "Order Placed",
    icon: Clock3,
  },
  {
    status: "Preparing",
    label: "Preparing",
    icon: PackageCheck,
  },
  {
    status: "Ready",
    label: "Ready",
    icon: CheckCircle2,
  },
  {
    status: "Out for Delivery",
    label: "Out for Delivery",
    icon: Truck,
  },
  {
    status: "Delivered",
    label: "Delivered",
    icon: CheckCircle2,
  },
];

const statusOrder: OrderStatus[] = [
  "Pending",
  "Preparing",
  "Ready",
  "Out for Delivery",
  "Delivered",
];

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function backendStatusToLabel(
  status: BackendOrderStatus
): OrderStatus {
  switch (status) {
    case "pending":
      return "Pending";

    case "confirmed":
      return "Preparing";

    case "preparing":
      return "Preparing";

    case "ready":
      return "Ready";

    case "out_for_delivery":
      return "Out for Delivery";

    case "delivered":
      return "Delivered";

    case "cancelled":
      return "Cancelled";

    default:
      return "Pending";
  }
}

function labelToBackendStatus(
  status: OrderStatus
): BackendOrderStatus {
  switch (status) {
    case "Pending":
      return "pending";

    case "Preparing":
      return "preparing";

    case "Ready":
      return "ready";

    case "Out for Delivery":
      return "out_for_delivery";

    case "Delivered":
      return "delivered";

    case "Cancelled":
      return "cancelled";

    default:
      return "pending";
  }
}

function paymentStatusToLabel(
  status: AdminOrderResponse["payment_status"]
): PaymentStatus {
  switch (status) {
    case "paid":
      return "Paid";

    case "failed":
      return "Failed";

    case "refunded":
      return "Refunded";

    case "pending":
    default:
      return "Pending";
  }
}

function paymentMethodToLabel(method: string) {
  switch (method) {
    case "cash_on_delivery":
      return "Cash on Delivery";

    case "card":
      return "Card";

    case "online":
      return "Online";

    default:
      return method || "Not specified";
  }
}

function getStatusClass(status: OrderStatus) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function getPaymentClass(status: PaymentStatus) {
  return status.toLowerCase();
}

function getTimelineState(
  orderStatus: OrderStatus,
  stepStatus: OrderStatus
) {
  if (orderStatus === "Cancelled") {
    return "cancelled";
  }

  const currentIndex = statusOrder.indexOf(orderStatus);
  const stepIndex = statusOrder.indexOf(stepStatus);

  if (currentIndex === -1 || stepIndex === -1) {
    return "upcoming";
  }

  if (stepIndex < currentIndex) {
    return "completed";
  }

  if (stepIndex === currentIndex) {
    return "current";
  }

  return "upcoming";
}

function mapOrder(order: AdminOrderResponse): Order {
  return {
    id: order.order_number,
    customer: order.customer_name,
    email: order.customer_email,
    phone: order.customer_phone,
    address: order.delivery_address,
    area: order.delivery_area,
    city: order.delivery_city,
    postalCode: order.delivery_postal_code,
    instructions: order.delivery_instructions,
    date: formatDate(order.created_at),

    backendStatus: order.status,
    status: backendStatusToLabel(order.status),

    payment: paymentStatusToLabel(order.payment_status),
    paymentMethod: paymentMethodToLabel(order.payment_method),

    subtotal: Number(order.subtotal),
    deliveryFee: Number(order.delivery_fee),
    discount: Number(order.discount),
    total: Number(order.total_amount),

    notes: order.notes,

    items: order.items.map((item) => ({
      id: String(item.id),
      name: item.item_name,
      quantity: item.quantity,
      price: Number(item.item_price),
    })),
  };
}

async function adminRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    localStorage.getItem(ACCESS_TOKEN_KEY) || "";

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      "Something went wrong.";

    throw new Error(message);
  }

  return data as T;
}

function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | OrderStatus>("All");

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [updatingOrderId, setUpdatingOrderId] =
    useState<string | null>(null);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response =
        await adminRequest<AdminOrderResponse[]>(
          "/orders/"
        );

      setOrders(response.map(mapOrderWithDatabaseId));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load orders."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.customer
          .toLowerCase()
          .includes(query) ||
        order.email
          .toLowerCase()
          .includes(query) ||
        order.phone
          .toLowerCase()
          .includes(query) ||
        order.address
          .toLowerCase()
          .includes(query) ||
        order.city
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const inProgressCount = orders.filter(
    (order) =>
      order.status === "Preparing" ||
      order.status === "Ready" ||
      order.status === "Out for Delivery"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    const backendStatus =
      labelToBackendStatus(status);

    try {
      setUpdatingOrderId(orderId);
      setError("");

      const existingOrder = orders.find(
        (order) => order.id === orderId
      );

      if (!existingOrder) {
        return;
      }

      const response =
        await adminRequest<AdminOrderResponse>(
          `/orders/${getOrderDatabaseId(
            existingOrder
          )}/`,
          {
            method: "PATCH",
            body: JSON.stringify({
              status: backendStatus,
            }),
          }
        );

      const updatedOrder = mapOrderWithDatabaseId(response);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? updatedOrder
            : order
        )
      );

      setSelectedOrder((currentOrder) =>
        currentOrder?.id === orderId
          ? updatedOrder
          : currentOrder
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <section className="orders-page">
      <div className="admin-page-header">
        <div>
          <span className="admin-page-header__eyebrow">
            MANAGEMENT
          </span>

          <h1>Orders</h1>

          <p>
            Track customer orders, delivery
            progress, and payment information.
          </p>
        </div>
      </div>

      {error && (
        <div className="orders-error">
          {error}
        </div>
      )}

      <div className="orders-stats">
        <div className="orders-stat-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="orders-stat-card">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>

        <div className="orders-stat-card">
          <span>In Progress</span>
          <strong>{inProgressCount}</strong>
        </div>

        <div className="orders-stat-card">
          <span>Delivered</span>
          <strong>{deliveredCount}</strong>
        </div>
      </div>

      <div className="orders-toolbar">
        <div className="orders-search">
          <Search size={18} />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search order, customer, phone, address..."
          />
        </div>

        <div className="orders-filters">
          {(
            [
              "All",
              "Pending",
              "Preparing",
              "Ready",
              "Out for Delivery",
              "Delivered",
              "Cancelled",
            ] as const
          ).map((status) => (
            <button
              key={status}
              type="button"
              className={
                statusFilter === status
                  ? "orders-filter orders-filter--active"
                  : "orders-filter"
              }
              onClick={() =>
                setStatusFilter(status)
              }
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="orders-table-card">
        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Delivery Address</th>
                <th>Date</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8}>
                    <div className="orders-empty">
                      <Clock3 size={30} />
                      <h3>Loading orders...</h3>
                      <p>
                        Getting the latest orders
                        from Pizza Palace.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.id}</strong>
                    </td>

                    <td>
                      <div className="orders-customer">
                        <strong>
                          {order.customer}
                        </strong>

                        <span>
                          {order.phone}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="orders-address">
                        <span>
                          {order.address}
                        </span>

                        <small>
                          {order.city}
                        </small>
                      </div>
                    </td>

                    <td>{order.date}</td>

                    <td>
                      <select
                        className={`orders-status-select orders-status-select--${getStatusClass(
                          order.status
                        )}`}
                        value={order.status}
                        disabled={
                          updatingOrderId ===
                          order.id
                        }
                        onChange={(event) =>
                          void updateOrderStatus(
                            order.id,
                            event.target
                              .value as OrderStatus
                          )
                        }
                      >
                        <option value="Pending">
                          Pending
                        </option>

                        <option value="Preparing">
                          Preparing
                        </option>

                        <option value="Ready">
                          Ready
                        </option>

                        <option value="Out for Delivery">
                          Out for Delivery
                        </option>

                        <option value="Delivered">
                          Delivered
                        </option>

                        <option value="Cancelled">
                          Cancelled
                        </option>
                      </select>
                    </td>

                    <td>
                      <span
                        className={`orders-payment orders-payment--${getPaymentClass(
                          order.payment
                        )}`}
                      >
                        {order.payment}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {formatCurrency(
                          order.total
                        )}
                      </strong>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="orders-view-button"
                        onClick={() =>
                          setSelectedOrder(order)
                        }
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {!isLoading &&
            filteredOrders.length === 0 && (
              <div className="orders-empty">
                <Search size={30} />

                <h3>No orders found</h3>

                <p>
                  Try changing your search or
                  status filter.
                </p>
              </div>
            )}
        </div>
      </div>

      <div className="orders-mobile-list">
        {filteredOrders.map((order) => (
          <article
            className="orders-mobile-card"
            key={order.id}
          >
            <div className="orders-mobile-card__top">
              <div>
                <strong>{order.id}</strong>
                <span>{order.date}</span>
              </div>

              <span
                className={`orders-mobile-status orders-mobile-status--${getStatusClass(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>

            <div className="orders-mobile-card__customer">
              <strong>{order.customer}</strong>

              <span>
                <Phone size={14} />
                {order.phone}
              </span>
            </div>

            <div className="orders-mobile-card__address">
              <MapPin size={15} />

              <span>
                {order.address}, {order.city}
              </span>
            </div>

            <div className="orders-mobile-card__bottom">
              <strong>
                {formatCurrency(order.total)}
              </strong>

              <button
                type="button"
                className="orders-view-button"
                onClick={() =>
                  setSelectedOrder(order)
                }
              >
                <Eye size={16} />
                View Order
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedOrder && (
        <div
          className="orders-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              setSelectedOrder(null);
            }
          }}
        >
          <div className="orders-modal">
            <div className="orders-modal__header">
              <div>
                <span>ORDER DETAILS</span>

                <h2>{selectedOrder.id}</h2>
              </div>

              <div className="orders-modal__header-actions">
                <button
                  type="button"
                  className="orders-print-button"
                  onClick={handlePrintInvoice}
                >
                  <Printer size={17} />
                  Print Invoice
                </button>

                <button
                  type="button"
                  className="orders-modal__close"
                  onClick={() =>
                    setSelectedOrder(null)
                  }
                  aria-label="Close order details"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="orders-modal__body">
              <div className="orders-order-summary">
                <div>
                  <span>Customer</span>

                  <strong>
                    {selectedOrder.customer}
                  </strong>
                </div>

                <div>
                  <span>Phone</span>

                  <strong>
                    {selectedOrder.phone}
                  </strong>
                </div>

                <div>
                  <span>Order Date</span>

                  <strong>
                    {selectedOrder.date}
                  </strong>
                </div>

                <div>
                  <span>Payment</span>

                  <strong>
                    {selectedOrder.payment}
                  </strong>

                  <small>
                    {selectedOrder.paymentMethod}
                  </small>
                </div>
              </div>

              <div className="orders-address-box">
                <div className="orders-address-box__icon">
                  <MapPin size={19} />
                </div>

                <div>
                  <span>Delivery Address</span>

                  <strong>
                    {selectedOrder.address}
                  </strong>

                  <p>
                    {selectedOrder.area
                      ? `${selectedOrder.area}, `
                      : ""}
                    {selectedOrder.city}

                    {selectedOrder.postalCode
                      ? `, ${selectedOrder.postalCode}`
                      : ""}
                  </p>

                  {selectedOrder.instructions && (
                    <p>
                      <strong>
                        Instructions:
                      </strong>{" "}
                      {selectedOrder.instructions}
                    </p>
                  )}
                </div>
              </div>

              <div className="orders-timeline">
                <div className="orders-section-heading">
                  <div>
                    <span>ORDER TRACKING</span>

                    <h3>
                      {selectedOrder.status ===
                      "Cancelled"
                        ? "Order Cancelled"
                        : "Order Progress"}
                    </h3>
                  </div>
                </div>

                {selectedOrder.status ===
                "Cancelled" ? (
                  <div className="orders-cancelled-state">
                    <div>
                      <X size={22} />
                    </div>

                    <div>
                      <strong>
                        This order was cancelled
                      </strong>

                      <span>
                        Payment status:{" "}
                        {selectedOrder.payment}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="orders-timeline-track">
                    {statusSteps.map(
                      (step, index) => {
                        const Icon =
                          step.icon;

                        const state =
                          getTimelineState(
                            selectedOrder.status,
                            step.status
                          );

                        return (
                          <div
                            className={`orders-timeline-step orders-timeline-step--${state}`}
                            key={step.status}
                          >
                            <div className="orders-timeline-step__marker">
                              <Icon size={17} />
                            </div>

                            <div className="orders-timeline-step__content">
                              <strong>
                                {step.label}
                              </strong>

                              <span>
                                {state ===
                                  "completed" &&
                                  "Completed"}

                                {state ===
                                  "current" &&
                                  "Current status"}

                                {state ===
                                  "upcoming" &&
                                  "Waiting"}
                              </span>
                            </div>

                            {index <
                              statusSteps.length -
                                1 && (
                              <div className="orders-timeline-step__line" />
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </div>

              <div className="orders-items-section">
                <div className="orders-section-heading">
                  <div>
                    <span>ORDER ITEMS</span>

                    <h3>
                      {selectedOrder.items.length}{" "}
                      Items
                    </h3>
                  </div>
                </div>

                <div className="orders-items">
                  {selectedOrder.items.map(
                    (item) => (
                      <div
                        className="orders-item"
                        key={item.id}
                      >
                        <div>
                          <strong>
                            {item.name}
                          </strong>

                          <span>
                            Qty: {item.quantity}
                          </span>
                        </div>

                        <strong>
                          {formatCurrency(
                            item.price *
                              item.quantity
                          )}
                        </strong>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="orders-invoice-total">
                <div>
                  <span>Subtotal</span>

                  <strong>
                    {formatCurrency(
                      selectedOrder.subtotal
                    )}
                  </strong>
                </div>

                <div>
                  <span>Delivery Fee</span>

                  <strong>
                    {formatCurrency(
                      selectedOrder.deliveryFee
                    )}
                  </strong>
                </div>

                {selectedOrder.discount > 0 && (
                  <div>
                    <span>Discount</span>

                    <strong>
                      -
                      {formatCurrency(
                        selectedOrder.discount
                      )}
                    </strong>
                  </div>
                )}

                <div className="orders-invoice-total__grand">
                  <span>Total</span>

                  <strong>
                    {formatCurrency(
                      selectedOrder.total
                    )}
                  </strong>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="orders-address-box">
                  <div>
                    <span>Order Notes</span>

                    <p>
                      {selectedOrder.notes}
                    </p>
                  </div>
                </div>
              )}

              <div className="orders-status-editor">
                <label htmlFor="order-status">
                  Update Order Status
                </label>

                <select
                  id="order-status"
                  value={selectedOrder.status}
                  disabled={
                    updatingOrderId ===
                    selectedOrder.id
                  }
                  onChange={(event) =>
                    void updateOrderStatus(
                      selectedOrder.id,
                      event.target
                        .value as OrderStatus
                    )
                  }
                >
                  <option value="Pending">
                    Pending
                  </option>

                  <option value="Preparing">
                    Preparing
                  </option>

                  <option value="Ready">
                    Ready
                  </option>

                  <option value="Out for Delivery">
                    Out for Delivery
                  </option>

                  <option value="Delivered">
                    Delivered
                  </option>

                  <option value="Cancelled">
                    Cancelled
                  </option>
                </select>
              </div>
            </div>

            <div className="orders-modal__footer">
              <div>
                <span>Pizza Palace</span>

                <small>
                  Thank you for your order.
                </small>
              </div>

              <button
                type="button"
                className="orders-modal__done"
                onClick={() =>
                  setSelectedOrder(null)
                }
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * The API currently returns the order number to the
 * frontend, while PATCH requires the numeric database ID.
 *
 * We keep a small internal lookup map so status updates
 * can use the correct `/orders/<id>/` endpoint.
 */
const orderDatabaseIds = new Map<string, number>();

function getOrderDatabaseId(order: Order): number {
  const id = orderDatabaseIds.get(order.id);

  if (!id) {
    throw new Error(
      "Order database ID is missing."
    );
  }

  return id;
}

const originalMapOrder = mapOrder;

function mapOrderWithDatabaseId(
  order: AdminOrderResponse
): Order {
  const mapped = originalMapOrder(order);

  orderDatabaseIds.set(
    mapped.id,
    order.id
  );

  return mapped;
}

export default Orders;