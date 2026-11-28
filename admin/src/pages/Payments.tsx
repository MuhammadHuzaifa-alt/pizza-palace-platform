import {
  Banknote,
  CreditCard,
  Eye,
  Landmark,
  Search,
  Smartphone,
  WalletCards,
  X,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import "../styles/payments.css";

type PaymentMethod =
  | "cash_on_delivery"
  | "card"
  | "jazzcash"
  | "easypaisa"
  | "online"
  | "bank_transfer"
  | string;

type PaymentStatus =
  | "paid"
  | "pending"
  | "failed"
  | "refunded";

interface PaymentApi {
  id: number;
  order: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  payment_method: PaymentMethod;
  status: PaymentStatus;
  amount: string;
  transaction_id: string | null;
  gateway: string;
  paid_at: string | null;
  failure_reason: string;
  created_at: string;
  updated_at: string;
}

interface Payment {
  id: string;
  numericId: number;
  orderId: string;
  orderDatabaseId: number;
  customer: string;
  email: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  refundAmount: number;
  transactionId: string;
  gateway: string;
  failureReason: string;
  paidAt: string | null;
  date: string;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getMethodLabel(method: PaymentMethod) {
  switch (method) {
    case "cash_on_delivery":
      return "Cash on Delivery";

    case "card":
      return "Card";

    case "jazzcash":
      return "JazzCash";

    case "easypaisa":
      return "Easypaisa";

    case "online":
      return "Online";

    case "bank_transfer":
      return "Bank Transfer";

    default:
      return method
        ? method
            .replace(/_/g, " ")
            .replace(/\b\w/g, (letter) =>
              letter.toUpperCase()
            )
        : "Unknown";
  }
}

function getMethodIcon(method: PaymentMethod) {
  switch (method) {
    case "card":
      return CreditCard;

    case "jazzcash":
      return Smartphone;

    case "easypaisa":
    case "online":
      return WalletCards;

    case "bank_transfer":
      return Landmark;

    case "cash_on_delivery":
    default:
      return Banknote;
  }
}

function getStatusLabel(status: PaymentStatus) {
  switch (status) {
    case "paid":
      return "Paid";

    case "pending":
      return "Pending";

    case "failed":
      return "Failed";

    case "refunded":
      return "Refunded";

    default:
      return status;
  }
}

function mapPayment(payment: PaymentApi): Payment {
  const amount = Number(payment.amount) || 0;

  return {
    id: `PAY-${payment.id}`,
    numericId: payment.id,
    orderId: payment.order_number,
    orderDatabaseId: payment.order,
    customer:
      payment.customer_name || "Unknown Customer",
    email: payment.customer_email || "—",
    method: payment.payment_method,
    status: payment.status,
    amount,
    refundAmount:
      payment.status === "refunded"
        ? amount
        : 0,
    transactionId:
      payment.transaction_id || "—",
    gateway: payment.gateway || "—",
    failureReason:
      payment.failure_reason || "",
    paidAt: payment.paid_at,
    date: payment.created_at,
  };
}

function Payments() {
  const { accessToken } = useAdminAuth();

  const [payments, setPayments] =
    useState<Payment[]>([]);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | PaymentStatus>("All");

  const [methodFilter, setMethodFilter] =
    useState<"All" | PaymentMethod>("All");

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [updatingPaymentId, setUpdatingPaymentId] =
    useState<number | null>(null);

  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    if (!accessToken) {
      setError(
        "Admin authentication token is not available."
      );

      setIsLoading(false);

      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await adminRequest<
        PaymentApi[]
      >("/payments/", {
        method: "GET",
        token: accessToken,
      });

      setPayments(data.map(mapPayment));
    } catch (requestError) {
      console.error(
        "Failed to load payments:",
        requestError
      );

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to load payments."
      );
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
     void loadPayments();
  }, [accessToken, loadPayments]);

  const markPaymentAsPaid = useCallback(
    async (payment: Payment) => {
      if (
        payment.status !== "pending" ||
        payment.method !== "cash_on_delivery"
      ) {
        return;
      }

      const confirmed = window.confirm(
        `Mark payment ${payment.id} for order ${payment.orderId} as paid?`
      );

      if (!confirmed) {
        return;
      }

      if (!accessToken) {
        setError(
          "Admin authentication token is not available."
        );

        return;
      }

      setUpdatingPaymentId(
        payment.numericId
      );

      setError("");

      try {
        const updatedPayment =
          await adminRequest<PaymentApi>(
            `/payments/${payment.numericId}/`,
            {
              method: "PATCH",
              token: accessToken,
              body: JSON.stringify({
                status: "paid",
              }),
            }
          );

        const mappedPayment =
          mapPayment(updatedPayment);

        setPayments((currentPayments) =>
          currentPayments.map(
            (currentPayment) =>
              currentPayment.numericId ===
              payment.numericId
                ? mappedPayment
                : currentPayment
          )
        );

        setSelectedPayment(
          mappedPayment
        );
      } catch (requestError) {
        console.error(
          "Failed to mark payment as paid:",
          requestError
        );

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to mark payment as paid."
        );
      } finally {
        setUpdatingPaymentId(null);
      }
    },
    [accessToken]
  );

  const filteredPayments = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !normalizedSearch ||
        payment.id
          .toLowerCase()
          .includes(normalizedSearch) ||
        payment.orderId
          .toLowerCase()
          .includes(normalizedSearch) ||
        payment.customer
          .toLowerCase()
          .includes(normalizedSearch) ||
        payment.email
          .toLowerCase()
          .includes(normalizedSearch) ||
        payment.transactionId
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "All" ||
        payment.status === statusFilter;

      const matchesMethod =
        methodFilter === "All" ||
        payment.method === methodFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesMethod
      );
    });
  }, [
    payments,
    search,
    statusFilter,
    methodFilter,
  ]);

  const totalPayments = payments.length;

  const paidAmount = payments
    .filter(
      (payment) => payment.status === "paid"
    )
    .reduce(
      (total, payment) =>
        total + payment.amount,
      0
    );

  const pendingAmount = payments
    .filter(
      (payment) => payment.status === "pending"
    )
    .reduce(
      (total, payment) =>
        total + payment.amount,
      0
    );

  const refundedAmount = payments.reduce(
    (total, payment) =>
      total + payment.refundAmount,
    0
  );

  const failedPayments = payments.filter(
    (payment) =>
      payment.status === "failed"
  ).length;

  return (
    <section className="payments-page">
      <div className="admin-page-header">
        <div>
          <p className="admin-page-header__eyebrow">
            Finance
          </p>

          <h1>Payments</h1>

          <p>
            Monitor customer payments, transactions
            and refunds.
          </p>
        </div>
      </div>

      <div className="payments-stats">
        <div className="payments-stat">
          <div className="payments-stat__icon payments-stat__icon--red">
            <CreditCard size={20} />
          </div>

          <div>
            <span>Total Payments</span>

            <strong>
              {totalPayments}
            </strong>

            <small>All transactions</small>
          </div>
        </div>

        <div className="payments-stat">
          <div className="payments-stat__icon payments-stat__icon--green">
            <Banknote size={20} />
          </div>

          <div>
            <span>Paid Amount</span>

            <strong>
              {formatCurrency(paidAmount)}
            </strong>

            <small>
              Successful payments
            </small>
          </div>
        </div>

        <div className="payments-stat">
          <div className="payments-stat__icon payments-stat__icon--orange">
            <WalletCards size={20} />
          </div>

          <div>
            <span>Pending Amount</span>

            <strong>
              {formatCurrency(
                pendingAmount
              )}
            </strong>

            <small>
              Awaiting payment
            </small>
          </div>
        </div>

        <div className="payments-stat">
          <div className="payments-stat__icon payments-stat__icon--purple">
            <Banknote size={20} />
          </div>

          <div>
            <span>Refunded</span>

            <strong>
              {formatCurrency(
                refundedAmount
              )}
            </strong>

            <small>
              {failedPayments} failed payment
              {failedPayments !== 1
                ? "s"
                : ""}
            </small>
          </div>
        </div>
      </div>

      <div className="payments-toolbar">
        <div className="payments-search">
          <Search size={17} />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Search payment, order, customer or transaction..."
          />
        </div>

        <div className="payments-filters">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | "All"
                  | PaymentStatus
              )
            }
          >
            <option value="All">
              All Statuses
            </option>

            <option value="paid">
              Paid
            </option>

            <option value="pending">
              Pending
            </option>

            <option value="failed">
              Failed
            </option>

            <option value="refunded">
              Refunded
            </option>
          </select>

          <select
            value={methodFilter}
            onChange={(event) =>
              setMethodFilter(
                event.target.value as
                  | "All"
                  | PaymentMethod
              )
            }
          >
            <option value="All">
              All Methods
            </option>

            <option value="cash_on_delivery">
              Cash on Delivery
            </option>

            <option value="card">
              Card
            </option>

            <option value="jazzcash">
              JazzCash
            </option>

            <option value="easypaisa">
              Easypaisa
            </option>

            <option value="bank_transfer">
              Bank Transfer
            </option>

            <option value="online">
              Online
            </option>
          </select>
        </div>
      </div>

      <div className="payments-table-card">
        <div className="payments-table-wrapper">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Payment</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      textAlign: "center",
                      padding: "50px 20px",
                    }}
                  >
                    Loading payments...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      textAlign: "center",
                      padding: "50px 20px",
                    }}
                  >
                    <div className="payments-empty">
                      <CreditCard size={32} />

                      <h3>
                        Unable to load payments
                      </h3>

                      <p>{error}</p>

                      <button
                        type="button"
                        className="payment-view-button"
                        onClick={() =>
                          void loadPayments()
                        }
                        style={{
                          marginTop: "12px",
                        }}
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPayments.map(
                  (payment) => {
                    const MethodIcon =
                      getMethodIcon(
                        payment.method
                      );

                    const isUpdating =
                      updatingPaymentId ===
                      payment.numericId;

                    const canMarkAsPaid =
                      payment.status ===
                        "pending" &&
                      payment.method ===
                        "cash_on_delivery";

                    return (
                      <tr
                        key={payment.numericId}
                      >
                        <td>
                          <div className="payment-id">
                            <div className="payment-id__icon">
                              <MethodIcon
                                size={16}
                              />
                            </div>

                            <div>
                              <strong>
                                {payment.id}
                              </strong>

                              <span>
                                {
                                  payment.transactionId
                                }
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="payment-order-id">
                            {payment.orderId}
                          </span>
                        </td>

                        <td>
                          <div className="payment-customer">
                            <strong>
                              {
                                payment.customer
                              }
                            </strong>

                            <span>
                              {payment.email}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className="payment-method">
                            {getMethodLabel(
                              payment.method
                            )}
                          </span>
                        </td>

                        <td>
                          <strong className="payment-amount">
                            {formatCurrency(
                              payment.amount
                            )}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`payment-status payment-status--${payment.status}`}
                          >
                            {getStatusLabel(
                              payment.status
                            )}
                          </span>
                        </td>

                        <td>
                          <span className="payment-date">
                            {formatDate(
                              payment.date
                            )}
                          </span>
                        </td>

                        <td>
                          <div className="payment-actions">
                            <button
                              type="button"
                              className="payment-view-button"
                              onClick={() =>
                                setSelectedPayment(
                                  payment
                                )
                              }
                            >
                              <Eye size={15} />
                              View
                            </button>

                            {canMarkAsPaid && (
                              <button
                                type="button"
                                className="payment-mark-paid-button"
                                disabled={
                                  isUpdating
                                }
                                onClick={() =>
                                  void markPaymentAsPaid(
                                    payment
                                  )
                                }
                              >
                                {isUpdating
                                  ? "Updating..."
                                  : "Mark Paid"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )
              )}
            </tbody>
          </table>
        </div>

        {!isLoading &&
          !error &&
          filteredPayments.length === 0 && (
            <div className="payments-empty">
              <CreditCard size={32} />

              <h3>
                No payments found
              </h3>

              <p>
                Try changing your search
                or filters.
              </p>
            </div>
          )}
      </div>

      {selectedPayment && (
        <div
          className="payment-modal-backdrop"
          onMouseDown={() =>
            setSelectedPayment(null)
          }
        >
          <div
            className="payment-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="payment-modal__header">
              <div>
                <p>
                  Payment Details
                </p>

                <h2>
                  {selectedPayment.id}
                </h2>
              </div>

              <button
                type="button"
                className="payment-modal__close"
                onClick={() =>
                  setSelectedPayment(null)
                }
                aria-label="Close payment details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="payment-modal__body">
              <div className="payment-detail-highlight">
                <div>
                  <span>
                    Payment Amount
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedPayment.amount
                    )}
                  </strong>
                </div>

                <span
                  className={`payment-status payment-status--${selectedPayment.status}`}
                >
                  {getStatusLabel(
                    selectedPayment.status
                  )}
                </span>
              </div>

              <div className="payment-detail-grid">
                <div>
                  <span>
                    Order ID
                  </span>

                  <strong>
                    {selectedPayment.orderId}
                  </strong>
                </div>

                <div>
                  <span>
                    Customer
                  </span>

                  <strong>
                    {selectedPayment.customer}
                  </strong>
                </div>

                <div>
                  <span>
                    Customer Email
                  </span>

                  <strong>
                    {selectedPayment.email}
                  </strong>
                </div>

                <div>
                  <span>
                    Payment Method
                  </span>

                  <strong>
                    {getMethodLabel(
                      selectedPayment.method
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Transaction ID
                  </span>

                  <strong>
                    {
                      selectedPayment.transactionId
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Gateway
                  </span>

                  <strong>
                    {selectedPayment.gateway}
                  </strong>
                </div>

                <div>
                  <span>
                    Payment Date
                  </span>

                  <strong>
                    {formatDate(
                      selectedPayment.date
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Paid At
                  </span>

                  <strong>
                    {formatDate(
                      selectedPayment.paidAt
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Refund Amount
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedPayment.refundAmount
                    )}
                  </strong>
                </div>

                {selectedPayment.failureReason && (
                  <div>
                    <span>
                      Failure Reason
                    </span>

                    <strong>
                      {
                        selectedPayment.failureReason
                      }
                    </strong>
                  </div>
                )}
              </div>
            </div>

            <div className="payment-modal__footer">
              {selectedPayment.status ===
                "pending" &&
                selectedPayment.method ===
                  "cash_on_delivery" && (
                  <button
                    type="button"
                    className="payment-mark-paid-button"
                    disabled={
                      updatingPaymentId ===
                      selectedPayment.numericId
                    }
                    onClick={() =>
                      void markPaymentAsPaid(
                        selectedPayment
                      )
                    }
                  >
                    {updatingPaymentId ===
                    selectedPayment.numericId
                      ? "Updating..."
                      : "Mark as Paid"}
                  </button>
                )}

              <button
                type="button"
                onClick={() =>
                  setSelectedPayment(null)
                }
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Payments;