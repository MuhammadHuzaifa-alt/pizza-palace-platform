import {
  Edit3,
  FolderOpen,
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

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import {
  API_ORIGIN,
  adminRequest,
} from "../api/adminApi";

import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/categories.css";

type CategoryStatus =
  | "Active"
  | "Inactive";

interface Category {
  id: number;
  name: string;
  description: string;
  image: string;
  itemCount: number;
  activeItemCount: number;
  status: CategoryStatus;
}

interface CategoryApi {
  id: number;
  name: string;
  description?: string;
  image?: string | null;
  is_active: boolean;
  item_count?: number;
  active_item_count?: number;
}

interface CategoriesResponse {
  results?: CategoryApi[];
  data?: CategoryApi[];
}

interface CategoryForm {
  name: string;
  description: string;
  image: string;
  imageFile: File | null;
  status: CategoryStatus;
}

interface DeleteCategoryResponse {
  detail?: string;
}

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  image: "",
  imageFile: null,
  status: "Active",
};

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

  if (image.startsWith("/")) {
    return `${API_ORIGIN}${image}`;
  }

  return `${API_ORIGIN}/${image}`;
}

function getCategories(
  response:
    | CategoriesResponse
    | CategoryApi[]
): CategoryApi[] {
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

function normalizeCategory(
  category: CategoryApi
): Category {
  return {
    id: Number(category.id),
    name: category.name || "",
    description:
      category.description || "",
    image: normalizeImageUrl(
      category.image
    ),
    itemCount:
      Number(category.item_count) || 0,
    activeItemCount:
      Number(
        category.active_item_count
      ) || 0,
    status: category.is_active
      ? "Active"
      : "Inactive",
  };
}

function Categories() {
  const {
    isAuthenticated,
    accessToken,
  } = useAdminAuth();

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<
      "All" | CategoryStatus
    >("All");

  const [modalOpen, setModalOpen] =
    useState(false);

  const [
    editingCategory,
    setEditingCategory,
  ] = useState<Category | null>(
    null
  );

  const [form, setForm] =
    useState<CategoryForm>(
      emptyForm
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [isDeleting, setIsDeleting] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const loadCategories =
    useCallback(async () => {
      if (!accessToken || !isAuthenticated) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const response =
          await adminRequest<
            CategoriesResponse |
            CategoryApi[]
          >(
            "/menu/categories/",
            {
              method: "GET",
              token: accessToken,
            }
          );

        const apiCategories =
          getCategories(response);

        setCategories(
          apiCategories.map(
            normalizeCategory
          )
        );
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load categories."
        );
      } finally {
        setIsLoading(false);
      }
    }, [
      accessToken,
      isAuthenticated,
    ]);

  useEffect(() => {
    if (!accessToken || !isAuthenticated) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
       loadCategories();
  }, [
    accessToken,
    isAuthenticated,
    loadCategories,
  ]);

  const filteredCategories =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return categories.filter(
        (category) => {
          const matchesSearch =
            !query ||
            category.name
              .toLowerCase()
              .includes(query) ||
            category.description
              .toLowerCase()
              .includes(query);

          const matchesStatus =
            statusFilter === "All" ||
            category.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      categories,
      search,
      statusFilter,
    ]);

  const openAddModal = () => {
    setEditingCategory(null);

    setForm({
      ...emptyForm,
    });

    setError("");
    setModalOpen(true);
  };

  const openEditModal = (
    category: Category
  ) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description:
        category.description,
      image: category.image,
      imageFile: null,
      status: category.status,
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) {
      return;
    }

    setModalOpen(false);
    setEditingCategory(null);
    setForm({
      ...emptyForm,
    });
  };

  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>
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
      URL.createObjectURL(file);

    setForm((current) => ({
      ...current,
      image: imageUrl,
      imageFile: file,
    }));
  };

  const removeImage = () => {
    setForm((current) => ({
      ...current,
      image: "",
      imageFile: null,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!accessToken) {
      setError(
        "Admin authentication is required."
      );
      return;
    }

    if (
      !form.name.trim() ||
      !form.description.trim()
    ) {
      window.alert(
        "Please complete all required fields."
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
        "description",
        form.description.trim()
      );

      formData.append(
        "is_active",
        form.status === "Active"
          ? "true"
          : "false"
      );

      if (form.imageFile) {
        formData.append(
          "image",
          form.imageFile
        );
      }

      if (editingCategory) {
        await adminRequest(
          `/menu/categories/${editingCategory.id}/`,
          {
            method: "PATCH",
            token: accessToken,
            body: formData,
          }
        );
      } else {
        await adminRequest(
          "/menu/categories/",
          {
            method: "POST",
            token: accessToken,
            body: formData,
          }
        );
      }

      closeModal();

      await loadCategories();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to save category."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (
    category: Category
  ) => {
    if (category.activeItemCount > 0) {
      const itemLabel =
        category.activeItemCount === 1
          ? "active menu item"
          : "active menu items";

      window.alert(
        `"${category.name}" contains ${category.activeItemCount} ${itemLabel} and cannot be deleted.`
      );

      return;
    }

    const hasHistoricalItems =
      category.itemCount > 0;

    const confirmationMessage =
      hasHistoricalItems
        ? `"${category.name}" has historical menu items. It will be archived instead of permanently deleted. Continue?`
        : `Delete "${category.name}" permanently?`;

    const confirmed =
      window.confirm(
        confirmationMessage
      );

    if (!confirmed) {
      return;
    }

    if (!accessToken) {
      setError(
        "Admin authentication is required."
      );
      return;
    }

    try {
      setIsDeleting(category.id);
      setError("");

      const response =
        await adminRequest<
          DeleteCategoryResponse
        >(
          `/menu/categories/${category.id}/`,
          {
            method: "DELETE",
            token: accessToken,
          }
        );

      if (
        !response ||
        Object.keys(response).length === 0
      ) {
        setCategories(
          (current) =>
            current.filter(
              (item) =>
                item.id !==
                category.id
            )
        );

        return;
      }

      if (response.detail) {
        setCategories(
          (current) =>
            current.map(
              (item) =>
                item.id === category.id
                  ? {
                      ...item,
                      status:
                        "Inactive",
                    }
                  : item
            )
        );

        window.alert(
          response.detail
        );
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to delete category."
      );
    } finally {
      setIsDeleting(null);
    }
  };

  const toggleStatus = async (
    category: Category
  ) => {
    if (!accessToken) {
      setError(
        "Admin authentication is required."
      );
      return;
    }

    const nextStatus =
      category.status === "Active"
        ? "Inactive"
        : "Active";

    try {
      setError("");

      await adminRequest(
        `/menu/categories/${category.id}/`,
        {
          method: "PATCH",
          token: accessToken,
          body: JSON.stringify({
            is_active:
              nextStatus === "Active",
          }),
        }
      );

      setCategories(
        (current) =>
          current.map(
            (currentCategory) =>
              currentCategory.id ===
              category.id
                ? {
                    ...currentCategory,
                    status:
                      nextStatus,
                  }
                : currentCategory
          )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to update category."
      );
    }
  };

  const totalItems =
    categories.reduce(
      (total, category) =>
        total + category.itemCount,
      0
    );

  const activeCategories =
    categories.filter(
      (category) =>
        category.status === "Active"
    ).length;

  return (
    <section className="categories-page">
      <div className="admin-page-header categories-page__header">
        <div>
          <span className="categories-page__eyebrow">
            MENU ORGANIZATION
          </span>

          <h1>Categories</h1>

          <p>
            Organize your menu items into
            manageable categories.
          </p>
        </div>

        <button
          type="button"
          className="categories-add-button"
          onClick={openAddModal}
        >
          <Plus size={17} />
          <span>Add Category</span>
        </button>
      </div>

      {error && (
        <div className="menu-error">
          <span>{error}</span>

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

      <div className="categories-stats">
        <div className="category-stat">
          <span>Total Categories</span>
          <strong>
            {categories.length}
          </strong>
        </div>

        <div className="category-stat">
          <span>Active</span>
          <strong>
            {activeCategories}
          </strong>
        </div>

        <div className="category-stat">
          <span>Inactive</span>
          <strong>
            {categories.length -
              activeCategories}
          </strong>
        </div>

        <div className="category-stat">
          <span>Menu Items</span>
          <strong>
            {totalItems}
          </strong>
        </div>
      </div>

      <section className="categories-panel">
        <div className="categories-toolbar">
          <div className="categories-search">
            <Search size={16} />

            <input
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />
          </div>

          <div className="categories-filters">
            {[
              "All",
              "Active",
              "Inactive",
            ].map((status) => (
              <button
                key={status}
                type="button"
                className={
                  statusFilter === status
                    ? "category-filter category-filter--active"
                    : "category-filter"
                }
                onClick={() =>
                  setStatusFilter(
                    status as
                      | "All"
                      | CategoryStatus
                  )
                }
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="categories-empty">
            <FolderOpen size={25} />

            <h3>
              Loading categories...
            </h3>

            <p>
              Getting the latest
              categories.
            </p>
          </div>
        ) : (
          <>
            <div className="categories-grid">
              {filteredCategories.map(
                (category) => (
                  <article
                    className="category-card"
                    key={category.id}
                  >
                    <div className="category-card__image">
                      {category.image ? (
                        <img
                          src={
                            category.image
                          }
                          alt={
                            category.name
                          }
                        />
                      ) : (
                        <div className="category-card__no-image">
                          <FolderOpen
                            size={30}
                          />

                          <span>
                            No image
                          </span>
                        </div>
                      )}

                      <div className="category-card__badges">
                        <button
                          type="button"
                          className={`category-badge category-badge--status ${
                            category.status ===
                            "Active"
                              ? "category-badge--active"
                              : "category-badge--inactive"
                          }`}
                          onClick={() =>
                            toggleStatus(
                              category
                            )
                          }
                        >
                          {
                            category.status
                          }
                        </button>
                      </div>
                    </div>

                    <div className="category-card__body">
                      <span className="category-card__id">
                        CAT-
                        {String(
                          category.id
                        ).padStart(
                          3,
                          "0"
                        )}
                      </span>

                      <div className="category-card__title-row">
                        <h3>
                          {
                            category.name
                          }
                        </h3>

                        <strong>
                          {
                            category.itemCount
                          }{" "}
                          items
                        </strong>
                      </div>

                      <p>
                        {
                          category.description
                        }
                      </p>

                      <div className="category-card__footer">
                        <span className="category-feature-button">
                          {
                            category.status
                          }
                        </span>

                        <div className="category-card__actions">
                          <button
                            type="button"
                            className="category-action-button"
                            onClick={() =>
                              openEditModal(
                                category
                              )
                            }
                            aria-label={`Edit ${category.name}`}
                          >
                            <Edit3
                              size={15}
                            />
                          </button>

                          <button
                            type="button"
                            className="category-action-button category-action-button--delete"
                            onClick={() =>
                              handleDelete(
                                category
                              )
                            }
                            disabled={
                              isDeleting ===
                              category.id
                            }
                            aria-label={`Delete ${category.name}`}
                          >
                            <Trash2
                              size={15}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>

            {filteredCategories.length ===
              0 && (
              <div className="categories-empty">
                <FolderOpen
                  size={25}
                />

                <h3>
                  No categories found
                </h3>

                <p>
                  Try another search or
                  filter.
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {modalOpen && (
        <div
          className="category-modal-overlay"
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
            className="category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <div className="category-modal__header">
              <div>
                <span>
                  {editingCategory
                    ? "EDIT CATEGORY"
                    : "NEW CATEGORY"}
                </span>

                <h2 id="category-modal-title">
                  {editingCategory
                    ? "Edit Category"
                    : "Add Category"}
                </h2>
              </div>

              <button
                type="button"
                className="category-modal__close"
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
              className="category-form"
              onSubmit={
                handleSubmit
              }
            >
              <div className="category-form__grid">
                <label className="category-form__field category-form__field--wide">
                  <span>
                    Category Name
                    <b>*</b>
                  </span>

                  <input
                    type="text"
                    value={
                      form.name
                    }
                    placeholder="e.g. Pizza"
                    onChange={(event) =>
                      setForm(
                        (current) => ({
                          ...current,
                          name: event
                            .target
                            .value,
                        })
                      )
                    }
                    required
                  />
                </label>

                <div className="category-form__field category-form__field--wide">
                  <span>
                    Category Image
                  </span>

                  <div className="category-image-upload">
                    {form.image ? (
                      <div className="category-image-preview">
                        <img
                          src={
                            form.image
                          }
                          alt="Category preview"
                        />

                        <button
                          type="button"
                          className="category-image-remove"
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
                      <label className="category-upload-box">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/jpg"
                          onChange={
                            handleImageUpload
                          }
                        />

                        <span className="category-upload-icon">
                          <Upload
                            size={
                              21
                            }
                          />
                        </span>

                        <strong>
                          Upload category
                          image
                        </strong>

                        <small>
                          PNG, JPG or WEBP ·
                          Max 5 MB
                        </small>
                      </label>
                    )}
                  </div>
                </div>

                <label className="category-form__field category-form__field--wide">
                  <span>
                    Description
                    <b>*</b>
                  </span>

                  <textarea
                    rows={4}
                    value={
                      form.description
                    }
                    placeholder="Describe this category..."
                    onChange={(event) =>
                      setForm(
                        (current) => ({
                          ...current,
                          description:
                            event.target
                              .value,
                        })
                      )
                    }
                    required
                  />
                </label>

                <div className="category-form__field">
                  <span>
                    Status
                  </span>

                  <select
                    value={
                      form.status
                    }
                    onChange={(event) =>
                      setForm(
                        (current) => ({
                          ...current,
                          status:
                            event.target
                              .value as CategoryStatus,
                        })
                      )
                    }
                  >
                    <option value="Active">
                      Active
                    </option>

                    <option value="Inactive">
                      Inactive
                    </option>
                  </select>
                </div>
              </div>

              <div className="category-form__actions">
                <button
                  type="button"
                  className="category-cancel-button"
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
                  className="category-save-button"
                  disabled={
                    isSaving
                  }
                >
                  {isSaving
                    ? "Saving..."
                    : editingCategory
                    ? "Save Changes"
                    : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Categories;