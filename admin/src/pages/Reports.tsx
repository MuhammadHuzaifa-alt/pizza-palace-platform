import {
  BarChart3,
  CheckCircle2,
  Clock3,
  CreditCard,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/reports.css";

type ReportSummary = {
  order_count: number;
  total_revenue: string | number;
  average_order_value: string | number;
  customer_count: number;
  total_customers: number;
  active_customers: number;
  total_menu_items: number;
};

type StatusBreakdown = {
  status: string;
  count: number;
};

type PaymentMethodBreakdown = {
  payment_method: string;
  count: number;
};

type PaymentStatusBreakdown = {
  payment_status: string;
  count: number;
};

type PaymentFinancialSummary = {
  status: string;
  amount: string | number;
  orders: number;
};

type DailySale = {
  date: string;
  revenue: string | number;
  orders: number;
};

type TopItem = {
  menu_item_id: number;
  name: string;
  category: string;
  quantity: number;
  revenue: string | number;
};

type CategoryPerformance = {
  category_id: number;
  name: string;
  items: number;
  orders: number;
  revenue: string | number;
};

type ReportsApiResponse = {
  filters: {
    start_date: string | null;
    end_date: string | null;
  };
  summary: ReportSummary;
  status_breakdown: StatusBreakdown[];
  payment_method_breakdown: PaymentMethodBreakdown[];
  payment_status_breakdown: PaymentStatusBreakdown[];
  payment_financial_summary: PaymentFinancialSummary[];
  daily_sales: DailySale[];
  top_items: TopItem[];
  category_performance: CategoryPerformance[];
};

type ReportingPeriod =
  | "7"
  | "30"
  | "90"
  | "365";

function formatCurrency(
  value: string | number
): string {
  const amount = Number(value) || 0;

  return `Rs. ${Math.round(
    amount
  ).toLocaleString()}`;
}

function formatCompactCurrency(
  value: string | number
): string {
  const amount = Number(value) || 0;

  if (amount >= 1000000) {
    return `Rs. ${(amount / 1000000).toFixed(
      1
    )}M`;
  }

  if (amount >= 1000) {
    return `Rs. ${(amount / 1000).toFixed(
      1
    )}k`;
  }

  return formatCurrency(amount);
}

function formatPaymentMethod(
  value: string
): string {
  const labels: Record<string, string> = {
    cash_on_delivery: "Cash on Delivery",
    card: "Card",
    online: "Online",
  };

  return (
    labels[value] ||
    value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      )
  );
}

function formatDateLabel(
  date: string
): string {
  const parsed = new Date(
    `${date}T00:00:00`
  );

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString(
    "en-US",
    {
      weekday: "short",
    }
  );
}

function getDateRange(
  period: ReportingPeriod
): {
  start_date: string;
  end_date: string;
} {
  const end = new Date();

  const start = new Date(end);

  const days =
    period === "7"
      ? 6
      : period === "30"
        ? 29
        : period === "90"
          ? 89
          : 364;

  start.setDate(
    start.getDate() - days
  );

  const toApiDate = (
    date: Date
  ) =>
    `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;

  return {
    start_date: toApiDate(start),
    end_date: toApiDate(end),
  };
}

function Reports() {
  const { accessToken } =
    useAdminAuth();

  const [period, setPeriod] =
    useState<ReportingPeriod>("7");

  const [report, setReport] =
    useState<ReportsApiResponse | null>(
      null
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadReports =
    useCallback(async () => {
      if (!accessToken) {
        setReport(null);
        setError(
          "Admin authentication token was not found."
        );
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const range =
          getDateRange(period);

        const params =
          new URLSearchParams({
            start_date:
              range.start_date,
            end_date:
              range.end_date,
          });

        const response =
          await adminRequest<ReportsApiResponse>(
            `/reports/?${params.toString()}`,
            {
              method: "GET",
              token: accessToken,
            }
          );

        setReport(response);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load reports."
        );
      } finally {
        setIsLoading(false);
      }
    }, [accessToken, period]);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
     void loadReports();
  }, [
    accessToken,
    loadReports,
  ]);

  const summary = report?.summary;

  const paidFinancial = useMemo(
    () =>
      report?.payment_financial_summary.find(
        (item) =>
          item.status === "paid"
      ),
    [report]
  );

  const pendingFinancial = useMemo(
    () =>
      report?.payment_financial_summary.find(
        (item) =>
          item.status === "pending"
      ),
    [report]
  );

  const refundedFinancial = useMemo(
    () =>
      report?.payment_financial_summary.find(
        (item) =>
          item.status === "refunded"
      ),
    [report]
  );

  const paidOrders =
    paidFinancial?.orders || 0;

  const pendingOrders =
    pendingFinancial?.orders || 0;

  const refundedOrders =
    refundedFinancial?.orders || 0;

  const totalRevenue =
    Number(
      summary?.total_revenue
    ) || 0;

  const averageOrderValue =
    Number(
      summary?.average_order_value
    ) || 0;

  const pendingAmount =
    Number(
      pendingFinancial?.amount
    ) || 0;

  const refundedAmount =
    Number(
      refundedFinancial?.amount
    ) || 0;

  const deliveredOrders =
    report?.status_breakdown.find(
      (item) =>
        item.status === "delivered"
    )?.count || 0;

  const preparingOrders =
    report?.status_breakdown.find(
      (item) =>
        item.status === "preparing"
    )?.count || 0;

  const outForDeliveryOrders =
    report?.status_breakdown.find(
      (item) =>
        item.status ===
        "out_for_delivery"
    )?.count || 0;

  const cancelledOrders =
    report?.status_breakdown.find(
      (item) =>
        item.status === "cancelled"
    )?.count || 0;

  const completionRate =
    (summary?.order_count || 0) > 0
      ? (deliveredOrders /
          summary!.order_count) *
        100
      : 0;

  const orderStatuses = [
    {
      label: "Delivered",
      count: deliveredOrders,
      className:
        "reports-bar--success",
    },
    {
      label: "Preparing",
      count: preparingOrders,
      className:
        "reports-bar--info",
    },
    {
      label: "Out for Delivery",
      count:
        outForDeliveryOrders,
      className:
        "reports-bar--purple",
    },
    {
      label: "Cancelled",
      count: cancelledOrders,
      className:
        "reports-bar--danger",
    },
  ];

  const maxStatusCount =
    Math.max(
      ...orderStatuses.map(
        (item) => item.count
      ),
      1
    );

  const paymentMethods =
    report?.payment_method_breakdown.map(
      (method) => ({
        label: formatPaymentMethod(
          method.payment_method
        ),
        count: method.count,
      })
    ) || [];

  const maxPaymentCount =
    Math.max(
      ...paymentMethods.map(
        (item) => item.count
      ),
      1
    );

  const dailySales =
    report?.daily_sales || [];

  const maxDailyRevenue =
    Math.max(
      ...dailySales.map(
        (item) =>
          Number(item.revenue) || 0
      ),
      1
    );

  const topItems =
    report?.top_items || [];

  const maxTopItemQuantity =
    Math.max(
      ...topItems.map(
        (item) => item.quantity
      ),
      1
    );

  const categoryPerformance =
    report?.category_performance ||
    [];

  if (isLoading) {
    return (
      <section className="admin-page reports-page">
        <div className="reports-loading">
          <div className="reports-loading-spinner" />

          <strong>
            Loading reports...
          </strong>

          <span>
            Fetching real restaurant
            data.
          </span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="admin-page reports-page">
        <div className="reports-error">
          <XCircle size={22} />

          <div>
            <strong>
              Unable to load reports
            </strong>

            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              void loadReports()
            }
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-page reports-page">
      <div className="reports-page-header">
        <div>
          <p className="reports-eyebrow">
            Business Intelligence
          </p>

          <h1>
            Reports & Analytics
          </h1>

          <p>
            Track restaurant performance,
            revenue, orders, customers
            and product trends.
          </p>
        </div>

        <div className="reports-period">
          <span>
            Reporting Period
          </span>

          <select
            value={period}
            onChange={(event) =>
              setPeriod(
                event.target
                  .value as ReportingPeriod
              )
            }
          >
            <option value="7">
              Last 7 Days
            </option>

            <option value="30">
              Last 30 Days
            </option>

            <option value="90">
              Last 90 Days
            </option>

            <option value="365">
              This Year
            </option>
          </select>
        </div>
      </div>

      <div className="reports-stats">
        <div className="reports-stat-card">
          <div className="reports-stat-icon reports-stat-icon--red">
            <DollarSign size={19} />
          </div>

          <div>
            <span>
              Total Revenue
            </span>

            <strong>
              {formatCurrency(
                totalRevenue
              )}
            </strong>

            <small>
              From non-cancelled orders
            </small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon reports-stat-icon--blue">
            <ShoppingBag size={19} />
          </div>

          <div>
            <span>
              Total Orders
            </span>

            <strong>
              {summary?.order_count ||
                0}
            </strong>

            <small>
              Non-cancelled orders
            </small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon reports-stat-icon--green">
            <TrendingUp size={19} />
          </div>

          <div>
            <span>
              Average Order
            </span>

            <strong>
              {formatCurrency(
                averageOrderValue
              )}
            </strong>

            <small>
              Average order value
            </small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon reports-stat-icon--purple">
            <Users size={19} />
          </div>

          <div>
            <span>
              Active Customers
            </span>

            <strong>
              {summary?.active_customers ||
                0}
            </strong>

            <small>
              Registered active users
            </small>
          </div>
        </div>
      </div>

      <div className="reports-grid reports-grid--top">
        <div className="reports-card reports-revenue-card">
          <div className="reports-card-header">
            <div>
              <span>
                Revenue Overview
              </span>

              <h2>
                Daily Revenue
              </h2>
            </div>

            <div className="reports-card-total">
              {formatCurrency(
                totalRevenue
              )}
            </div>
          </div>

          {dailySales.length ===
          0 ? (
            <div className="reports-empty-chart">
              No sales data for this
              period.
            </div>
          ) : (
            <div className="reports-chart">
              {dailySales.map(
                (item) => {
                  const revenue =
                    Number(
                      item.revenue
                    ) || 0;

                  const height =
                    (revenue /
                      maxDailyRevenue) *
                    100;

                  return (
                    <div
                      className="reports-chart-column"
                      key={item.date}
                    >
                      <span className="reports-chart-value">
                        {formatCompactCurrency(
                          revenue
                        ).replace(
                          "Rs. ",
                          ""
                        )}
                      </span>

                      <div className="reports-chart-track">
                        <div
                          className="reports-chart-bar"
                          style={{
                            height: `${height}%`,
                          }}
                        />
                      </div>

                      <span className="reports-chart-label">
                        {formatDateLabel(
                          item.date
                        )}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>

        <div className="reports-card">
          <div className="reports-card-header">
            <div>
              <span>
                Order Performance
              </span>

              <h2>
                Order Status
              </h2>
            </div>

            <BarChart3 size={20} />
          </div>

          <div className="reports-status-list">
            {orderStatuses.map(
              (item) => {
                const width =
                  (item.count /
                    maxStatusCount) *
                  100;

                return (
                  <div
                    className="reports-status-item"
                    key={item.label}
                  >
                    <div className="reports-status-meta">
                      <span>
                        {item.label}
                      </span>

                      <strong>
                        {item.count}
                      </strong>
                    </div>

                    <div className="reports-status-track">
                      <div
                        className={`reports-bar ${item.className}`}
                        style={{
                          width: `${width}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>

          <div className="reports-completion">
            <CheckCircle2 size={17} />

            <span>
              Completion rate
            </span>

            <strong>
              {completionRate.toFixed(
                0
              )}
              %
            </strong>
          </div>
        </div>
      </div>

      <div className="reports-grid reports-grid--middle">
        <div className="reports-card">
          <div className="reports-card-header">
            <div>
              <span>
                Payments
              </span>

              <h2>
                Payment Methods
              </h2>
            </div>

            <CreditCard size={20} />
          </div>

          {paymentMethods.length ===
          0 ? (
            <div className="reports-empty-state">
              No payment data for
              this period.
            </div>
          ) : (
            <div className="reports-payment-list">
              {paymentMethods.map(
                (method) => {
                  const width =
                    (method.count /
                      maxPaymentCount) *
                    100;

                  return (
                    <div
                      className="reports-payment-item"
                      key={method.label}
                    >
                      <div className="reports-payment-meta">
                        <span>
                          {
                            method.label
                          }
                        </span>

                        <strong>
                          {
                            method.count
                          }
                        </strong>
                      </div>

                      <div className="reports-payment-track">
                        <div
                          className="reports-payment-bar"
                          style={{
                            width: `${width}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>

        <div className="reports-card">
          <div className="reports-card-header">
            <div>
              <span>
                Financial Summary
              </span>

              <h2>
                Payment Status
              </h2>
            </div>
          </div>

          <div className="reports-financial-list">
            <div className="reports-financial-item">
              <div>
                <CheckCircle2 size={18} />

                <span>
                  Paid
                </span>
              </div>

              <strong>
                {formatCurrency(
                  paidFinancial?.amount ||
                    0
                )}
              </strong>
            </div>

            <div className="reports-financial-item">
              <div>
                <Clock3 size={18} />

                <span>
                  Pending
                </span>
              </div>

              <strong>
                {formatCurrency(
                  pendingAmount
                )}
              </strong>
            </div>

            <div className="reports-financial-item">
              <div>
                <XCircle size={18} />

                <span>
                  Refunded
                </span>
              </div>

              <strong>
                {formatCurrency(
                  refundedAmount
                )}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="reports-card">
        <div className="reports-card-header">
          <div>
            <span>
              Product Performance
            </span>

            <h2>
              Top Selling Items
            </h2>
          </div>

          <ShoppingBag size={20} />
        </div>

        {topItems.length ===
        0 ? (
          <div className="reports-empty-state">
            No product sales for
            this period.
          </div>
        ) : (
          <div className="reports-products">
            {topItems.map(
              (item, index) => {
                const width =
                  (item.quantity /
                    maxTopItemQuantity) *
                  100;

                return (
                  <div
                    className="reports-product-row"
                    key={`${item.menu_item_id}-${item.name}`}
                  >
                    <div className="reports-product-rank">
                      {String(
                        index + 1
                      ).padStart(
                        2,
                        "0"
                      )}
                    </div>

                    <div className="reports-product-info">
                      <div>
                        <strong>
                          {item.name}
                        </strong>

                        <span>
                          {
                            item.category
                          }
                        </span>
                      </div>

                      <div className="reports-product-progress">
                        <div className="reports-product-track">
                          <div
                            className="reports-product-bar"
                            style={{
                              width: `${width}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="reports-product-quantity">
                      <strong>
                        {
                          item.quantity
                        }
                      </strong>

                      <span>
                        sold
                      </span>
                    </div>

                    <div className="reports-product-revenue">
                      {formatCurrency(
                        item.revenue
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </div>

      <div className="reports-card reports-category-card">
        <div className="reports-card-header">
          <div>
            <span>
              Menu Performance
            </span>

            <h2>
              Category Performance
            </h2>
          </div>
        </div>

        {categoryPerformance.length ===
        0 ? (
          <div className="reports-empty-state">
            No category data
            available.
          </div>
        ) : (
          <div className="reports-category-grid">
            {categoryPerformance.map(
              (category) => (
                <div
                  className="reports-category-item"
                  key={
                    category.category_id
                  }
                >
                  <div className="reports-category-top">
                    <div>
                      <strong>
                        {
                          category.name
                        }
                      </strong>

                      <span>
                        {
                          category.items
                        }{" "}
                        menu{" "}
                        {category.items ===
                        1
                          ? "item"
                          : "items"}
                      </span>
                    </div>

                    <BarChart3
                      size={18}
                    />
                  </div>

                  <div className="reports-category-metrics">
                    <div>
                      <span>
                        Orders
                      </span>

                      <strong>
                        {
                          category.orders
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        Revenue
                      </span>

                      <strong>
                        {formatCompactCurrency(
                          category.revenue
                        )}
                      </strong>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>

      <div className="reports-summary-grid">
        <div className="reports-summary-item">
          <span>
            Paid Orders
          </span>

          <strong>
            {paidOrders}
          </strong>
        </div>

        <div className="reports-summary-item">
          <span>
            Pending Payments
          </span>

          <strong>
            {pendingOrders}
          </strong>
        </div>

        <div className="reports-summary-item">
          <span>
            Refunded Orders
          </span>

          <strong>
            {refundedOrders}
          </strong>
        </div>

        <div className="reports-summary-item">
          <span>
            Menu Items
          </span>

          <strong>
            {summary?.total_menu_items ||
              0}
          </strong>
        </div>
      </div>
    </section>
  );
}

export default Reports;