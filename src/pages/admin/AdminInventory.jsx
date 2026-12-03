import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import "./AdminInventory.css";

function AdminInventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantityToAdd, setQuantityToAdd] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Number formatting
  const formatNumber = (value) =>
    new Intl.NumberFormat("en-IN").format(value || 0);

  // Inventory API calls
  const loadInventory = useCallback(async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) {
      setRefreshing(true);
    }

    try {
      const response = await api.get("/inventory");
      setInventory(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (err) {
      console.error("Failed to fetch inventory:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load inventory. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial inventory loading
  useEffect(() => {
    let isActive = true;

    api
      .get("/inventory")
      .then((response) => {
        if (isActive) {
          setInventory(Array.isArray(response.data) ? response.data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (isActive) {
          console.error("Failed to fetch inventory:", err);
          setError(
            err.response?.data?.message ||
              "Unable to load inventory. Please try again.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Inventory summary calculations
  const summary = useMemo(() => {
    const availableUnits = inventory.reduce(
      (total, item) => total + item.availableQuantity,
      0,
    );

    const reservedUnits = inventory.reduce(
      (total, item) => total + item.reservedQuantity,
      0,
    );

    const lowStockCount = inventory.filter((item) => item.lowStock).length;

    const outOfStockCount = inventory.filter(
      (item) => item.availableQuantity === 0,
    ).length;

    return {
      totalVariants: inventory.length,
      availableUnits,
      reservedUnits,
      lowStockCount,
      outOfStockCount,
    };
  }, [inventory]);

  // Search and stock filter logic
  const filteredInventory = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return inventory.filter((item) => {
      const matchesSearch =
        !search ||
        item.productName?.toLowerCase().includes(search) ||
        item.sku?.toLowerCase().includes(search) ||
        item.size?.toLowerCase().includes(search);

      let matchesFilter = true;

      if (activeFilter === "low") {
        matchesFilter = item.lowStock && item.availableQuantity > 0;
      } else if (activeFilter === "out") {
        matchesFilter = item.availableQuantity === 0;
      }

      return matchesSearch && matchesFilter;
    });
  }, [inventory, searchTerm, activeFilter]);

  // Group variants under their products
  const groupedInventory = useMemo(() => {
    const groups = new Map();

    filteredInventory.forEach((item) => {
      const productKey = item.productId ?? item.productName;

      if (!groups.has(productKey)) {
        groups.set(productKey, {
          productId: item.productId,
          productName: item.productName,
          variants: [],
        });
      }

      groups.get(productKey).variants.push(item);
    });

    return Array.from(groups.values());
  }, [filteredInventory]);

  // Stock modal controls
  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setQuantityToAdd("");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setSelectedItem(null);
    setQuantityToAdd("");
    setFormError("");
  };

  // Add stock to an individual product size
  const handleAddStock = async (event) => {
    event.preventDefault();

    const quantity = Number(quantityToAdd);

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setFormError("Please enter a valid positive whole number.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      await api.put(`/inventory/variant/${selectedItem.variantId}`, {
        quantityToAdd: quantity,
      });

      setIsModalOpen(false);
      setSelectedItem(null);
      setQuantityToAdd("");

      await loadInventory();
    } catch (err) {
      console.error("Failed to update stock:", err);
      setFormError(
        err.response?.data?.message || "Unable to add stock. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Refresh and retry controls
  const handleRefresh = () => {
    if (!refreshing && !loading) {
      loadInventory(true);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    loadInventory();
  };

  // Inventory page UI
  return (
    <section className="admin-content admin-inventory-page">
      {/* Page heading */}
      <div className="admin-inventory-heading">
        <div>
          <span className="admin-section-label">STOCK MANAGEMENT</span>
          <h1>Inventory Management</h1>
          <p>Monitor stock levels and manage product availability.</p>
        </div>

        <button
          className="admin-inventory-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing || loading}
        >
          <span className={refreshing ? "refresh-spinning" : ""}>↻</span>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Inventory summary */}
      <div className="admin-inventory-summary">
        <div className="admin-inventory-summary-card">
          <span>Total Variants</span>
          <strong>{formatNumber(summary.totalVariants)}</strong>
          <small>Tracked product sizes</small>
        </div>

        <div className="admin-inventory-summary-card">
          <span>Available Units</span>
          <strong>{formatNumber(summary.availableUnits)}</strong>
          <small>Units available for sale</small>
        </div>

        <div className="admin-inventory-summary-card">
          <span>Reserved Units</span>
          <strong>{formatNumber(summary.reservedUnits)}</strong>
          <small>Units reserved for orders</small>
        </div>

        <div className="admin-inventory-summary-card">
          <span>Low Stock</span>
          <strong>{formatNumber(summary.lowStockCount)}</strong>
          <small>{formatNumber(summary.outOfStockCount)} out of stock</small>
        </div>
      </div>

      {/* Product inventory section */}
      <div className="admin-inventory-table-section">
        <div className="admin-inventory-table-heading">
          <div>
            <h2>Stock Overview</h2>
            <span>Manage stock across every product and size.</span>
          </div>

          <span className="admin-inventory-count">
            {formatNumber(filteredInventory.length)} Variants
          </span>
        </div>

        {/* Search and filters */}
        <div className="admin-inventory-toolbar">
          <div className="admin-inventory-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search product name, size or SKU..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="admin-inventory-filters">
            <button
              className={activeFilter === "all" ? "active" : ""}
              onClick={() => setActiveFilter("all")}
            >
              All Stock
            </button>

            <button
              className={activeFilter === "low" ? "active" : ""}
              onClick={() => setActiveFilter("low")}
            >
              Low Stock
            </button>

            <button
              className={activeFilter === "out" ? "active" : ""}
              onClick={() => setActiveFilter("out")}
            >
              Out of Stock
            </button>
          </div>
        </div>

        {/* Inventory loading, error and product groups */}
        {loading ? (
          <div className="admin-inventory-message">
            <div className="admin-inventory-loader"></div>
            <span>Loading inventory...</span>
          </div>
        ) : error ? (
          <div className="admin-inventory-error">
            <p>{error}</p>
            <button onClick={handleRetry}>Try Again</button>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="admin-inventory-message">
            <h3>
              {inventory.length === 0
                ? "No Inventory Records"
                : "No Matching Records"}
            </h3>

            <p>
              {inventory.length === 0
                ? "Inventory records will appear here once stock is initialized."
                : "Try changing your search or stock filters."}
            </p>
          </div>
        ) : (
          <div className="admin-inventory-groups">
            {groupedInventory.map((group) => (
              <div
                className="admin-inventory-product-group"
                key={group.productId ?? group.productName}
              >
                {/* Product heading */}
                <div className="admin-inventory-group-heading">
                  <div>
                    <h3>{group.productName}</h3>
                    <span>Product #{group.productId}</span>
                  </div>

                  <span className="admin-inventory-group-count">
                    {group.variants.length}{" "}
                    {group.variants.length === 1 ? "Size" : "Sizes"}
                  </span>
                </div>

                {/* Individual size variants */}
                <div className="admin-inventory-variants">
                  {group.variants.map((item) => {
                    const isOutOfStock = item.availableQuantity === 0;
                    const isLowStock = item.lowStock && !isOutOfStock;

                    return (
                      <div
                        className="admin-inventory-variant"
                        key={item.inventoryId}
                      >
                        <div className="admin-inventory-variant-top">
                          <span className="admin-inventory-size">
                            {item.size}
                          </span>

                          <span
                            className={`admin-inventory-status ${
                              isOutOfStock
                                ? "out"
                                : isLowStock
                                  ? "low"
                                  : "healthy"
                            }`}
                          >
                            <span className="admin-inventory-status-dot"></span>
                            {isOutOfStock
                              ? "Out of Stock"
                              : isLowStock
                                ? "Low Stock"
                                : "In Stock"}
                          </span>
                        </div>

                        <div className="admin-inventory-variant-quantity">
                          <strong>
                            {formatNumber(item.availableQuantity)}
                          </strong>
                          <span>Available</span>
                        </div>

                        <div className="admin-inventory-variant-details">
                          <div>
                            <span>SKU</span>
                            <strong>{item.sku}</strong>
                          </div>

                          <div>
                            <span>Reserved</span>
                            <strong>
                              {formatNumber(item.reservedQuantity)}
                            </strong>
                          </div>

                          <div>
                            <span>Reorder Level</span>
                            <strong>{formatNumber(item.reorderLevel)}</strong>
                          </div>
                        </div>

                        <button
                          className="admin-inventory-add-stock-btn"
                          onClick={() => handleOpenModal(item)}
                        >
                          + Add Stock
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Inventory footer */}
        {!loading && !error && inventory.length > 0 && (
          <div className="admin-inventory-table-footer">
            <span>
              Showing {filteredInventory.length} of {inventory.length} variants
              across {groupedInventory.length} products
            </span>
          </div>
        )}
      </div>

      {/* Add stock modal */}
      {isModalOpen && selectedItem && (
        <div
          className="admin-inventory-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <div
            className="admin-inventory-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-inventory-modal-title"
          >
            <div className="admin-inventory-modal-header">
              <div>
                <span>THREADS STOCK MANAGEMENT</span>
                <h2 id="admin-inventory-modal-title">Add Stock</h2>
                <p>Update the available quantity for this product variant.</p>
              </div>

              <button
                type="button"
                className="admin-inventory-modal-close"
                onClick={handleCloseModal}
                disabled={saving}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            {/* Selected variant details */}
            <div className="admin-inventory-modal-product">
              <div>
                <span>PRODUCT</span>
                <strong>{selectedItem.productName}</strong>
              </div>

              <div>
                <span>SIZE</span>
                <strong>{selectedItem.size}</strong>
              </div>

              <div>
                <span>SKU</span>
                <strong>{selectedItem.sku}</strong>
              </div>

              <div>
                <span>CURRENT AVAILABLE</span>
                <strong>
                  {formatNumber(selectedItem.availableQuantity)} units
                </strong>
              </div>
            </div>

            {/* Stock update form */}
            <form className="admin-inventory-form" onSubmit={handleAddStock}>
              <div className="admin-inventory-form-field">
                <label htmlFor="inventory-quantity">Quantity to Add *</label>

                <input
                  id="inventory-quantity"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Enter quantity"
                  value={quantityToAdd}
                  onChange={(event) => setQuantityToAdd(event.target.value)}
                  required
                  autoFocus
                />

                <span>Enter the number of additional units to add.</span>
              </div>

              {formError && (
                <div className="admin-inventory-form-error">{formError}</div>
              )}

              <div className="admin-inventory-form-actions">
                <button
                  type="button"
                  className="admin-inventory-cancel-btn"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-inventory-save-btn"
                  disabled={saving || !quantityToAdd}
                >
                  {saving ? "Updating Stock..." : "Confirm Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminInventory;
