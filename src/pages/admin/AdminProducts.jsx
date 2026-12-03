import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminProducts.css";

// Initial product form values.
const initialFormData = {
  name: "",
  price: "",
  category: "",
  description: "",
};

const PRODUCT_CATEGORIES = ["Shirts", "Trousers", "T-Shirts", "Sweatshirts"];

// THREADS standard clothing sizes and inventory defaults.
const createInitialVariants = () => [
  { size: "S", availableQuantity: "", reorderLevel: 2 },
  { size: "M", availableQuantity: "", reorderLevel: 2 },
  { size: "L", availableQuantity: "", reorderLevel: 2 },
  { size: "XL", availableQuantity: "", reorderLevel: 2 },
];

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Product search state.
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  const [formData, setFormData] = useState({ ...initialFormData });
  const [variants, setVariants] = useState(createInitialVariants());

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [currentImageUrl, setCurrentImageUrl] = useState("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [rowActionId, setRowActionId] = useState(null);

  // Format product price in Indian currency.
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(price);

  // Resolve backend-hosted image paths.
  const getProductImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (/^https?:\/\//i.test(imageUrl)) {
      return imageUrl;
    }

    const apiBaseUrl = api.defaults.baseURL || "http://localhost:8086/api";
    const backendOrigin = apiBaseUrl.replace(/\/api\/?$/, "");

    return `${backendOrigin}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // Release temporary image preview URLs.
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Delay search requests while the admin is typing.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Load products when the page opens, pagination changes or search changes.
  useEffect(() => {
    let ignore = false;

    const loadProducts = async () => {
      try {
        const response = await api.get("/admin/products", {
          params: {
            page,
            size: 10,
            name: debouncedSearch || undefined,
          },
        });

        if (ignore) return;

        setProducts(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
        setError("");
      } catch (error) {
        if (ignore) return;

        console.error("Failed to fetch products:", error);

        setError(
          error.response?.data?.message ||
            "Unable to load products. Please try again.",
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadProducts();

    return () => {
      ignore = true;
    };
  }, [page, debouncedSearch]);

  // Refresh the current product listing.
  const refreshProducts = async () => {
    try {
      const response = await api.get("/admin/products", {
        params: {
          page,
          size: 10,
          name: debouncedSearch || undefined,
        },
      });

      setProducts(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);
      setError("");
    } catch (error) {
      console.error("Failed to refresh products:", error);

      setError(
        error.response?.data?.message ||
          "Unable to load products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset the product form.
  const resetForm = () => {
    setFormData({ ...initialFormData });
    setVariants(createInitialVariants());
    setImageFile(null);
    setImagePreview("");
    setCurrentImageUrl("");
    setFormError("");
    setIsEditMode(false);
    setEditingProductId(null);
  };

  // Open the Add Product modal.
  const handleOpenModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // Close the product modal.
  const handleCloseModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    resetForm();
  };

  // Update product detail fields.
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Normalize older category labels to the current category options.
  const normalizeCategory = (category) => {
    const value = (category || "").trim().toLowerCase();

    if (["t-shirt", "t shirts", "t-shirts"].includes(value)) {
      return "T-Shirts";
    }

    const matchingCategory = PRODUCT_CATEGORIES.find(
      (item) => item.toLowerCase() === value,
    );

    return matchingCategory || "";
  };

  // Select and validate the product image.
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file.");
      return;
    }

    setFormError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Remove a newly selected image.
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
    setFormError("");
  };

  // Update starting inventory fields.
  const handleVariantChange = (index, field, value) => {
    const updatedValue = field === "size" ? value.toUpperCase() : value;

    setVariants((previous) =>
      previous.map((variant, variantIndex) =>
        variantIndex === index
          ? { ...variant, [field]: updatedValue }
          : variant,
      ),
    );
  };

  // Validate common product fields.
  const validateProductDetails = () => {
    if (!formData.name.trim()) {
      setFormError("Please enter a product name.");
      return false;
    }

    if (
      !formData.price ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0 ||
      Number(formData.price) > 9999999999.99
    ) {
      setFormError("Please enter a valid product price.");
      return false;
    }

    if (!PRODUCT_CATEGORIES.includes(formData.category)) {
      setFormError("Please select a valid product category.");
      return false;
    }

    if (formData.description.trim().length > 1000) {
      setFormError("Description cannot exceed 1000 characters.");
      return false;
    }

    return true;
  };

  // Create a product with its initial variants and stock.
  const handleCreateProduct = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!validateProductDetails()) return;

    if (!imageFile) {
      setFormError("Please upload a product image.");
      return;
    }

    const cleanedVariants = variants.map((variant) => ({
      size: variant.size.trim().toUpperCase(),
      availableQuantity:
        variant.availableQuantity === ""
          ? 0
          : Number(variant.availableQuantity),
      reorderLevel: Number(variant.reorderLevel),
    }));

    const expectedSizes = ["S", "M", "L", "XL"];

    const sizesAreValid = cleanedVariants.every(
      (variant, index) => variant.size === expectedSizes[index],
    );

    if (!sizesAreValid) {
      setFormError("THREADS standard sizes must be S, M, L and XL.");
      return;
    }

    if (
      cleanedVariants.some(
        (variant) =>
          !Number.isInteger(variant.availableQuantity) ||
          !Number.isInteger(variant.reorderLevel) ||
          variant.availableQuantity < 0 ||
          variant.reorderLevel < 0 ||
          variant.availableQuantity > 1000000 ||
          variant.reorderLevel > 1000000,
      )
    ) {
      setFormError(
        "Stock quantities and restock levels must be whole numbers between 0 and 1,000,000.",
      );
      return;
    }

    const productData = {
      name: formData.name.trim(),
      price: Number(formData.price),
      category: formData.category,
      description: formData.description.trim() || null,
      variants: cleanedVariants,
    };

    const multipartData = new FormData();

    multipartData.append(
      "product",
      new Blob([JSON.stringify(productData)], {
        type: "application/json",
      }),
    );

    multipartData.append("image", imageFile);

    try {
      setSaving(true);

      await api.post("/admin/products", multipartData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setIsModalOpen(false);
      resetForm();

      if (page === 0) {
        setLoading(true);
        await refreshProducts();
      } else {
        setLoading(true);
        setPage(0);
      }
    } catch (error) {
      console.error("Failed to create product:", error);

      setFormError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to create product. Please check the details and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Load a product and its existing variants before editing.
  const handleEditProduct = async (product) => {
    try {
      setRowActionId(product.id);
      setError("");

      const response = await api.get(`/admin/products/${product.id}`);
      const details = response.data;

      setFormData({
        name: details.name || "",
        price: details.price ?? "",
        category: normalizeCategory(details.category),
        description: details.description || "",
      });

      setCurrentImageUrl(details.imageUrl || "");
      setImageFile(null);
      setImagePreview("");

      // Existing variants and inventory are deliberately not editable here.
      setVariants(createInitialVariants());

      setEditingProductId(product.id);
      setIsEditMode(true);
      setFormError("");
      setIsModalOpen(true);
    } catch (error) {
      console.error("Failed to load product details:", error);

      setError(
        error.response?.data?.message ||
          "Unable to load product details. Please try again.",
      );
    } finally {
      setRowActionId(null);
    }
  };

  // Update product details and optionally replace its image.
  const handleUpdateProduct = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!validateProductDetails()) return;

    try {
      setSaving(true);

      // Keep the existing image URL unless a replacement is uploaded.
      await api.put(`/admin/products/${editingProductId}`, {
        name: formData.name.trim(),
        price: Number(formData.price),
        category: formData.category,
        description: formData.description.trim() || null,
        imageUrl: currentImageUrl || null,
      });

      // Image replacement is a separate backend endpoint.
      if (imageFile) {
        const imageData = new FormData();
        imageData.append("image", imageFile);

        try {
          await api.put(
            `/admin/products/${editingProductId}/image`,
            imageData,
            {
              headers: { "Content-Type": "multipart/form-data" },
            },
          );
        } catch (imageError) {
          console.error(
            "Product details saved, but image replacement failed:",
            imageError,
          );

          setFormError(
            "Product details were saved, but the image could not be replaced. Please try uploading the image again.",
          );

          setSaving(false);
          await refreshProducts();
          return;
        }
      }

      setIsModalOpen(false);
      resetForm();
      setLoading(true);
      await refreshProducts();
    } catch (error) {
      console.error("Failed to update product:", error);

      setFormError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to update product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate a product.
  const handleStatusChange = async (product) => {
    const newStatus = !product.active;

    try {
      setRowActionId(product.id);
      setError("");

      await api.patch(`/admin/products/${product.id}/status`, null, {
        params: { active: newStatus },
      });

      await refreshProducts();
    } catch (error) {
      console.error("Failed to update product status:", error);

      setError(
        error.response?.data?.message ||
          "Unable to update product status. Please try again.",
      );
    } finally {
      setRowActionId(null);
    }
  };

  // Soft-delete a product by setting it inactive.
  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Hide "${product.name}" from the storefront?\n\nThis is a soft delete. The product and its order history remain in the database, and it can be activated again later.`,
    );

    if (!confirmed) return;

    try {
      setRowActionId(product.id);
      setError("");

      await api.delete(`/admin/products/${product.id}`);

      await refreshProducts();
    } catch (error) {
      console.error("Failed to delete product:", error);

      setError(
        error.response?.data?.message ||
          "Unable to delete product. Please try again.",
      );
    } finally {
      setRowActionId(null);
    }
  };

  // Retry loading products.
  const handleRetry = () => {
    setLoading(true);
    refreshProducts();
  };

  // Change product listing page.
  const handlePageChange = (newPage) => {
    setLoading(true);
    setPage(newPage);
  };

  // Clear product search and return to the first page.
  const handleClearSearch = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setPage(0);
    setLoading(true);
  };

  const displayedImage = imagePreview || getProductImageUrl(currentImageUrl);

  return (
    <section className="admin-content admin-products-page">
      <div className="admin-products-heading">
        <div>
          <span className="admin-section-label">PRODUCT CATALOGUE</span>
          <h1>Products Management</h1>
          <p>Manage your products and their availability.</p>
        </div>

        <button className="admin-add-product-btn" onClick={handleOpenModal}>
          <span>+</span> Add Product
        </button>
      </div>

      {!error && (
        <div className="admin-products-summary">
          <div className="admin-product-summary-card">
            <span>Total Products</span>
            <strong>{totalElements}</strong>
          </div>

          <div className="admin-product-summary-card">
            <span>Active on This Page</span>
            <strong>
              {products.filter((product) => product.active).length}
            </strong>
          </div>

          <div className="admin-product-summary-card">
            <span>Inactive on This Page</span>
            <strong>
              {products.filter((product) => !product.active).length}
            </strong>
          </div>
        </div>
      )}

      <div className="admin-products-table-section">
        <div className="admin-products-table-heading">
          <div>
            <h2>All Products</h2>
            <span>Manage your product catalogue</span>
          </div>

          <span className="admin-products-count">{totalElements} Products</span>
        </div>

        {/* Product search */}
        <div className="admin-products-search">
          <div className="admin-products-search-input">
            <span className="admin-search-icon">⌕</span>

            <input
              type="search"
              placeholder="Search products by name..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(0);
                setLoading(true);
              }}
              aria-label="Search products by name"
            />

            {searchTerm && (
              <button
                type="button"
                className="admin-search-clear"
                onClick={handleClearSearch}
                aria-label="Clear product search"
              >
                ×
              </button>
            )}
          </div>

          {searchTerm && (
            <span className="admin-search-hint">
              Searching for "{searchTerm}"
            </span>
          )}
        </div>

        {error && !loading ? (
          <div className="admin-products-error">
            <p>{error}</p>
            <button onClick={handleRetry}>Try Again</button>
          </div>
        ) : loading ? (
          <div className="admin-products-message">
            <div className="admin-products-loader"></div>
            <span>Loading products...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="admin-products-message">
            <h3>
              {debouncedSearch ? "No Matching Products" : "No Products Found"}
            </h3>
            <p>
              {debouncedSearch
                ? `No products found matching "${debouncedSearch}".`
                : "Your product catalogue is currently empty."}
            </p>
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>PRICE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-info">
                        {product.imageUrl ? (
                          <img
                            src={getProductImageUrl(product.imageUrl)}
                            alt={product.name}
                          />
                        ) : (
                          <div className="admin-product-image-placeholder">
                            No Image
                          </div>
                        )}

                        <div className="admin-product-details">
                          <strong>{product.name}</strong>
                          <span>Product ID: #{product.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="admin-product-category">
                        {product.category}
                      </span>
                    </td>

                    <td className="admin-product-price">
                      {formatPrice(product.price)}
                    </td>

                    <td>
                      <span
                        className={`admin-product-status ${
                          product.active ? "active" : "inactive"
                        }`}
                      >
                        <span className="admin-status-dot"></span>
                        {product.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          className="admin-product-action-btn edit"
                          onClick={() => handleEditProduct(product)}
                          disabled={rowActionId !== null}
                        >
                          {rowActionId === product.id
                            ? "Please wait..."
                            : "Edit"}
                        </button>

                        <button
                          className={`admin-product-status-btn ${
                            product.active ? "deactivate" : "activate"
                          }`}
                          onClick={() => handleStatusChange(product)}
                          disabled={rowActionId !== null}
                        >
                          {product.active ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          className="admin-product-action-btn delete"
                          onClick={() => handleDeleteProduct(product)}
                          disabled={rowActionId !== null}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="admin-products-pagination">
            <span>
              Showing page {page + 1} of {totalPages}
            </span>

            <div>
              <button
                disabled={page === 0}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </button>

              <button
                disabled={page + 1 >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          className="admin-product-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <div
            className="admin-product-modal admin-product-modal-expanded"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-modal-title"
          >
            <div className="admin-product-modal-header">
              <div>
                <span>THREADS INVENTORY</span>
                <h2 id="admin-product-modal-title">
                  {isEditMode ? "Edit Product" : "Add New Product"}
                </h2>
                <p>
                  {isEditMode
                    ? "Update product details and product photograph."
                    : "Add product details, images, sizes and starting inventory."}
                </p>
              </div>

              <button
                type="button"
                className="admin-product-modal-close"
                onClick={handleCloseModal}
                disabled={saving}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form
              className="admin-product-form"
              onSubmit={isEditMode ? handleUpdateProduct : handleCreateProduct}
            >
              {/* Product image upload */}
              <div className="admin-product-form-field">
                <label htmlFor="product-image">
                  Product Image {isEditMode ? "(Optional)" : "*"}
                </label>

                <div className="admin-product-upload-area">
                  {displayedImage ? (
                    <div className="admin-product-image-preview">
                      <img src={displayedImage} alt="Product preview" />

                      {imageFile && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          disabled={saving}
                        >
                          Remove selected image
                        </button>
                      )}
                    </div>
                  ) : (
                    <label
                      className="admin-product-upload-label"
                      htmlFor="product-image"
                    >
                      <span className="admin-product-upload-icon">+</span>
                      <strong>Choose product image</strong>
                      <span>Browse images from your computer</span>
                    </label>
                  )}

                  <input
                    id="product-image"
                    className="admin-product-file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={saving}
                  />

                  {displayedImage && (
                    <label
                      className="admin-product-change-image"
                      htmlFor="product-image"
                    >
                      {imageFile ? "Choose another image" : "Replace image"}
                    </label>
                  )}
                </div>

                <span className="admin-product-form-hint">
                  {isEditMode
                    ? "Leave unchanged to keep the current product image."
                    : "Select a clear product photograph. It will be uploaded to your THREADS backend."}
                </span>
              </div>

              {/* Product details */}
              <div className="admin-product-form-field">
                <label htmlFor="product-name">Product Name *</label>

                <input
                  id="product-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Classic Formal Shirt"
                  value={formData.name}
                  onChange={handleInputChange}
                  maxLength={150}
                  required
                  disabled={saving}
                />
              </div>

              <div className="admin-product-form-row">
                <div className="admin-product-form-field">
                  <label htmlFor="product-price">Price (₹) *</label>

                  <input
                    id="product-price"
                    name="price"
                    type="number"
                    placeholder="1299"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0.01"
                    max="9999999999.99"
                    step="0.01"
                    required
                    disabled={saving}
                  />
                </div>

                <div className="admin-product-form-field">
                  <label htmlFor="product-category">Category *</label>

                  <select
                    id="product-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    disabled={saving}
                  >
                    <option value="">Select category</option>
                    {PRODUCT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-product-form-field">
                <label htmlFor="product-description">Description</label>

                <textarea
                  id="product-description"
                  name="description"
                  placeholder="Write a short description about this product..."
                  value={formData.description}
                  onChange={handleInputChange}
                  maxLength={1000}
                  rows={4}
                  disabled={saving}
                />
              </div>

              {/* Initial variants are only created with new products. */}
              {!isEditMode ? (
                <div className="admin-product-variants-section">
                  <div className="admin-product-variants-heading">
                    <div>
                      <h3>Sizes & Inventory</h3>
                      <p>Enter starting stock for each standard size.</p>
                    </div>
                  </div>

                  <div className="admin-product-variant-list">
                    {variants.map((variant, index) => (
                      <div
                        className="admin-product-variant-row"
                        key={variant.size}
                      >
                        <div className="admin-product-variant-field">
                          <label htmlFor={`variant-size-${index}`}>
                            Size *
                          </label>
                          <input
                            id={`variant-size-${index}`}
                            type="text"
                            value={variant.size}
                            readOnly
                            aria-label={`Size ${variant.size}`}
                          />
                        </div>

                        <div className="admin-product-variant-field">
                          <label htmlFor={`variant-quantity-${index}`}>
                            Stock
                          </label>
                          <input
                            id={`variant-quantity-${index}`}
                            type="number"
                            min="0"
                            max="1000000"
                            step="1"
                            placeholder="0"
                            value={variant.availableQuantity}
                            onChange={(event) =>
                              handleVariantChange(
                                index,
                                "availableQuantity",
                                event.target.value,
                              )
                            }
                            disabled={saving}
                          />
                        </div>

                        <div className="admin-product-variant-field">
                          <label htmlFor={`variant-reorder-${index}`}>
                            Restock *
                          </label>
                          <input
                            id={`variant-reorder-${index}`}
                            type="number"
                            min="0"
                            max="1000000"
                            step="1"
                            value={variant.reorderLevel}
                            onChange={(event) =>
                              handleVariantChange(
                                index,
                                "reorderLevel",
                                event.target.value,
                              )
                            }
                            required
                            disabled={saving}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <span className="admin-product-form-hint">
                    THREADS standard sizes: S, M, L and XL. Blank stock fields
                    are saved as zero. SKUs are generated automatically.
                  </span>
                </div>
              ) : (
                <div className="admin-product-edit-inventory-note">
                  <strong>Existing sizes & inventory are preserved</strong>
                  <p>
                    Editing product details will not change existing variants,
                    SKUs, available stock, reserved stock or restock levels.
                    Manage stock separately in Inventory.
                  </p>
                </div>
              )}

              {/* Form validation and actions */}
              {formError && (
                <div className="admin-product-form-error">{formError}</div>
              )}

              <div className="admin-product-form-actions">
                <button
                  type="button"
                  className="admin-product-cancel-btn"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-product-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? isEditMode
                      ? "Updating Product..."
                      : "Uploading Product..."
                    : isEditMode
                      ? "Save Changes"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminProducts;
