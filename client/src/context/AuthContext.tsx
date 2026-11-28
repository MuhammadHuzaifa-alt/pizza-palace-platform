import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { apiRequest } from "../api/client";

/* =========================
   TYPES
========================= */

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  addressId: number | null;
};
export type RegisterData = {
  name: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  area: string;
  city: string;
};

export type LoginData = {
  email: string;
  password: string;
};

export type UpdateProfileData = {
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
};

export type PaymentMethod =
  | "cod"
  | "card";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "Ready"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type OrderCustomer = {
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
};

export type Order = {
  id: string;
  userId: string;

  items: OrderItem[];

  subtotal: number;
  deliveryFee: number;
  total: number;

  status: OrderStatus;

  paymentMethod: PaymentMethod;

  customer: OrderCustomer;

  createdAt: string;
};

/* =========================
   BACKEND TYPES
========================= */

type AuthResponse = {
  access: string;
  refresh: string;
};

type BackendCustomer = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  date_joined: string;
};

type BackendAddress = {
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
};

type BackendOrder = {
  id: number;
  order_number: string;
  customer_email: string;
  status: string;
  status_display: string;
  payment_status: string;
  payment_status_display: string;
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
  items: BackendOrderItem[];
  created_at: string;
  updated_at: string;
};

type BackendOrderItem = {
  id: number;
  menu_item: number;
  item_name: string;
  item_price: string;
  quantity: number;
  subtotal: string;
  created_at: string;
};

/* =========================
   STORAGE
========================= */

const ACCESS_TOKEN_KEY =
  "pizza_palace_access_token";

const REFRESH_TOKEN_KEY =
  "pizza_palace_refresh_token";

/* =========================
   HELPERS
========================= */

function getAccessToken() {
  return localStorage.getItem(
    ACCESS_TOKEN_KEY
  );
}

function saveTokens(
  access: string,
  refresh: string
) {
  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    access
  );

  localStorage.setItem(
    REFRESH_TOKEN_KEY,
    refresh
  );
}

function clearTokens() {
  localStorage.removeItem(
    ACCESS_TOKEN_KEY
  );

  localStorage.removeItem(
    REFRESH_TOKEN_KEY
  );
}

function mapCustomerToUser(
  customer: BackendCustomer,
  address?: BackendAddress | null
): User {
  return {
    id: String(customer.id),
    name: customer.full_name,
    email: customer.email,
    phone:
      customer.phone ||
      address?.phone ||
      "",
    address:
      address?.address_line ||
      "",
    area:
      address?.area ||
      "",
    city:
      address?.city ||
      "",
    addressId: address?.id ?? null,
  };
}

function mapBackendStatus(
  status: string
): OrderStatus {
  switch (status) {
    case "pending":
      return "Pending";

    case "confirmed":
      return "Confirmed";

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

function mapPaymentMethod(
  method: string
): PaymentMethod {
  if (
    method === "card" ||
    method === "online"
  ) {
    return "card";
  }

  return "cod";
}

function mapBackendOrder(
  order: BackendOrder
): Order {
  return {
    id: String(order.id),

    userId: "",

    items: order.items.map(
      (item) => ({
        id: String(item.id),
        name: item.item_name,
        price: Number(item.item_price),
        quantity: item.quantity,
        image: "",
      })
    ),

    subtotal: Number(order.subtotal),

    deliveryFee:
      Number(order.delivery_fee),

    total:
      Number(order.total_amount),

    status:
      mapBackendStatus(
        order.status
      ),

    paymentMethod:
      mapPaymentMethod(
        order.payment_method
      ),

    customer: {
      name:
        order.delivery_full_name,

      phone:
        order.delivery_phone,

      address:
        order.delivery_address,

      area:
        order.delivery_area,

      city:
        order.delivery_city,
    },

    createdAt:
      order.created_at,
  };
}

/* =========================
   CONTEXT
========================= */

interface AuthContextValue {
  user: User | null;

  isAuthenticated: boolean;

  isLoading: boolean;

  register: (
    data: RegisterData
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;

  login: (
    data: LoginData
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;

  logout: () => void;

  updateProfile: (
    data: UpdateProfileData
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;

  getUserOrders: () => Promise<Order[]>;

  saveOrder: (
    order: Omit<
      Order,
      "id" | "userId" | "createdAt"
    >
  ) => Promise<Order>;
}

const AuthContext =
  createContext<
    AuthContextValue | undefined
  >(undefined);

/* =========================
   PROVIDER
========================= */

function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  /* =======================
     RESTORE JWT SESSION
  ======================== */

  useEffect(() => {
    const restoreSession =
      async () => {
        const token =
          getAccessToken();

        if (!token) {
          setIsLoading(false);
          return;
        }

        try {
          const customer =
            await apiRequest<BackendCustomer>(
              "/auth/me/",
              {
                token,
              }
            );

          const addresses =
            await apiRequest<
              BackendAddress[]
            >(
              "/addresses/",
              {
                token,
              }
            );

          const defaultAddress =
            addresses.find(
              (address) =>
                address.is_default
            ) ||
            addresses[0] ||
            null;

          setUser(
            mapCustomerToUser(
              customer,
              defaultAddress
            )
          );
        } catch {
          clearTokens();
          setUser(null);
        } finally {
          setIsLoading(false);
        }
      };

    restoreSession();
  }, []);

  /* =======================
     REGISTER
  ======================== */

  const register =
    useCallback(
      async (
        data: RegisterData
      ) => {
        try {
          const nameParts =
            data.name
              .trim()
              .split(/\s+/);

          const firstName =
            nameParts.shift() || "";

          const lastName =
            nameParts.join(" ");

          await apiRequest(
            "/auth/register/",
            {
              method: "POST",
              body: JSON.stringify({
                email:
                  data.email
                    .trim()
                    .toLowerCase(),

                password:
                  data.password,

                first_name:
                  firstName,

                last_name:
                  lastName,

                phone:
                  data.phone.trim(),
              }),
            }
          );

          const loginResponse =
            await apiRequest<AuthResponse>(
              "/auth/login/",
              {
                method: "POST",
                body: JSON.stringify({
                  email:
                    data.email
                      .trim()
                      .toLowerCase(),

                  password:
                    data.password,
                }),
              }
            );

          saveTokens(
            loginResponse.access,
            loginResponse.refresh
          );

          const customer =
            await apiRequest<BackendCustomer>(
              "/auth/me/",
              {
                token:
                  loginResponse.access,
              }
            );

          const address =
            await apiRequest<BackendAddress>(
              "/addresses/",
              {
                method: "POST",
                token:
                  loginResponse.access,
                body: JSON.stringify({
                  label: "Home",
                  full_name:
                    data.name.trim(),
                  phone:
                    data.phone.trim(),
                  address_line:
                    data.address.trim(),
                  area:
                    data.area.trim(),
                  city:
                    data.city.trim(),
                  postal_code: "",
                  delivery_instructions:
                    "",
                  is_default: true,
                }),
              }
            );

          setUser(
            mapCustomerToUser(
              customer,
              address
            )
          );

          return {
            success: true,
          };
        } catch (error) {
          return {
            success: false,
            message:
              error instanceof Error
                ? error.message
                : "Registration failed.",
          };
        }
      },
      []
    );

  /* =======================
     LOGIN
  ======================== */

  const login =
    useCallback(
      async (
        data: LoginData
      ) => {
        try {
          const response =
            await apiRequest<AuthResponse>(
              "/auth/login/",
              {
                method: "POST",
                body: JSON.stringify({
                  email:
                    data.email
                      .trim()
                      .toLowerCase(),

                  password:
                    data.password,
                }),
              }
            );

          saveTokens(
            response.access,
            response.refresh
          );

          const customer =
            await apiRequest<BackendCustomer>(
              "/auth/me/",
              {
                token:
                  response.access,
              }
            );

          const addresses =
            await apiRequest<
              BackendAddress[]
            >(
              "/addresses/",
              {
                token:
                  response.access,
              }
            );

          const defaultAddress =
            addresses.find(
              (address) =>
                address.is_default
            ) ||
            addresses[0] ||
            null;

          setUser(
            mapCustomerToUser(
              customer,
              defaultAddress
            )
          );

          return {
            success: true,
          };
        } catch (error) {
          return {
            success: false,
            message:
              error instanceof Error
                ? error.message
                : "Invalid email or password.",
          };
        }
      },
      []
    );

  /* =======================
     LOGOUT
  ======================== */

  const logout =
    useCallback(() => {
      clearTokens();
      setUser(null);
    }, []);

  /* =======================
     UPDATE PROFILE
  ======================== */

  const updateProfile =
    useCallback(
      async (
        data: UpdateProfileData
      ) => {
        const token =
          getAccessToken();

        if (!token || !user) {
          return {
            success: false,
            message:
              "You are not logged in.",
          };
        }

        try {
          const nameParts =
            data.name
              .trim()
              .split(/\s+/);

          const firstName =
            nameParts.shift() || "";

          const lastName =
            nameParts.join(" ");

          const customer =
            await apiRequest<BackendCustomer>(
              "/auth/profile/",
              {
                method: "PATCH",
                token,
                body: JSON.stringify({
                  first_name:
                    firstName,
                  last_name:
                    lastName,
                  phone:
                    data.phone.trim(),
                }),
              }
            );

          const addresses =
            await apiRequest<
              BackendAddress[]
            >(
              "/addresses/",
              {
                token,
              }
            );

          const defaultAddress =
            addresses.find(
              (address) =>
                address.is_default
            ) ||
            addresses[0] ||
            null;

          if (defaultAddress) {
            await apiRequest(
              `/addresses/${defaultAddress.id}/`,
              {
                method: "PATCH",
                token,
                body: JSON.stringify({
                  full_name:
                    data.name.trim(),
                  phone:
                    data.phone.trim(),
                  address_line:
                    data.address.trim(),
                  area:
                    data.area.trim(),
                  city:
                    data.city.trim(),
                }),
              }
            );
          } else {
            await apiRequest(
              "/addresses/",
              {
                method: "POST",
                token,
                body: JSON.stringify({
                  label: "Home",
                  full_name:
                    data.name.trim(),
                  phone:
                    data.phone.trim(),
                  address_line:
                    data.address.trim(),
                  area:
                    data.area.trim(),
                  city:
                    data.city.trim(),
                  postal_code: "",
                  delivery_instructions:
                    "",
                  is_default: true,
                }),
              }
            );
          }

          const updatedAddresses =
            await apiRequest<
              BackendAddress[]
            >(
              "/addresses/",
              {
                token,
              }
            );

          const updatedDefault =
            updatedAddresses.find(
              (address) =>
                address.is_default
            ) ||
            updatedAddresses[0] ||
            null;

          setUser(
            mapCustomerToUser(
              customer,
              updatedDefault
            )
          );

          return {
            success: true,
          };
        } catch (error) {
          return {
            success: false,
            message:
              error instanceof Error
                ? error.message
                : "Profile update failed.",
          };
        }
      },
      [user]
    );

  /* =======================
     GET ORDERS
  ======================== */

  const getUserOrders =
    useCallback(
      async (): Promise<Order[]> => {
        const token =
          getAccessToken();

        if (!token) {
          return [];
        }

        try {
          const orders =
            await apiRequest<
              BackendOrder[]
            >(
              "/orders/",
              {
                token,
              }
            );

          return orders.map(
            mapBackendOrder
          );
        } catch {
          return [];
        }
      },
      []
    );

  /* =======================
     SAVE ORDER
  ======================== */

  const saveOrder =
  useCallback(
    async (
      _orderData: Omit<
        Order,
        "id" |
          "userId" |
          "createdAt"
      >
      ): Promise<Order> => {
        const token =
          getAccessToken();

        if (!token) {
          throw new Error(
            "User must be logged in to place an order."
          );
        }

        throw new Error(
          "Orders are now created through the checkout API."
        );
      },
      []
    );

  /* =======================
     CONTEXT VALUE
  ======================== */

  const value =
    useMemo<AuthContextValue>(
      () => ({
        user,

        isAuthenticated:
          Boolean(user),

        isLoading,

        register,

        login,

        logout,

        updateProfile,

        getUserOrders,

        saveOrder,
      }),
      [
        user,
        isLoading,
        register,
        login,
        logout,
        updateProfile,
        getUserOrders,
        saveOrder,
      ]
    );

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* =========================
   HOOK
========================= */

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}

export default AuthProvider;