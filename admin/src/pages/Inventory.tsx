import {
  AlertTriangle,
  CheckCircle2,
  Package,
  Plus,
  Search,
  X,
  XCircle,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/inventory.css";

type StockStatus =
  | "In Stock"
  | "Low Stock"
  | "Out of Stock";

interface InventoryApi {
  id: number;
  menu_item: number;
  menu_item_name: string;
  category_name: string;
  menu_item_price: string | number;
  stock_quantity: number;
  low_stock_threshold: number;
  is_low_stock: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface MenuItemApi {
  id: number;
  name: string;
  description?: string;
  price: string | number;
  category: number;
  category_name?: string;
  is_available?: boolean;
  is_active?: boolean;
}

interface InventoryItem {
  id: number;
  menuItemId: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  minimumStock: number;
  status: StockStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface InventoryForm {
  menuItemId: string;
  stock: string;
  minimumStock: string;
  isActive: boolean;
}

function getStockStatus(
  stock: number,
  minimumStock: number
): StockStatus {
  if (stock <= 0) {
    return "Out of Stock";
  }

  if (stock <= minimumStock) {
    return "Low Stock";
  }

  return "In Stock";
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

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString()}`;
}

function mapInventory(
  item: InventoryApi
): InventoryItem {
  return {
    id: item.id,
    menuItemId: item.menu_item,
    name: item.menu_item_name,
    category: item.category_name,
    price: Number(item.menu_item_price) || 0,
    stock: item.stock_quantity,
    minimumStock: item.low_stock_threshold,
    status: getStockStatus(
      item.stock_quantity,
      item.low_stock_threshold
    ),
    isActive: item.is_active,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

function Inventory() {
  const { accessToken } =
    useAdminAuth();

  const [inventory, setInventory] =
    useState<InventoryItem[]>([]);

  const [menuItems, setMenuItems] =
    useState<MenuItemApi[]>([]);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | StockStatus>("All");

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [isLoading, setIsLoading] =
    useState(true);

  const [isLoadingMenu, setIsLoadingMenu] =
    useState(true);

  const [error, setError] =
    useState("");

  const [formError, setFormError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [selectedItem, setSelectedItem] =
    useState<InventoryItem | null>(null);

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [isCreateMode, setIsCreateMode] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [stockForm, setStockForm] =
    useState<InventoryForm>({
      menuItemId: "",
      stock: "",
      minimumStock: "5",
      isActive: true,
    });

  const loadInventory = useCallback(
    async () => {
      if (!accessToken) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const response =
          await adminRequest<InventoryApi[]>(
            "/inventory/",
            {
              method: "GET",
              token: accessToken,
            }
          );

        setInventory(
          response.map(mapInventory)
        );
      } catch (requestError) {
        console.error(
          "Failed to load inventory:",
          requestError
        );

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load inventory."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [accessToken]
  );

  const loadMenuItems = useCallback(
    async () => {
      if (!accessToken) {
        setIsLoadingMenu(false);
        return;
      }

      setIsLoadingMenu(true);
      setFormError("");

      try {
        const response =
          await adminRequest<MenuItemApi[]>(
            "/menu/items/",
            {
              method: "GET",
              token: accessToken,
            }
          );

        setMenuItems(response);
      } catch (requestError) {
        console.error(
          "Failed to load menu items:",
          requestError
        );

        setFormError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load menu items."
        );
      } finally {
        setIsLoadingMenu(false);
      }
    },
    [accessToken]
  );

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
     void loadInventory();

     void loadMenuItems();
  }, [
    accessToken,
    loadInventory,
    loadMenuItems,
  ]);

  const categories = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(
          inventory
            .map(
              (item) => item.category
            )
            .filter(Boolean)
        )
      ),
    ];
  }, [inventory]);

  const availableMenuItems =
    useMemo(() => {
      const existingMenuItemIds =
        new Set(
          inventory.map(
            (item) => item.menuItemId
          )
        );

      return menuItems.filter(
        (item) =>
          !existingMenuItemIds.has(
            item.id
          )
      );
    }, [inventory, menuItems]);

  const stats = useMemo(() => {
    const total = inventory.length;

    const inStock = inventory.filter(
      (item) =>
        item.status === "In Stock"
    ).length;

    const lowStock = inventory.filter(
      (item) =>
        item.status === "Low Stock"
    ).length;

    const outOfStock =
      inventory.filter(
        (item) =>
          item.status === "Out of Stock"
      ).length;

    return {
      total,
      inStock,
      lowStock,
      outOfStock,
    };
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return inventory.filter((item) => {
      const matchesSearch =
        !query ||
        item.name
          .toLowerCase()
          .includes(query) ||
        item.category
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        item.category ===
          categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [
    inventory,
    search,
    statusFilter,
    categoryFilter,
  ]);

  const openCreateModal = () => {
    setSelectedItem(null);
    setIsCreateMode(true);
    setFormError("");

    setStockForm({
      menuItemId:
        availableMenuItems.length > 0
          ? String(
              availableMenuItems[0].id
            )
          : "",
      stock: "0",
      minimumStock: "5",
      isActive: true,
    });

    setIsModalOpen(true);
  };

  const openEditModal = (
    item: InventoryItem
  ) => {
    setSelectedItem(item);
    setIsCreateMode(false);
    setFormError("");

    setStockForm({
      menuItemId: String(
        item.menuItemId
      ),
      stock: String(item.stock),
      minimumStock: String(
        item.minimumStock
      ),
      isActive: item.isActive,
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving || isDeleting) {
      return;
    }

    setIsModalOpen(false);
    setSelectedItem(null);
    setIsCreateMode(false);
    setFormError("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!accessToken) {
      setFormError(
        "Admin authentication token is not available."
      );
      return;
    }

    const menuItemId = Number(
      stockForm.menuItemId
    );

    const stock = Number(
      stockForm.stock
    );

    const minimumStock = Number(
      stockForm.minimumStock
    );

    if (
      !Number.isInteger(menuItemId) ||
      menuItemId <= 0
    ) {
      setFormError(
        "Please select a menu item."
      );
      return;
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setFormError(
        "Stock quantity must be a whole number greater than or equal to 0."
      );
      return;
    }

    if (
      !Number.isInteger(
        minimumStock
      ) ||
      minimumStock < 0
    ) {
      setFormError(
        "Minimum stock must be a whole number greater than or equal to 0."
      );
      return;
    }

    setIsSaving(true);
    setFormError("");
    setSuccessMessage("");

    try {
      const payload = {
        menu_item: menuItemId,
        stock_quantity: stock,
        low_stock_threshold:
          minimumStock,
        is_active:
          stockForm.isActive,
      };

      if (isCreateMode) {
        const response =
          await adminRequest<InventoryApi>(
            "/inventory/",
            {
              method: "POST",
              token: accessToken,
              body: JSON.stringify(
                payload
              ),
            }
          );

        setInventory((current) => [
          mapInventory(response),
          ...current,
        ]);

        setSuccessMessage(
          "Inventory record created successfully."
        );
      } else if (selectedItem) {
        const response =
          await adminRequest<InventoryApi>(
            `/inventory/${selectedItem.id}/`,
            {
              method: "PATCH",
              token: accessToken,
              body: JSON.stringify({
                stock_quantity:
                  stock,
                low_stock_threshold:
                  minimumStock,
                is_active:
                  stockForm.isActive,
              }),
            }
          );

        setInventory((current) =>
          current.map((item) =>
            item.id ===
            selectedItem.id
              ? mapInventory(response)
              : item
          )
        );

        setSuccessMessage(
          "Inventory updated successfully."
        );
      }

      setIsModalOpen(false);
      setSelectedItem(null);
      setIsCreateMode(false);
    } catch (requestError) {
      console.error(
        "Failed to save inventory:",
        requestError
      );

      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to save inventory."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickStockChange =
    async (
      item: InventoryItem,
      amount: number
    ) => {
      if (!accessToken) {
        setError(
          "Admin authentication token is not available."
        );
        return;
      }

      try {
        const response =
          await adminRequest<{
            message: string;
            inventory: InventoryApi;
          }>(
            `/inventory/${item.id}/adjust/`,
            {
              method: "POST",
              token: accessToken,
              body: JSON.stringify({
                quantity: amount,
              }),
            }
          );

        setInventory((current) =>
          current.map((currentItem) =>
            currentItem.id === item.id
              ? mapInventory(
                  response.inventory
                )
              : currentItem
          )
        );

        setSuccessMessage(
          amount >= 0
            ? `Added ${amount} stock to ${item.name}.`
            : `Removed ${Math.abs(
                amount
              )} stock from ${item.name}.`
        );
      } catch (requestError) {
        console.error(
          "Failed to adjust stock:",
          requestError
        );

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to adjust stock."
        );
      }
    };

  const handleDelete = async () => {
    if (!selectedItem) {
      return;
    }

    if (!accessToken) {
      setFormError(
        "Admin authentication token is not available."
      );
      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete the inventory record for "${selectedItem.name}"?`
      );

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setFormError("");

    try {
      await adminRequest(
        `/inventory/${selectedItem.id}/`,
        {
          method: "DELETE",
          token: accessToken,
        }
      );

      setInventory((current) =>
        current.filter(
          (item) =>
            item.id !== selectedItem.id
        )
      );

      setIsModalOpen(false);
      setSelectedItem(null);
      setIsCreateMode(false);

      setSuccessMessage(
        "Inventory record deleted successfully."
      );
    } catch (requestError) {
      console.error(
        "Failed to delete inventory:",
        requestError
      );

      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to delete inventory."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="inventory-page">
      <div className="inventory-page__header">
        <div>
          <span className="inventory-page__eyebrow">
            STOCK CONTROL
          </span>

          <h1>Inventory</h1>

          <p>
            Manage menu stock levels and
            keep popular items available.
          </p>
        </div>

        <button
          type="button"
          className="inventory-add-button"
          onClick={openCreateModal}
          disabled={
            isLoadingMenu ||
            availableMenuItems.length === 0
          }
        >
          <Plus size={18} />
          Create Inventory
        </button>
      </div>

      {error && (
        <div className="inventory-message inventory-message--error">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="inventory-message inventory-message--success">
          <CheckCircle2 size={17} />
          {successMessage}
        </div>
      )}

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <div className="inventory-stat-card__icon">
            <Package size={20} />
          </div>

          <div>
            <span>Total Items</span>
            <strong>
              {stats.total}
            </strong>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-card__icon inventory-stat-card__icon--success">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>In Stock</span>
            <strong>
              {stats.inStock}
            </strong>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-card__icon inventory-stat-card__icon--warning">
            <AlertTriangle size={20} />
          </div>

          <div>
            <span>Low Stock</span>
            <strong>
              {stats.lowStock}
            </strong>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-card__icon inventory-stat-card__icon--danger">
            <XCircle size={20} />
          </div>

          <div>
            <span>Out of Stock</span>
            <strong>
              {stats.outOfStock}
            </strong>
          </div>
        </div>
      </div>

      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search item or category..."
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
          />
        </div>

        <div className="inventory-filters">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | "All"
                  | StockStatus
              )
            }
          >
            <option value="All">
              All Status
            </option>

            <option value="In Stock">
              In Stock
            </option>

            <option value="Low Stock">
              Low Stock
            </option>

            <option value="Out of Stock">
              Out of Stock
            </option>
          </select>

          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value
              )
            }
          >
            {categories.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category === "All"
                    ? "All Categories"
                    : category}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      <div className="inventory-table-card">
        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Minimum</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="inventory-loading"
                  >
                    Loading inventory...
                  </td>
                </tr>
              ) : (
                filteredInventory.map(
                  (item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="inventory-item">
                          <div className="inventory-item__icon">
                            <Package
                              size={17}
                            />
                          </div>

                          <div>
                            <strong>
                              {item.name}
                            </strong>

                            <span>
                              MENU-
                              {String(
                                item.menuItemId
                              ).padStart(
                                3,
                                "0"
                              )}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="inventory-category">
                          {item.category}
                        </span>
                      </td>

                      <td>
                        <strong className="inventory-price">
                          {formatCurrency(
                            item.price
                          )}
                        </strong>
                      </td>

                      <td>
                        <div className="inventory-stock">
                          <strong>
                            {item.stock}
                          </strong>

                          <span>
                            items
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="inventory-minimum">
                          {
                            item.minimumStock
                          }
                        </span>
                      </td>

                      <td>
                        <span
                          className={`inventory-status inventory-status--${item.status
                            .toLowerCase()
                            .replace(
                              /\s+/g,
                              "-"
                            )}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <span className="inventory-date">
                          {formatDate(
                            item.updatedAt
                          )}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            type="button"
                            className="inventory-action-button"
                            onClick={() =>
                              openEditModal(
                                item
                              )
                            }
                          >
                            Update
                          </button>

                          <button
                            type="button"
                            className="inventory-plus-button"
                            onClick={() =>
                              void handleQuickStockChange(
                                item,
                                5
                              )
                            }
                            title="Add 5 stock"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>

        {!isLoading &&
          filteredInventory.length ===
            0 && (
            <div className="inventory-empty">
              <Package size={32} />

              <h3>
                No inventory items found
              </h3>

              <p>
                {inventory.length === 0
                  ? "Create an inventory record for one of your menu items to get started."
                  : "Try changing your search or filters."}
              </p>
            </div>
          )}
      </div>

      {isModalOpen && (
        <div
          className="inventory-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeModal();
            }
          }}
        >
          <div
            className="inventory-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inventory-modal-title"
          >
            <div className="inventory-modal__header">
              <div>
                <span>
                  {isCreateMode
                    ? "CREATE INVENTORY"
                    : "INVENTORY UPDATE"}
                </span>

                <h2 id="inventory-modal-title">
                  {isCreateMode
                    ? "Create Inventory Record"
                    : selectedItem?.name}
                </h2>
              </div>

              <button
                type="button"
                className="inventory-modal__close"
                onClick={closeModal}
                disabled={
                  isSaving ||
                  isDeleting
                }
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="inventory-form"
              onSubmit={handleSubmit}
            >
              {formError && (
                <div className="inventory-message inventory-message--error">
                  {formError}
                </div>
              )}

              {isCreateMode ? (
                <label>
                  Menu Item

                  <select
                    value={
                      stockForm.menuItemId
                    }
                    onChange={(event) =>
                      setStockForm(
                        (current) => ({
                          ...current,
                          menuItemId:
                            event.target
                              .value,
                        })
                      )
                    }
                    disabled={
                      isSaving ||
                      isLoadingMenu
                    }
                    required
                  >
                    <option value="">
                      Select menu item
                    </option>

                    {availableMenuItems.map(
                      (item) => (
                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.name}
                          {item.category_name
                            ? ` — ${item.category_name}`
                            : ""}
                        </option>
                      )
                    )}
                  </select>

                  {!isLoadingMenu &&
                    availableMenuItems.length ===
                      0 && (
                      <small>
                        Every current menu item
                        already has an inventory
                        record.
                      </small>
                    )}
                </label>
              ) : (
                <>
                  <div className="inventory-form__item">
                    <span>Menu Item</span>

                    <strong>
                      {selectedItem?.name}
                    </strong>
                  </div>

                  <div className="inventory-form__item">
                    <span>Category</span>

                    <strong>
                      {selectedItem?.category}
                    </strong>
                  </div>

                  <div className="inventory-form__item">
                    <span>Menu Price</span>

                    <strong>
                      {formatCurrency(
                        selectedItem?.price ||
                          0
                      )}
                    </strong>
                  </div>
                </>
              )}

              <label>
                Stock Quantity

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={
                    stockForm.stock
                  }
                  onChange={(event) =>
                    setStockForm(
                      (current) => ({
                        ...current,
                        stock:
                          event.target
                            .value,
                      })
                    )
                  }
                  disabled={isSaving}
                  required
                />
              </label>

              <label>
                Low Stock Threshold

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={
                    stockForm.minimumStock
                  }
                  onChange={(event) =>
                    setStockForm(
                      (current) => ({
                        ...current,
                        minimumStock:
                          event.target
                            .value,
                      })
                    )
                  }
                  disabled={isSaving}
                  required
                />
              </label>

              <label className="inventory-checkbox">
                <input
                  type="checkbox"
                  checked={
                    stockForm.isActive
                  }
                  onChange={(event) =>
                    setStockForm(
                      (current) => ({
                        ...current,
                        isActive:
                          event.target
                            .checked,
                      })
                    )
                  }
                  disabled={isSaving}
                />

                <span>
                  Inventory record is active
                </span>
              </label>

              <div className="inventory-form__hint">
                The item becomes{" "}
                <strong>
                  Low Stock
                </strong>{" "}
                when its stock quantity is at
                or below the threshold.
              </div>

              <div className="inventory-modal__footer">
                {!isCreateMode &&
                  selectedItem && (
                    <button
                      type="button"
                      className="inventory-delete-button"
                      onClick={() =>
                        void handleDelete()
                      }
                      disabled={
                        isSaving ||
                        isDeleting
                      }
                    >
                      {isDeleting
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  )}

                <div className="inventory-modal__footer-right">
                  <button
                    type="button"
                    className="inventory-cancel-button"
                    onClick={
                      closeModal
                    }
                    disabled={
                      isSaving ||
                      isDeleting
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inventory-save-button"
                    disabled={
                      isSaving ||
                      (isCreateMode &&
                        availableMenuItems.length ===
                          0)
                    }
                  >
                    {isSaving
                      ? "Saving..."
                      : isCreateMode
                        ? "Create Inventory"
                        : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Inventory;