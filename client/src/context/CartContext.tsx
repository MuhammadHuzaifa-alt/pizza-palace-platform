/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { MenuItem } from "../data/menu";
import { apiRequest } from "../api/client";
import { useAuth } from "./AuthContext";
import pizzaCheese from "../assets/images/pizza-cheese.jpg";

export type CartItem = MenuItem & {
  quantity: number;
  cartItemId: number;
};

interface CartContextType {
  items: CartItem[];
  cartItems: CartItem[];

  totalItems: number;
  subtotal: number;

  isCartOpen: boolean;

  addToCart: (item: MenuItem) => void;
  increase: (itemId: string) => void;
  decrease: (itemId: string) => void;
  remove: (itemId: string) => void;

  clear: () => void;

  open: () => void;
  close: () => void;
  toggle: () => void;
}

const CartContext =
  createContext<CartContextType | undefined>(
    undefined,
  );

const ACCESS_TOKEN_KEY =
  "pizza_palace_access_token";

type BackendCartItem = {
  id: number;
  menu_item:
    | number
    | string
    | {
        id: number;
        name?: string;
        description?: string;
        price?: string | number;
        image?: string | null;
        category?: string;
      };
  quantity: number;
  subtotal?: string | number;
  menu_item_name?: string;
  menu_item_description?: string;
  menu_item_price?: string | number;
  menu_item_image?: string | null;
  menu_item_category?: string;
};

type BackendCart = {
  id?: number;
  items?: BackendCartItem[];
  total_amount?: string | number;
};

function getAccessToken(): string | null {
  try {
    return localStorage.getItem(
      ACCESS_TOKEN_KEY,
    );
  } catch {
    return null;
  }
}

function getBackendMenuItemId(
  menuItem: BackendCartItem["menu_item"],
): number | null {
  if (
    typeof menuItem === "object" &&
    menuItem !== null
  ) {
    return Number(menuItem.id);
  }

  const id = Number(menuItem);

  return Number.isFinite(id) ? id : null;
}

function getCategoryName(
  cartItem: BackendCartItem,
): string {
  if (
    typeof cartItem.menu_item === "object" &&
    cartItem.menu_item !== null
  ) {
    return cartItem.menu_item.category || "";
  }

  return cartItem.menu_item_category || "";
}

function mapBackendCartItems(
  backendItems: BackendCartItem[],
): CartItem[] {
  return backendItems
    .map((cartItem) => {
      const backendMenuItemId =
        getBackendMenuItemId(
          cartItem.menu_item,
        );

      if (backendMenuItemId === null) {
        return null;
      }

      const nestedMenuItem =
        typeof cartItem.menu_item ===
          "object" &&
        cartItem.menu_item !== null
          ? cartItem.menu_item
          : null;

      const name =
        nestedMenuItem?.name ||
        cartItem.menu_item_name ||
        "Menu Item";

      const price = Number(
        nestedMenuItem?.price ??
          cartItem.menu_item_price ??
          0,
      );

      const image =
        nestedMenuItem?.image ||
        cartItem.menu_item_image ||
        pizzaCheese;

      const description =
        nestedMenuItem?.description ||
        cartItem.menu_item_description ||
        "";

      const category =
        getCategoryName(cartItem);

      return {
        id: String(backendMenuItemId),
        name,
        description,
        price,
        category,
        image,
        quantity: Number(
          cartItem.quantity,
        ),
        cartItemId: Number(
          cartItem.id,
        ),
      };
    })
    .filter(
      (
        item,
      ): item is CartItem =>
        item !== null,
    );
}

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({
  children,
}: CartProviderProps) {
  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();

  const [items, setItems] =
    useState<CartItem[]>([]);

  const [isCartOpen, setIsCartOpen] =
    useState(false);

  const [, setIsCartLoading] =
    useState(false);

  const loadCart = useCallback(
    async () => {
      if (
        !isAuthenticated ||
        !user
      ) {
        setItems([]);
        return;
      }

      const token =
        getAccessToken();

      if (!token) {
        setItems([]);
        return;
      }

      setIsCartLoading(true);

      try {
        const response =
          await apiRequest<BackendCart>(
            "/cart/",
            {
              token,
            },
          );

        const backendItems =
          Array.isArray(
            response?.items,
          )
            ? response.items
            : [];

        setItems(
          mapBackendCartItems(
            backendItems,
          ),
        );
      } catch (error) {
        console.error(
          "Unable to load cart:",
          error,
        );

        setItems([]);
      } finally {
        setIsCartLoading(false);
      }
    },
    [
      isAuthenticated,
      user,
    ],
  );

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (
      !isAuthenticated ||
      !user
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems([]);

      setIsCartOpen(false);

      return;
    }

    void loadCart();
  }, [
    authLoading,
    isAuthenticated,
    user,
    loadCart,
  ]);

  const addToCart = useCallback(
    (item: MenuItem) => {
      if (
        !isAuthenticated ||
        !user
      ) {
        return;
      }

      const token =
        getAccessToken();

      if (!token) {
        return;
      }

      const menuItemId =
        Number(item.id);

      if (
        !Number.isFinite(
          menuItemId,
        )
      ) {
        console.error(
          "Invalid menu item ID:",
          item.id,
        );
        return;
      }

      void (async () => {
        try {
          await apiRequest(
            "/cart/items/",
            {
              method: "POST",
              token,
              body: JSON.stringify({
                menu_item:
                  menuItemId,
                quantity: 1,
              }),
            },
          );

          await loadCart();
        } catch (error) {
          console.error(
            "Unable to add item to cart:",
            error,
          );
        }
      })();
    },
    [
      isAuthenticated,
      user,
      loadCart,
    ],
  );

  const increase = useCallback(
    (itemId: string) => {
      if (
        !isAuthenticated ||
        !user
      ) {
        return;
      }

      const token =
        getAccessToken();

      if (!token) {
        return;
      }

      const currentItem =
        items.find(
          (item) =>
            item.id === itemId,
        );

      if (!currentItem) {
        return;
      }

      void (async () => {
        try {
          await apiRequest(
            `/cart/items/${currentItem.cartItemId}/`,
            {
              method: "PATCH",
              token,
              body: JSON.stringify({
                quantity:
                  currentItem.quantity +
                  1,
              }),
            },
          );

          await loadCart();
        } catch (error) {
          console.error(
            "Unable to increase cart item:",
            error,
          );
        }
      })();
    },
    [
      isAuthenticated,
      user,
      items,
      loadCart,
    ],
  );

  const decrease = useCallback(
    (itemId: string) => {
      if (
        !isAuthenticated ||
        !user
      ) {
        return;
      }

      const token =
        getAccessToken();

      if (!token) {
        return;
      }

      const currentItem =
        items.find(
          (item) =>
            item.id === itemId,
        );

      if (!currentItem) {
        return;
      }

      void (async () => {
        try {
          if (
            currentItem.quantity <=
            1
          ) {
            await apiRequest(
              `/cart/items/${currentItem.cartItemId}/delete/`,
              {
                method: "DELETE",
                token,
              },
            );
          } else {
            await apiRequest(
              `/cart/items/${currentItem.cartItemId}/`,
              {
                method: "PATCH",
                token,
                body: JSON.stringify({
                  quantity:
                    currentItem.quantity -
                    1,
                }),
              },
            );
          }

          await loadCart();
        } catch (error) {
          console.error(
            "Unable to decrease cart item:",
            error,
          );
        }
      })();
    },
    [
      isAuthenticated,
      user,
      items,
      loadCart,
    ],
  );

  const remove = useCallback(
    (itemId: string) => {
      if (
        !isAuthenticated ||
        !user
      ) {
        return;
      }

      const token =
        getAccessToken();

      if (!token) {
        return;
      }

      const currentItem =
        items.find(
          (item) =>
            item.id === itemId,
        );

      if (!currentItem) {
        return;
      }

      void (async () => {
        try {
          await apiRequest(
            `/cart/items/${currentItem.cartItemId}/delete/`,
            {
              method: "DELETE",
              token,
            },
          );

          await loadCart();
        } catch (error) {
          console.error(
            "Unable to remove cart item:",
            error,
          );
        }
      })();
    },
    [
      isAuthenticated,
      user,
      items,
      loadCart,
    ],
  );

  /*
   * Checkout already clears the customer's
   * cart in the backend transaction.
   *
   * Therefore clear() only clears the
   * frontend cart state. This prevents
   * duplicate DELETE requests after checkout.
   */
  const clear = useCallback(() => {
    setItems([]);
    setIsCartOpen(false);
  }, []);

  const open = useCallback(() => {
    if (
      !isAuthenticated ||
      !user
    ) {
      return;
    }

    setIsCartOpen(true);
  }, [
    isAuthenticated,
    user,
  ]);

  const close = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const toggle = useCallback(() => {
    if (
      !isAuthenticated ||
      !user
    ) {
      return;
    }

    setIsCartOpen(
      (current) => !current,
    );
  }, [
    isAuthenticated,
    user,
  ]);

  const totalItems = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.quantity,
        0,
      ),
    [items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          item.price *
            item.quantity,
        0,
      ),
    [items],
  );

  const value =
    useMemo<CartContextType>(
      () => ({
        items,
        cartItems: items,

        totalItems,
        subtotal,

        isCartOpen,

        addToCart,
        increase,
        decrease,
        remove,

        clear,

        open,
        close,
        toggle,
      }),
      [
        items,
        totalItems,
        subtotal,
        isCartOpen,
        addToCart,
        increase,
        decrease,
        remove,
        clear,
        open,
        close,
        toggle,
      ],
    );

  return (
    <CartContext.Provider
      value={value}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context =
    useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider",
    );
  }

  return context;
}
