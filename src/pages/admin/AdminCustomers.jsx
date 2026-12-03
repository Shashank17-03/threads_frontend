import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminCustomers.css";

const PAGE_SIZE = 10;

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "C"
  );
}

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(0);

  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Debounce customer search to avoid unnecessary API requests.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(0);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch customers whenever the page, search, or refresh key changes.
  useEffect(() => {
    let cancelled = false;

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/admin/customers", {
          params: {
            search: debouncedSearch || undefined,
            page,
            size: PAGE_SIZE,
          },
        });

        if (cancelled) return;

        const data = response.data;

        setCustomers(data.content || []);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
      } catch (err) {
        if (cancelled) return;

        setCustomers([]);
        setTotalPages(0);
        setTotalElements(0);

        setError(
          err.response?.data?.message ||
            "Unable to load customers. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCustomers();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, refreshKey]);

  // Close the customer drawer using the Escape key.
  useEffect(() => {
    if (!selectedCustomer) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedCustomer(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCustomer]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handleClearSearch = () => {
    setSearch("");
    setDebouncedSearch("");
    setPage(0);
  };

  const handlePreviousPage = () => {
    setPage((current) => Math.max(current - 1, 0));
  };

  const handleNextPage = () => {
    setPage((current) => Math.min(current + 1, totalPages - 1));
  };

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  const showingFrom = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;

  const showingTo = Math.min((page + 1) * PAGE_SIZE, totalElements);

  return (
    <section className="admin-content admin-customers-page">
      {/* Page Heading */}
      <div className="admin-customers-heading">
        <div>
          <span>CUSTOMER MANAGEMENT</span>
          <h1>Our Customers</h1>
          <p>View and manage customers registered with THREADS.</p>
        </div>

        <button
          type="button"
          className="admin-customers-refresh"
          onClick={handleRefresh}
          disabled={loading}
        >
          <span>↻</span>
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="admin-customers-summary">
        <div className="admin-customer-summary-card">
          <span>Total Registered Customers</span>
          <strong>
            {loading && totalElements === 0 ? "—" : totalElements}
          </strong>
        </div>

        <div className="admin-customer-summary-card">
          <span>Customers on This Page</span>
          <strong>{loading ? "—" : customers.length}</strong>
        </div>

        <div className="admin-customer-summary-card">
          <span>Current Page</span>
          <strong>
            {totalPages === 0 ? "0" : page + 1}
            <small> / {totalPages}</small>
          </strong>
        </div>
      </div>

      {/* Customer Table Section */}
      <div className="admin-customers-table-section">
        <div className="admin-customers-table-heading">
          <div>
            <h2>Customer Directory</h2>
            <span>Browse registered customer accounts</span>
          </div>

          <span className="admin-customers-count">
            {totalElements} CUSTOMERS
          </span>
        </div>

        {/* Search Toolbar */}
        <div className="admin-customers-toolbar">
          <div className="admin-customers-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search by customer name or email..."
              value={search}
              onChange={handleSearchChange}
              aria-label="Search customers by name or email"
            />

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear customer search"
              >
                ×
              </button>
            )}
          </div>

          <span className="admin-customers-search-hint">
            Search updates automatically
          </span>
        </div>

        {/* Error State */}
        {error && (
          <div className="admin-customers-error">
            <p>{error}</p>

            <button type="button" onClick={handleRefresh}>
              Try Again
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && !error && (
          <div className="admin-customers-message">
            <div className="admin-customers-loader" />
            <p>Loading customer information...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && customers.length === 0 && (
          <div className="admin-customers-message">
            <div className="admin-customers-empty-icon">♧</div>

            <h3>
              {debouncedSearch ? "No customers found" : "No customers yet"}
            </h3>

            <p>
              {debouncedSearch
                ? "Try searching with a different name or email address."
                : "Registered customers will appear here."}
            </p>

            {debouncedSearch && (
              <button
                type="button"
                className="admin-customers-reset"
                onClick={handleClearSearch}
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Customer Table */}
        {!loading && !error && customers.length > 0 && (
          <>
            <div className="admin-customers-table-wrapper">
              <table className="admin-customers-table">
                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>CUSTOMER ID</th>
                    <th>ACCOUNT</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="admin-customer-info">
                          <div className="admin-customer-avatar">
                            {getInitials(customer.name)}
                          </div>

                          <div className="admin-customer-details">
                            <strong>{customer.name}</strong>
                            <span>THREADS Customer</span>
                          </div>
                        </div>
                      </td>

                      <td className="admin-customer-email">{customer.email}</td>

                      <td>
                        <span className="admin-customer-id">
                          #{customer.id}
                        </span>
                      </td>

                      <td>
                        <span className="admin-customer-account-status">
                          <span />
                          Registered
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="admin-customer-view-btn"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          View Details
                          <span>→</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="admin-customers-pagination">
              <span>
                Showing {showingFrom}–{showingTo} of {totalElements} customers
              </span>

              <div>
                <button
                  type="button"
                  onClick={handlePreviousPage}
                  disabled={page === 0 || loading}
                >
                  Previous
                </button>

                <span className="admin-customers-page-number">
                  Page {page + 1} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={
                    totalPages === 0 || page >= totalPages - 1 || loading
                  }
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Customer Details Drawer */}
      {selectedCustomer && (
        <div
          className="admin-customer-drawer-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <aside
            className="admin-customer-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-customer-drawer-title"
          >
            <div className="admin-customer-drawer-header">
              <div>
                <span>CUSTOMER PROFILE</span>
                <h2 id="admin-customer-drawer-title">Customer Details</h2>
                <p>THREADS customer account information</p>
              </div>

              <button
                type="button"
                className="admin-customer-drawer-close"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
              >
                ×
              </button>
            </div>

            <div className="admin-customer-drawer-content">
              <div className="admin-customer-profile-card">
                <div className="admin-customer-profile-avatar">
                  {getInitials(selectedCustomer.name)}
                </div>

                <h3>{selectedCustomer.name}</h3>

                <span>Registered Customer</span>
              </div>

              <div className="admin-customer-detail-section">
                <h3>Account Information</h3>

                <div className="admin-customer-detail-grid">
                  <div>
                    <span>CUSTOMER ID</span>
                    <strong>#{selectedCustomer.id}</strong>
                  </div>

                  <div>
                    <span>ACCOUNT TYPE</span>
                    <strong>Customer</strong>
                  </div>

                  <div className="full-width">
                    <span>FULL NAME</span>
                    <strong>{selectedCustomer.name}</strong>
                  </div>

                  <div className="full-width">
                    <span>EMAIL ADDRESS</span>
                    <strong>{selectedCustomer.email}</strong>
                  </div>
                </div>
              </div>

              <div className="admin-customer-detail-note">
                <strong>Account overview</strong>
                <p>
                  This customer is registered with THREADS. Additional
                  information such as order history and purchase activity can be
                  added when the corresponding backend data is available.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

export default AdminCustomers;
