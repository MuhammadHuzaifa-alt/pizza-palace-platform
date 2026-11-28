import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import "../styles/delivery.css";

type DeliveryStatus =
  | "ready"
  | "out_for_delivery"
  | "delivered";

type RiderStatus =
  | "Available"
  | "On Delivery"
  | "Offline";

type EditableRiderStatus =
  | "Available"
  | "Offline";

type RiderVehicle =
  | "Bike"
  | "Car"
  | "Van";

interface DeliveryOrder {
  id: number;
  order_number: string;

  customer_name: string;
  customer_email: string;
  customer_phone: string;

  delivery_full_name: string;
  delivery_phone: string;
  delivery_address: string;
  delivery_area: string;
  delivery_city: string;
  delivery_postal_code: string;
  delivery_instructions: string;

  rider: number | null;
  rider_name: string;
  rider_phone: string;
  rider_vehicle: string;

  status: DeliveryStatus;
  payment_status: string;
  payment_method: string;

  total_amount: number;
  notes: string;

  created_at: string;
  updated_at: string;
}

interface Rider {
  id: number;
  name: string;
  phone: string;
  vehicle: RiderVehicle;
  vehicleNumber: string;
  status: RiderStatus;
  is_active: boolean;
  deliveries: number;
  joinedDate: string;
}

interface RiderForm {
  name: string;
  phone: string;
  vehicle: RiderVehicle;
  vehicleNumber: string;
  status: EditableRiderStatus;
}

interface DeliveryResponse {
  results?: DeliveryOrder[];
}

interface RiderApiResponse {
  results?: RiderApi[];
}

interface RiderApi {
  id: number;
  name: string;
  phone: string;
  vehicle: "bike" | "car" | "van";
  vehicle_number: string;
  status: "available" | "on_delivery" | "offline";
  is_active: boolean;
  deliveries: number;
  joined_date: string;
  created_at: string;
  updated_at: string;
}

const emptyRiderForm: RiderForm = {
  name: "",
  phone: "",
  vehicle: "Bike",
  vehicleNumber: "",
  status: "Available",
};

/* =========================================================
   Rider API mappings
========================================================= */

function vehicleFromApi(
  vehicle: RiderApi["vehicle"]
): RiderVehicle {
  switch (vehicle) {
    case "car":
      return "Car";

    case "van":
      return "Van";

    case "bike":
    default:
      return "Bike";
  }
}

function vehicleToApi(
  vehicle: RiderVehicle
): RiderApi["vehicle"] {
  switch (vehicle) {
    case "Car":
      return "car";

    case "Van":
      return "van";

    case "Bike":
    default:
      return "bike";
  }
}

function statusFromApi(
  status: RiderApi["status"]
): RiderStatus {
  switch (status) {
    case "on_delivery":
      return "On Delivery";

    case "offline":
      return "Offline";

    case "available":
    default:
      return "Available";
  }
}

function statusToApi(
  status: EditableRiderStatus
): RiderApi["status"] {
  switch (status) {
    case "Offline":
      return "offline";

    case "Available":
    default:
      return "available";
  }
}

function normalizeRider(
  rider: RiderApi
): Rider {
  return {
    id: rider.id,
    name: rider.name,
    phone: rider.phone,
    vehicle: vehicleFromApi(
      rider.vehicle
    ),
    vehicleNumber:
      rider.vehicle_number || "",
    status: statusFromApi(rider.status),
    is_active: rider.is_active,
    deliveries: rider.deliveries || 0,
    joinedDate:
      rider.joined_date ||
      rider.created_at,
  };
}

/* =========================================================
   Delivery helpers
========================================================= */

function formatStatus(
  status: DeliveryStatus
): string {
  switch (status) {
    case "ready":
      return "Ready";

    case "out_for_delivery":
      return "Out for Delivery";

    case "delivered":
      return "Delivered";

    default:
      return status;
  }
}

function getStatusClass(
  status: DeliveryStatus
): string {
  switch (status) {
    case "ready":
      return "status-ready";

    case "out_for_delivery":
      return "status-out-for-delivery";

    case "delivered":
      return "status-delivered";

    default:
      return "";
  }
}

function formatCurrency(
  value: number
): string {
  return `Rs ${Number(
    value || 0
  ).toLocaleString()}`;
}

function formatDate(
  date: string
): string {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString(
    "en-PK",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
}

function getDeliveryAddress(
  order: DeliveryOrder
): string {
  const parts = [
    order.delivery_address,
    order.delivery_area,
    order.delivery_city,
  ].filter(Boolean);

  return (
    parts.join(", ") ||
    "No delivery address"
  );
}

function getDeliveryResponseData(
  response:
    | DeliveryResponse
    | DeliveryOrder[]
): DeliveryOrder[] {
  if (Array.isArray(response)) {
    return response;
  }

  return response?.results || [];
}

function getRiderResponseData(
  response:
    | RiderApiResponse
    | RiderApi[]
): RiderApi[] {
  if (Array.isArray(response)) {
    return response;
  }

  return response?.results || [];
}

export default function Delivery() {
  const {
    isAuthenticated,
    accessToken,
  } = useAdminAuth();

  const [activeTab, setActiveTab] =
    useState<
      "deliveries" | "riders"
    >("deliveries");

  const [deliveries, setDeliveries] =
    useState<DeliveryOrder[]>([]);

  const [riders, setRiders] =
    useState<Rider[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [ridersLoading, setRidersLoading] =
    useState(false);

  const [
    updatingOrderId,
    setUpdatingOrderId,
  ] = useState<number | null>(null);

  const [
    assigningRiderOrderId,
    setAssigningRiderOrderId,
  ] = useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [riderError, setRiderError] =
    useState("");

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<
      "all" | DeliveryStatus
    >("all");

  const [
    showRiderModal,
    setShowRiderModal,
  ] = useState(false);

  const [
    showRiderDetails,
    setShowRiderDetails,
  ] = useState(false);

  const [
    editingRider,
    setEditingRider,
  ] = useState<Rider | null>(null);

  const [
    selectedRider,
    setSelectedRider,
  ] = useState<Rider | null>(null);

  const [riderForm, setRiderForm] =
    useState<RiderForm>(
      emptyRiderForm
    );

  /* =========================================================
     DELIVERY API
  ========================================================= */

  const fetchDeliveries =
    useCallback(async () => {
      if (
        !accessToken ||
        !isAuthenticated
      ) {
        return;
      }

      try {
        setLoading(true);
        setError("");

        const queryParams =
          new URLSearchParams();

        if (statusFilter !== "all") {
          queryParams.set(
            "status",
            statusFilter
          );
        }

        if (searchTerm.trim()) {
          queryParams.set(
            "search",
            searchTerm.trim()
          );
        }

        const query =
          queryParams.toString();

        const response =
          await adminRequest<
            DeliveryResponse |
              DeliveryOrder[]
          >(
            `/delivery/${
              query ? `?${query}` : ""
            }`,
            {
              method: "GET",
              token: accessToken,
            }
          );

        setDeliveries(
          getDeliveryResponseData(
            response
          )
        );
      } catch (err) {
        console.error(
          "Failed to fetch delivery orders:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load delivery orders."
        );
      } finally {
        setLoading(false);
      }
    }, [
      accessToken,
      isAuthenticated,
      searchTerm,
      statusFilter,
    ]);

  /* =========================================================
     RIDER API
  ========================================================= */

  const fetchRiders =
    useCallback(async () => {
      if (
        !accessToken ||
        !isAuthenticated
      ) {
        return;
      }

      try {
        setRidersLoading(true);
        setRiderError("");

        const response =
          await adminRequest<
            RiderApiResponse |
              RiderApi[]
          >(
            "/delivery/riders/",
            {
              method: "GET",
              token: accessToken,
            }
          );

        const riderData =
          getRiderResponseData(
            response
          );

        setRiders(
          riderData.map(
            normalizeRider
          )
        );
      } catch (err) {
        console.error(
          "Failed to fetch riders:",
          err
        );

        setRiderError(
          err instanceof Error
            ? err.message
            : "Failed to load riders."
        );
      } finally {
        setRidersLoading(false);
      }
    }, [
      accessToken,
      isAuthenticated,
    ]);

  /* =========================================================
     DELIVERY STATUS
  ========================================================= */

  const updateDeliveryStatus =
    useCallback(
      async (
        orderId: number,
        status: DeliveryStatus
      ) => {
        if (
          !accessToken ||
          !isAuthenticated
        ) {
          setError(
            "Admin authentication token is missing."
          );
          return;
        }

        try {
          setUpdatingOrderId(
            orderId
          );
          setError("");

          await adminRequest(
            `/delivery/${orderId}/`,
            {
              method: "PATCH",
              token: accessToken,
              body: JSON.stringify({
                status,
              }),
            }
          );

          await fetchDeliveries();
          await fetchRiders();
        } catch (err) {
          console.error(
            "Failed to update delivery status:",
            err
          );

          setError(
            err instanceof Error
              ? err.message
              : "Failed to update delivery status."
          );
        } finally {
          setUpdatingOrderId(null);
        }
      },
      [
        accessToken,
        isAuthenticated,
        fetchDeliveries,
        fetchRiders,
      ]
    );

  /* =========================================================
     RIDER ASSIGNMENT
  ========================================================= */

  const assignRider =
    useCallback(
      async (
        orderId: number,
        riderId: number | null
      ) => {
        if (
          !accessToken ||
          !isAuthenticated
        ) {
          setError(
            "Admin authentication token is missing."
          );
          return;
        }

        try {
          setAssigningRiderOrderId(
            orderId
          );
          setError("");

          await adminRequest(
            `/delivery/${orderId}/`,
            {
              method: "PATCH",
              token: accessToken,
              body: JSON.stringify({
                rider: riderId,
              }),
            }
          );

          await fetchDeliveries();
          await fetchRiders();
        } catch (err) {
          console.error(
            "Failed to assign rider:",
            err
          );

          setError(
            err instanceof Error
              ? err.message
              : "Failed to assign rider."
          );
        } finally {
          setAssigningRiderOrderId(
            null
          );
        }
      },
      [
        accessToken,
        isAuthenticated,
        fetchDeliveries,
        fetchRiders,
      ]
    );

  /* =========================================================
     SAVE RIDER
  ========================================================= */

  const saveRider =
    useCallback(async () => {
      if (
        !accessToken ||
        !isAuthenticated
      ) {
        setRiderError(
          "Admin authentication token is missing."
        );
        return;
      }

      if (!riderForm.name.trim()) {
        setRiderError(
          "Rider name is required."
        );
        return;
      }

      if (!riderForm.phone.trim()) {
        setRiderError(
          "Rider phone is required."
        );
        return;
      }

      try {
        setRiderError("");

        const payload = {
          name: riderForm.name.trim(),
          phone: riderForm.phone.trim(),
          vehicle: vehicleToApi(
            riderForm.vehicle
          ),
          vehicle_number:
            riderForm.vehicleNumber.trim(),
          status: statusToApi(
            riderForm.status
          ),
          is_active: true,
        };

        if (editingRider) {
          await adminRequest(
            `/delivery/riders/${editingRider.id}/`,
            {
              method: "PATCH",
              token: accessToken,
              body: JSON.stringify(
                payload
              ),
            }
          );
        } else {
          await adminRequest(
            "/delivery/riders/",
            {
              method: "POST",
              token: accessToken,
              body: JSON.stringify(
                payload
              ),
            }
          );
        }

        setShowRiderModal(false);
        setEditingRider(null);
        setRiderForm(
          emptyRiderForm
        );

        await fetchRiders();
      } catch (err) {
        console.error(
          "Failed to save rider:",
          err
        );

        setRiderError(
          err instanceof Error
            ? err.message
            : "Failed to save rider."
        );
      }
    }, [
      accessToken,
      isAuthenticated,
      riderForm,
      editingRider,
      fetchRiders,
    ]);

  /* =========================================================
     DELETE RIDER
  ========================================================= */

  const deleteRider =
    useCallback(
      async (riderId: number) => {
        if (
          !accessToken ||
          !isAuthenticated
        ) {
          setRiderError(
            "Admin authentication token is missing."
          );
          return;
        }

        const confirmed =
          window.confirm(
            "Are you sure you want to delete this rider?"
          );

        if (!confirmed) {
          return;
        }

        try {
          setRiderError("");

          await adminRequest(
            `/delivery/riders/${riderId}/`,
            {
              method: "DELETE",
              token: accessToken,
            }
          );

          if (
            selectedRider &&
            selectedRider.id ===
              riderId
          ) {
            setSelectedRider(null);
            setShowRiderDetails(
              false
            );
          }

          await fetchRiders();
          await fetchDeliveries();
        } catch (err) {
          console.error(
            "Failed to delete rider:",
            err
          );

          setRiderError(
            err instanceof Error
              ? err.message
              : "Failed to delete rider."
          );
        }
      },
      [
        accessToken,
        isAuthenticated,
        selectedRider,
        fetchRiders,
        fetchDeliveries,
      ]
    );

  /* =========================================================
     EFFECTS
  ========================================================= */

  useEffect(() => {
    if (
      !accessToken ||
      !isAuthenticated
    ) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        void fetchDeliveries();
      }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    searchTerm,
    accessToken,
    isAuthenticated,
    fetchDeliveries,
  ]);

  /* =========================================================
     DELIVERY STATS
  ========================================================= */

  const deliveryStats =
    useMemo(() => {
      return {
        total: deliveries.length,

        ready: deliveries.filter(
          (delivery) =>
            delivery.status ===
            "ready"
        ).length,

        outForDelivery:
          deliveries.filter(
            (delivery) =>
              delivery.status ===
              "out_for_delivery"
          ).length,

        delivered: deliveries.filter(
          (delivery) =>
            delivery.status ===
            "delivered"
        ).length,
      };
    }, [deliveries]);

  /* =========================================================
     RIDER MODALS
  ========================================================= */

  function openAddRiderModal() {
    setEditingRider(null);
    setRiderError("");
    setRiderForm(
      emptyRiderForm
    );
    setShowRiderModal(true);
  }

  function openEditRiderModal(
    rider: Rider
  ) {
    setEditingRider(rider);
    setRiderError("");

    setRiderForm({
      name: rider.name,
      phone: rider.phone,
      vehicle: rider.vehicle,
      vehicleNumber:
        rider.vehicleNumber,
      status:
        rider.status === "Offline"
          ? "Offline"
          : "Available",
    });

    setShowRiderModal(true);
  }

  function handleRiderFormChange(
    field: keyof RiderForm,
    value: string
  ) {
    setRiderForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openRiderDetails(
    rider: Rider
  ) {
    setSelectedRider(rider);
    setShowRiderDetails(true);
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="delivery-page">
      <div className="delivery-header">
        <div>
          <h1>
            Delivery Management
          </h1>

          <p>
            Manage delivery orders and
            riders from one place.
          </p>
        </div>

        {activeTab ===
          "deliveries" && (
          <button
            className="delivery-refresh-btn"
            onClick={() => {
              void fetchDeliveries();
              void fetchRiders();
            }}
            disabled={loading}
          >
            {loading
              ? "Refreshing..."
              : "Refresh"}
          </button>
        )}

        {activeTab === "riders" && (
          <button
            className="delivery-refresh-btn"
            onClick={() => {
              void fetchRiders();
              void fetchDeliveries();
            }}
            disabled={ridersLoading}
          >
            {ridersLoading
              ? "Refreshing..."
              : "Refresh"}
          </button>
        )}
      </div>

      <div className="delivery-tabs">
        <button
          className={
            activeTab ===
            "deliveries"
              ? "delivery-tab active"
              : "delivery-tab"
          }
          onClick={() =>
            setActiveTab(
              "deliveries"
            )
          }
        >
          Deliveries
        </button>

        <button
          className={
            activeTab === "riders"
              ? "delivery-tab active"
              : "delivery-tab"
          }
          onClick={() => {
            setActiveTab("riders");

            if (
              accessToken &&
              isAuthenticated
            ) {
              void fetchRiders();
            }
          }}
        >
          Riders
        </button>
      </div>

      {/* =====================================================
          DELIVERIES
      ===================================================== */}

      {activeTab === "deliveries" && (
        <>
          <div className="delivery-stats">
            <div className="delivery-stat-card">
              <span>
                Total Deliveries
              </span>

              <strong>
                {deliveryStats.total}
              </strong>
            </div>

            <div className="delivery-stat-card">
              <span>Ready</span>

              <strong>
                {deliveryStats.ready}
              </strong>
            </div>

            <div className="delivery-stat-card">
              <span>
                Out for Delivery
              </span>

              <strong>
                {
                  deliveryStats.outForDelivery
                }
              </strong>
            </div>

            <div className="delivery-stat-card">
              <span>Delivered</span>

              <strong>
                {deliveryStats.delivered}
              </strong>
            </div>
          </div>

          {error && (
            <div className="delivery-error">
              {error}
            </div>
          )}

          <div className="delivery-toolbar">
            <div className="delivery-search">
              <input
                type="text"
                placeholder="Search by order number..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                  )
                }
              />
            </div>

            <div className="delivery-filter">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target
                      .value as
                      | "all"
                      | DeliveryStatus
                  )
                }
              >
                <option value="all">
                  All Statuses
                </option>

                <option value="ready">
                  Ready
                </option>

                <option value="out_for_delivery">
                  Out for Delivery
                </option>

                <option value="delivered">
                  Delivered
                </option>
              </select>
            </div>
          </div>

          <div className="delivery-table-wrapper">
            <table className="delivery-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Address</th>
                  <th>Total</th>
                  <th>Order Time</th>
                  <th>Status</th>
                  <th>Rider</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="delivery-empty"
                    >
                      Loading delivery
                      orders...
                    </td>
                  </tr>
                ) : deliveries.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="delivery-empty"
                    >
                      No delivery orders
                      found.
                    </td>
                  </tr>
                ) : (
                  deliveries.map(
                    (order) => {
                      const assignedRider =
                        riders.find(
                          (rider) =>
                            rider.id ===
                            order.rider
                        );

                      const availableRiders =
                        riders.filter(
                          (rider) =>
                            rider.is_active &&
                            rider.status ===
                              "Available"
                        );

                      const selectableRiders =
                        assignedRider &&
                        assignedRider.is_active &&
                        !availableRiders.some(
                          (rider) =>
                            rider.id ===
                            assignedRider.id
                        )
                          ? [
                              assignedRider,
                              ...availableRiders,
                            ]
                          : availableRiders;

                      return (
                        <tr
                          key={order.id}
                        >
                          <td>
                            <strong>
                              {
                                order.order_number
                              }
                            </strong>
                          </td>

                          <td>
                            <div className="delivery-customer">
                              <strong>
                                {order.customer_name ||
                                  order.delivery_full_name ||
                                  "Unknown Customer"}
                              </strong>

                              <span>
                                {order.customer_phone ||
                                  order.delivery_phone ||
                                  "-"}
                              </span>
                            </div>
                          </td>

                          <td>
                            <div className="delivery-address">
                              <span>
                                {getDeliveryAddress(
                                  order
                                )}
                              </span>

                              {order.delivery_postal_code && (
                                <small>
                                  {
                                    order.delivery_postal_code
                                  }
                                </small>
                              )}
                            </div>
                          </td>

                          <td>
                            <strong>
                              {formatCurrency(
                                order.total_amount
                              )}
                            </strong>
                          </td>

                          <td>
                            {formatDate(
                              order.created_at
                            )}
                          </td>

                          <td>
                            <span
                              className={`delivery-status ${getStatusClass(
                                order.status
                              )}`}
                            >
                              {formatStatus(
                                order.status
                              )}
                            </span>
                          </td>

                          <td>
                            <div className="delivery-rider-assignment">
                              <select
                                className="delivery-rider-select"
                                value={
                                  order.rider ===
                                  null
                                    ? ""
                                    : String(
                                        order.rider
                                      )
                                }
                                disabled={
                                  assigningRiderOrderId ===
                                    order.id ||
                                  order.status ===
                                    "delivered"
                                }
                                onChange={(
                                  event
                                ) => {
                                  const value =
                                    event.target
                                      .value;

                                  void assignRider(
                                    order.id,
                                    value
                                      ? Number(
                                          value
                                        )
                                      : null
                                  );
                                }}
                              >
                                <option value="">
                                  Unassigned
                                </option>

                                {selectableRiders.map(
                                  (
                                    rider
                                  ) => (
                                    <option
                                      key={
                                        rider.id
                                      }
                                      value={
                                        rider.id
                                      }
                                    >
                                      {
                                        rider.name
                                      }
                                      {" • "}
                                      {
                                        rider.vehicle
                                      }
                                      {" — "}
                                      {
                                        rider.status
                                      }
                                    </option>
                                  )
                                )}
                              </select>

                              {assigningRiderOrderId ===
                                order.id && (
                                <small className="delivery-rider-saving">
                                  Saving...
                                </small>
                              )}

                              {order.rider &&
                                order.rider_name && (
                                  <small className="delivery-rider-info">
                                    <strong>
                                      {
                                        order.rider_name
                                      }
                                    </strong>

                                    {" • "}

                                    {
                                      order.rider_phone
                                    }

                                    {order.rider_vehicle && (
                                      <>
                                        {" • "}
                                        {
                                          order.rider_vehicle
                                        }
                                      </>
                                    )}
                                  </small>
                                )}
                            </div>
                          </td>

                          <td>
                            <div className="delivery-action-group">
                              {order.status ===
                                "ready" && (
                                <button
                                  className="delivery-action-btn primary"
                                  disabled={
                                    updatingOrderId ===
                                      order.id ||
                                    assigningRiderOrderId ===
                                      order.id ||
                                    !order.rider
                                  }
                                  onClick={() =>
                                    void updateDeliveryStatus(
                                      order.id,
                                      "out_for_delivery"
                                    )
                                  }
                                  title={
                                    !order.rider
                                      ? "Assign a rider before dispatching."
                                      : "Dispatch order"
                                  }
                                >
                                  {updatingOrderId ===
                                  order.id
                                    ? "Updating..."
                                    : !order.rider
                                      ? "Assign Rider"
                                      : "Dispatch"}
                                </button>
                              )}

                              {order.status ===
                                "out_for_delivery" && (
                                <button
                                  className="delivery-action-btn success"
                                  disabled={
                                    updatingOrderId ===
                                    order.id
                                  }
                                  onClick={() =>
                                    void updateDeliveryStatus(
                                      order.id,
                                      "delivered"
                                    )
                                  }
                                >
                                  {updatingOrderId ===
                                  order.id
                                    ? "Updating..."
                                    : "Mark Delivered"}
                                </button>
                              )}

                              {order.status ===
                                "delivered" && (
                                <span className="delivery-completed">
                                  Completed
                                </span>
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
        </>
      )}

      {/* =====================================================
          RIDERS
      ===================================================== */}

      {activeTab === "riders" && (
        <>
          <div className="delivery-riders-header">
            <div>
              <h2>
                Delivery Riders
              </h2>

              <p>
                Manage Pizza Palace
                delivery riders.
              </p>
            </div>

            <button
              className="delivery-add-rider-btn"
              onClick={
                openAddRiderModal
              }
            >
              + Add Rider
            </button>
          </div>

          {riderError && (
            <div className="delivery-error">
              {riderError}
            </div>
          )}

          <div className="delivery-table-wrapper">
            <table className="delivery-table">
              <thead>
                <tr>
                  <th>Rider</th>
                  <th>Phone</th>
                  <th>Vehicle</th>
                  <th>Status</th>
                  <th>Deliveries</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {ridersLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="delivery-empty"
                    >
                      Loading riders...
                    </td>
                  </tr>
                ) : riders.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="delivery-empty"
                    >
                      No riders found.
                    </td>
                  </tr>
                ) : (
                  riders.map((rider) => (
                    <tr
                      key={rider.id}
                    >
                      <td>
                        <strong>
                          {rider.name}
                        </strong>
                      </td>

                      <td>
                        {rider.phone}
                      </td>

                      <td>
                        <div className="delivery-vehicle">
                          <span>
                            {rider.vehicle}
                          </span>

                          <small>
                            {rider.vehicleNumber ||
                              "-"}
                          </small>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`rider-status rider-${rider.status
                            .toLowerCase()
                            .replace(
                              " ",
                              "-"
                            )}`}
                        >
                          {rider.status}
                        </span>
                      </td>

                      <td>
                        {rider.deliveries}
                      </td>

                      <td>
                        {formatDate(
                          rider.joinedDate
                        )}
                      </td>

                      <td>
                        <div className="delivery-action-group">
                          <button
                            className="delivery-action-btn"
                            onClick={() =>
                              openRiderDetails(
                                rider
                              )
                            }
                          >
                            View
                          </button>

                          <button
                            className="delivery-action-btn"
                            onClick={() =>
                              openEditRiderModal(
                                rider
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delivery-action-btn danger"
                            onClick={() =>
                              void deleteRider(
                                rider.id
                              )
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* =====================================================
          ADD / EDIT RIDER MODAL
      ===================================================== */}

      {showRiderModal && (
        <div
          className="delivery-modal-overlay"
          onClick={() =>
            setShowRiderModal(false)
          }
        >
          <div
            className="delivery-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="delivery-modal-header">
              <h2>
                {editingRider
                  ? "Edit Rider"
                  : "Add Rider"}
              </h2>

              <button
                onClick={() =>
                  setShowRiderModal(false)
                }
                className="delivery-modal-close"
              >
                ×
              </button>
            </div>

            {riderError && (
              <div
                className="delivery-error"
                style={{
                  margin:
                    "16px 22px 0",
                }}
              >
                {riderError}
              </div>
            )}

            <div className="delivery-form">
              <label>
                Name

                <input
                  type="text"
                  value={riderForm.name}
                  onChange={(event) =>
                    handleRiderFormChange(
                      "name",
                      event.target.value
                    )
                  }
                  placeholder="Rider name"
                />
              </label>

              <label>
                Phone

                <input
                  type="text"
                  value={riderForm.phone}
                  onChange={(event) =>
                    handleRiderFormChange(
                      "phone",
                      event.target.value
                    )
                  }
                  placeholder="0300-1234567"
                />
              </label>

              <label>
                Vehicle

                <select
                  value={
                    riderForm.vehicle
                  }
                  onChange={(event) =>
                    handleRiderFormChange(
                      "vehicle",
                      event.target
                        .value as RiderVehicle
                    )
                  }
                >
                  <option value="Bike">
                    Bike
                  </option>

                  <option value="Car">
                    Car
                  </option>

                  <option value="Van">
                    Van
                  </option>
                </select>
              </label>

              <label>
                Vehicle Number

                <input
                  type="text"
                  value={
                    riderForm.vehicleNumber
                  }
                  onChange={(event) =>
                    handleRiderFormChange(
                      "vehicleNumber",
                      event.target.value
                    )
                  }
                  placeholder="ABC-123"
                />
              </label>

              <label>
                Status

                <select
                  value={
                    riderForm.status
                  }
                  onChange={(event) =>
                    handleRiderFormChange(
                      "status",
                      event.target
                        .value as EditableRiderStatus
                    )
                  }
                >
                  <option value="Available">
                    Available
                  </option>

                  <option value="Offline">
                    Offline
                  </option>
                </select>

                {editingRider &&
                  editingRider.status ===
                    "On Delivery" && (
                    <small className="delivery-form-help">
                      This rider is currently
                      handling an active
                      delivery. Their status
                      is managed automatically.
                    </small>
                  )}
              </label>
            </div>

            <div className="delivery-modal-actions">
              <button
                className="delivery-action-btn"
                onClick={() =>
                  setShowRiderModal(false)
                }
              >
                Cancel
              </button>

              <button
                className="delivery-action-btn primary"
                onClick={() =>
                  void saveRider()
                }
              >
                {editingRider
                  ? "Update Rider"
                  : "Add Rider"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          RIDER DETAILS MODAL
      ===================================================== */}

      {showRiderDetails &&
        selectedRider && (
          <div
            className="delivery-modal-overlay"
            onClick={() =>
              setShowRiderDetails(false)
            }
          >
            <div
              className="delivery-modal"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              <div className="delivery-modal-header">
                <h2>
                  Rider Details
                </h2>

                <button
                  onClick={() =>
                    setShowRiderDetails(
                      false
                    )
                  }
                  className="delivery-modal-close"
                >
                  ×
                </button>
              </div>

              <div className="rider-details">
                <div>
                  <span>Name</span>

                  <strong>
                    {selectedRider.name}
                  </strong>
                </div>

                <div>
                  <span>Phone</span>

                  <strong>
                    {selectedRider.phone}
                  </strong>
                </div>

                <div>
                  <span>Vehicle</span>

                  <strong>
                    {selectedRider.vehicle}{" "}
                    (
                    {selectedRider.vehicleNumber ||
                      "N/A"}
                    )
                  </strong>
                </div>

                <div>
                  <span>Status</span>

                  <strong>
                    {selectedRider.status}
                  </strong>
                </div>

                <div>
                  <span>
                    Total Deliveries
                  </span>

                  <strong>
                    {selectedRider.deliveries}
                  </strong>
                </div>

                <div>
                  <span>
                    Joined Date
                  </span>

                  <strong>
                    {formatDate(
                      selectedRider.joinedDate
                    )}
                  </strong>
                </div>
              </div>

              <div className="delivery-modal-actions">
                <button
                  className="delivery-action-btn"
                  onClick={() =>
                    setShowRiderDetails(
                      false
                    )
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