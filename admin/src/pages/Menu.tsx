import {
  Edit3,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { FormEvent } from "react";

import {
  API_ORIGIN,
  adminRequest,
} from "../api/adminApi";

import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/menu.css";

type MenuStatus =
  | "Available"
  | "Unavailable";

interface MenuCategory {
  id: number;
  name: string;
  description?: string;
  image?: string | null;
  is_active: boolean;
  item_count?: number;
}

interface MenuItem {
  id: number;
  name: string;
  category: number;
  categoryName: string;
  description: string;
  price: number;
  image: string;
  status: MenuStatus;
  isActive: boolean;
}

interface MenuForm {
  name: string;
  category: string;
  description: string;
  price: string;
  image: string;
  imageFile: File | null;
  status: MenuStatus;
}

interface MenuItemApi {
  id: number;
  name: string;
  category: number;
  category_name?: string;
  categoryName?: string;
  description: string;
  price: number | string;
  image?: string | null;
  is_available: boolean;
  is_active: boolean;
}

interface MenuItemsResponse {
  results?: MenuItemApi[];
  data?: MenuItemApi[];
}

interface CategoriesResponse {
  results?: MenuCategory[];
  data?: MenuCategory[];
}

const emptyForm: MenuForm = {
  name: "",
  category: "",
  description: "",
  price: "",
  image: "",
  imageFile: null,
  status: "Available",
};

function formatPrice(price: number) {
  return `Rs. ${price.toLocaleString("en-PK")}`;
}

function normalizeImageUrl(
  image?: string | null
): string {
  if (!image) {
    return "";
  }

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("blob:")
  ) {
    return image;
  }

  if (image.startsWith("/media/")) {
    return `${API_ORIGIN}${image}`;
  }

  if (image.startsWith("/")) {
    return `${API_ORIGIN}/media${image}`;
  }

  return `${API_ORIGIN}/media/${image}`;
}

function getMenuItems(
  response:
    | MenuItemsResponse
    | MenuItemApi[]
): MenuItemApi[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.results)) {
    return response.results;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  return [];
}

function getCategories(
  response:
    | CategoriesResponse
    | MenuCategory[]
): MenuCategory[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.results)) {
    return response.results;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  return [];
}

function normalizeMenuItem(
  item: MenuItemApi
): MenuItem {
  return {
    id: Number(item.id),
    name: item.name || "",
    category: Number(item.category),
    categoryName:
      item.category_name ||
      item.categoryName ||
      "",
    description:
      item.description || "",
    price: Number(item.price),
    image: normalizeImageUrl(
      item.image
    ),
    status: item.is_available
      ? "Available"
      : "Unavailable",
    isActive: Boolean(
      item.is_active
    ),
  };
}

function Menu() {
  const {
    isAuthenticated,
    accessToken,
  } = useAdminAuth();

  const [items, setItems] =
    useState<MenuItem[]>([]);

  const [categories, setCategories] =
    useState<MenuCategory[]>([]);

  const [search, setSearch] =
    useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [modalOpen, setModalOpen] =
    useState(false);

  const [editingItem, setEditingItem] =
    useState<MenuItem | null>(null);

  const [form, setForm] =
    useState<MenuForm>(emptyForm);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [isDeleting, setIsDeleting] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const loadMenu = useCallback(
    async () => {
      if (
        !accessToken ||
        !isAuthenticated
      ) {
        setIsLoading(false);
        setError(
          "Admin authentication is required."
        );
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const [
          menuResponse,
          categoryResponse,
        ] = await Promise.all([
          adminRequest<
            MenuItemsResponse |
            MenuItemApi[]
          >(
            "/menu/items/",
            {
              method: "GET",
              token: accessToken,
            }
          ),

          adminRequest<
            CategoriesResponse |
            MenuCategory[]
          >(
            "/menu/categories/",
            {
              method: "GET",
              token: accessToken,
            }
          ),
        ]);

        const apiItems =
          getMenuItems(
            menuResponse
          );

        const apiCategories =
          getCategories(
            categoryResponse
          );

        setItems(
          apiItems.map(
            normalizeMenuItem
          )
        );

        setCategories(
          apiCategories
        );
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load menu."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      accessToken,
      isAuthenticated,
    ]
  );

  useEffect(() => {
    if (
      !accessToken ||
      !isAuthenticated
    ) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
       loadMenu();
  }, [
    accessToken,
    isAuthenticated,
    loadMenu,
  ]);

  const filteredItems = useMemo(() => {
    const query =
      search
        .trim()
        .toLowerCase();

    return items.filter(
      (item) => {
        const matchesSearch =
          !query ||
          item.name
            .toLowerCase()
            .includes(query) ||
          item.categoryName
            .toLowerCase()
            .includes(query);

        const matchesCategory =
          categoryFilter ===
            "All" ||
          item.categoryName ===
            categoryFilter;

        return (
          matchesSearch &&
          matchesCategory
        );
      }
    );
  }, [
    items,
    search,
    categoryFilter,
  ]);

  const openAddModal = () => {
    setEditingItem(null);

    setForm({
      ...emptyForm,
      category: "",
    });

    setError("");
    setModalOpen(true);
  };

  const openEditModal = (
    item: MenuItem
  ) => {
    setEditingItem(item);

    setForm({
      name: item.name,
      category: String(
        item.category
      ),
      description:
        item.description,
      price: String(item.price),
      image: item.image,
      imageFile: null,
      status: item.status,
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) {
      return;
    }

    setModalOpen(false);
    setEditingItem(null);
    setForm(emptyForm);
    setError("");
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      window.alert(
        "Please select a valid image file."
      );

      event.target.value = "";
      return;
    }

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {
      window.alert(
        "Image size must be less than 5 MB."
      );

      event.target.value = "";
      return;
    }

    const imageUrl =
      URL.createObjectURL(
        file
      );

    setForm(
      (current) => ({
        ...current,
        image:
          imageUrl,
        imageFile:
          file,
      })
    );
  };

  const removeImage = () => {
    setForm(
      (current) => ({
        ...current,
        image: "",
        imageFile: null,
      })
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !accessToken ||
      !isAuthenticated
    ) {
      setError(
        "Admin authentication is required."
      );
      return;
    }

    const price =
      Number(form.price);

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category ||
      !price ||
      price <= 0
    ) {
      window.alert(
        "Please complete the required fields."
      );

      return;
    }

    try {
      setIsSaving(true);
      setError("");

      const formData =
        new FormData();

      formData.append(
        "name",
        form.name.trim()
      );

      formData.append(
        "category",
        form.category
      );

      formData.append(
        "description",
        form.description.trim()
      );

      formData.append(
        "price",
        String(price)
      );

      formData.append(
        "is_available",
        form.status ===
          "Available"
          ? "true"
          : "false"
      );

      formData.append(
        "is_active",
        editingItem
          ? String(
              editingItem.isActive
            )
          : "true"
      );

      if (form.imageFile) {
        formData.append(
          "image",
          form.imageFile
        );
      }

      if (editingItem) {
        await adminRequest(
          `/menu/items/${editingItem.id}/`,
          {
            method: "PATCH",
            token: accessToken,
            body: formData,
          }
        );
      } else {
        await adminRequest(
          "/menu/items/",
          {
            method: "POST",
            token: accessToken,
            body: formData,
          }
        );
      }

      closeModal();

      await loadMenu();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to save menu item."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (
    item: MenuItem
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${item.name}" from the menu?`
      );

    if (!confirmed) {
      return;
    }

    if (
      !accessToken ||
      !isAuthenticated
    ) {
      setError(
        "Admin authentication is required."
      );
      return;
    }

    try {
      setIsDeleting(item.id);
      setError("");

      await adminRequest(
        `/menu/items/${item.id}/`,
        {
          method: "DELETE",
          token: accessToken,
        }
      );

      setItems(
        (current) =>
          current.filter(
            (currentItem) =>
              currentItem.id !==
              item.id
          )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to delete menu item."
      );
    } finally {
      setIsDeleting(null);
    }
  };

  const handleToggleStatus =
    async (
      item: MenuItem
    ) => {
      if (
        !accessToken ||
        !isAuthenticated
      ) {
        setError(
          "Admin authentication is required."
        );
        return;
      }

      const nextStatus =
        item.status ===
        "Available"
          ? "Unavailable"
          : "Available";

      try {
        setError("");

        await adminRequest(
          `/menu/items/${item.id}/`,
          {
            method: "PATCH",
            token: accessToken,
            body: JSON.stringify({
              is_available:
                nextStatus ===
                "Available",
            }),
          }
        );

        setItems(
          (current) =>
            current.map(
              (currentItem) =>
                currentItem.id ===
                item.id
                  ? {
                      ...currentItem,
                      status:
                        nextStatus,
                    }
                  : currentItem
            )
        );
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to update availability."
        );
      }
    };

  const activeItems =
    items.filter(
      (item) =>
        item.isActive
    ).length;

  const availableItems =
    items.filter(
      (item) =>
        item.status ===
        "Available"
    ).length;

  const categoryCount =
    new Set(
      items.map(
        (item) =>
          item.category
      )
    ).size;

  return (
    <section className="menu-page">
      <div className="admin-page-header menu-page__header">
        <div>
          <span className="menu-page__eyebrow">
            MENU MANAGEMENT
          </span>

          <h1>Menu</h1>

          <p>
            Manage Pizza Palace products,
            pricing and availability.
          </p>
        </div>

        <button
          type="button"
          className="menu-add-button"
          onClick={
            openAddModal
          }
        >
          <Plus size={17} />

          <span>
            Add Menu Item
          </span>
        </button>
      </div>

      {error && (
        <div className="menu-error">
          <span>
            {error}
          </span>

          <button
            type="button"
            onClick={() =>
              setError("")
            }
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="menu-stats">
        <div className="menu-stat">
          <span>
            Total Items
          </span>

          <strong>
            {items.length}
          </strong>
        </div>

        <div className="menu-stat">
          <span>
            Available
          </span>

          <strong>
            {availableItems}
          </strong>
        </div>

        <div className="menu-stat">
          <span>
            Active
          </span>

          <strong>
            {activeItems}
          </strong>
        </div>

        <div className="menu-stat">
          <span>
            Categories
          </span>

          <strong>
            {categoryCount}
          </strong>
        </div>
      </div>

      <section className="menu-panel">
        <div className="menu-toolbar">
          <div className="menu-search">
            <Search size={16} />

            <input
              type="search"
              placeholder="Search menu..."
              value={search}
              onChange={(
                event
              ) =>
                setSearch(
                  event.target.value
                )
              }
            />
          </div>

          <div className="menu-filters">
            <button
              type="button"
              className={
                categoryFilter ===
                "All"
                  ? "menu-filter menu-filter--active"
                  : "menu-filter"
              }
              onClick={() =>
                setCategoryFilter(
                  "All"
                )
              }
            >
              All
            </button>

            {categories.map(
              (category) => (
                <button
                  type="button"
                  key={
                    category.id
                  }
                  className={
                    categoryFilter ===
                    category.name
                      ? "menu-filter menu-filter--active"
                      : "menu-filter"
                  }
                  onClick={() =>
                    setCategoryFilter(
                      category.name
                    )
                  }
                >
                  {category.name}
                </button>
              )
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="menu-empty">
            <div className="menu-loading-spinner" />

            <h3>
              Loading menu...
            </h3>

            <p>
              Getting the latest
              menu items.
            </p>
          </div>
        ) : (
          <>
            <div className="menu-grid">
              {filteredItems.map(
                (item) => (
                  <article
                    className="menu-card"
                    key={item.id}
                  >
                    <div className="menu-card__image">
                      {item.image ? (
                        <img
                          src={
                            item.image
                          }
                          alt={
                            item.name
                          }
                        />
                      ) : (
                        <div className="menu-card__no-image">
                          <ImageIcon
                            size={28}
                          />

                          <span>
                            No image
                          </span>
                        </div>
                      )}

                      <div className="menu-card__badges">
                        <button
                          type="button"
                          className={`menu-badge menu-badge--status ${
                            item.status ===
                            "Available"
                              ? "menu-badge--available"
                              : "menu-badge--unavailable"
                          }`}
                          onClick={() =>
                            handleToggleStatus(
                              item
                            )
                          }
                        >
                          {item.status}
                        </button>
                      </div>
                    </div>

                    <div className="menu-card__body">
                      <div className="menu-card__category">
                        {
                          item.categoryName
                        }
                      </div>

                      <div className="menu-card__title-row">
                        <h3>
                          {item.name}
                        </h3>

                        <strong>
                          {formatPrice(
                            item.price
                          )}
                        </strong>
                      </div>

                      <p>
                        {
                          item.description
                        }
                      </p>

                      <div className="menu-card__footer">
                        <span className="menu-feature-button">
                          {item.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>

                        <div className="menu-card__actions">
                          <button
                            type="button"
                            className="menu-action-button"
                            onClick={() =>
                              openEditModal(
                                item
                              )
                            }
                            aria-label={`Edit ${item.name}`}
                          >
                            <Edit3
                              size={
                                15
                              }
                            />
                          </button>

                          <button
                            type="button"
                            className="menu-action-button menu-action-button--delete"
                            onClick={() =>
                              handleDelete(
                                item
                              )
                            }
                            disabled={
                              isDeleting ===
                              item.id
                            }
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2
                              size={
                                15
                              }
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>

            {filteredItems.length ===
              0 && (
              <div className="menu-empty">
                <Search
                  size={24}
                />

                <h3>
                  No menu items found
                </h3>

                <p>
                  Try another search
                  or category.
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {modalOpen && (
        <div
          className="menu-modal-overlay"
          onMouseDown={(
            event
          ) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeModal();
            }
          }}
        >
          <div
            className="menu-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-modal-title"
          >
            <div className="menu-modal__header">
              <div>
                <span>
                  {editingItem
                    ? "EDIT PRODUCT"
                    : "NEW PRODUCT"}
                </span>

                <h2 id="menu-modal-title">
                  {editingItem
                    ? "Edit Menu Item"
                    : "Add Menu Item"}
                </h2>
              </div>

              <button
                type="button"
                className="menu-modal__close"
                onClick={
                  closeModal
                }
                disabled={
                  isSaving
                }
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form
              className="menu-form"
              onSubmit={
                handleSubmit
              }
            >
              <div className="menu-form__grid">
                <label className="menu-form__field menu-form__field--wide">
                  <span>
                    Item Name
                    <b>*</b>
                  </span>

                  <input
                    type="text"
                    value={
                      form.name
                    }
                    placeholder="e.g. Chicken Fajita Pizza"
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          name:
                            event
                              .target
                              .value,
                        })
                      )
                    }
                    required
                  />
                </label>

                <label className="menu-form__field">
                  <span>
                    Category
                    <b>*</b>
                  </span>

                  <select
                    value={
                      form.category
                    }
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          category:
                            event
                              .target
                              .value,
                        })
                      )
                    }
                    required
                  >
                    <option value="">
                      Select category
                    </option>

                    {categories.map(
                      (
                        category
                      ) => (
                        <option
                          key={
                            category.id
                          }
                          value={String(
                            category.id
                          )}
                        >
                          {
                            category.name
                          }
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="menu-form__field">
                  <span>
                    Price
                    <b>*</b>
                  </span>

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={
                      form.price
                    }
                    placeholder="1499"
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          price:
                            event
                              .target
                              .value,
                        })
                      )
                    }
                    required
                  />
                </label>

                <div className="menu-form__field menu-form__field--wide">
                  <span>
                    Product Image
                  </span>

                  <div className="menu-image-upload">
                    {form.image ? (
                      <div className="menu-image-preview">
                        <img
                          src={
                            form.image
                          }
                          alt="Menu preview"
                        />

                        <button
                          type="button"
                          className="menu-image-remove"
                          onClick={
                            removeImage
                          }
                          aria-label="Remove image"
                        >
                          <X
                            size={
                              15
                            }
                          />
                        </button>
                      </div>
                    ) : (
                      <label className="menu-upload-box">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/jpg"
                          onChange={
                            handleImageUpload
                          }
                        />

                        <span className="menu-upload-icon">
                          <Upload
                            size={
                              21
                            }
                          />
                        </span>

                        <strong>
                          Upload product
                          image
                        </strong>

                        <small>
                          PNG, JPG or
                          WEBP · Max
                          5 MB
                        </small>
                      </label>
                    )}
                  </div>
                </div>

                <label className="menu-form__field menu-form__field--wide">
                  <span>
                    Description
                    <b>*</b>
                  </span>

                  <textarea
                    rows={4}
                    value={
                      form.description
                    }
                    placeholder="Describe the menu item..."
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          description:
                            event
                              .target
                              .value,
                        })
                      )
                    }
                    required
                  />
                </label>

                <div className="menu-form__field">
                  <span>
                    Status
                  </span>

                  <select
                    value={
                      form.status
                    }
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          status:
                            event
                              .target
                              .value as MenuStatus,
                        })
                      )
                    }
                  >
                    <option value="Available">
                      Available
                    </option>

                    <option value="Unavailable">
                      Unavailable
                    </option>
                  </select>
                </div>

                <div className="menu-checkbox">
                  <span>
                    <strong>
                      Menu item
                    </strong>

                    <small>
                      Item will be
                      managed directly
                      through the
                      backend menu.
                    </small>
                  </span>
                </div>
              </div>

              <div className="menu-form__actions">
                <button
                  type="button"
                  className="menu-cancel-button"
                  onClick={
                    closeModal
                  }
                  disabled={
                    isSaving
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="menu-save-button"
                  disabled={
                    isSaving
                  }
                >
                  {isSaving
                    ? "Saving..."
                    : editingItem
                    ? "Save Changes"
                    : "Add Menu Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Menu;