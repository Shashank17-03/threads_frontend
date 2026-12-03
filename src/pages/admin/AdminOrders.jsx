import { useEffect, useState } from "react";
import {
  getAdminOrders,
  updateAdminOrderStatus,
} from "../../services/adminOrderService";
import "./AdminOrders.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [deliveryConfirmed, setDeliveryConfirmed] = useState("");

  const [page, setPage] = useState(0);
  const [pagination, setPagination] = useState({
    totalPages: 0,
    totalElements: 0,
    size: 10,
  });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPaymentMethod = (method) => {
    if (method === "COD") return "Cash on Delivery";
    if (method === "CASHFREE") return "Online Payment";
    return method || "—";
  };

  const getAvailableStatuses = (currentStatus) => {
    const transitions = {
      PENDING: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["SHIPPED", "CANCELLED"],
      SHIPPED: ["DELIVERED"],
    };

    return transitions[currentStatus] || [];
  };

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrders({
          search: search.trim() || undefined,
          status: status || undefined,
          paymentMethod: paymentMethod || undefined,
          paymentStatus: paymentStatus || undefined,
          deliveryConfirmed: deliveryConfirmed || undefined,
          page,
          size: pagination.size,
        });

        if (isMounted) {
          setOrders(response.content || []);
          setPagination((previous) => ({
            ...previous,
            totalPages: response.totalPages || 0,
            totalElements: response.totalElements || 0,
          }));
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "Unable to load orders. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [
    search,
    status,
    paymentMethod,
    paymentStatus,
    deliveryConfirmed,
    page,
    pagination.size,
    refreshKey,
  ]);

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(0);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPaymentMethod("");
    setPaymentStatus("");
    setDeliveryConfirmed("");
    setPage(0);
  };

  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setDetailError("");
  };

  const closeOrderDetails = () => {
    if (updatingStatus) return;

    setSelectedOrder(null);
    setDetailError("");
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedOrder || !newStatus) return;

    try {
      setUpdatingStatus(true);
      setDetailError("");

      const updatedOrder = await updateAdminOrderStatus(
        selectedOrder.orderId,
        newStatus,
      );

      setSelectedOrder(
        updatedOrder && updatedOrder.orderId
          ? updatedOrder
          : { ...selectedOrder, status: newStatus },
      );

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setDetailError(
        error.response?.data?.message ||
          "Unable to update order status. Please try again.",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const hasActiveFilters =
    search || status || paymentMethod || paymentStatus || deliveryConfirmed;

  return (
    <section className="admin-content admin-orders-page">
      <div className="admin-orders-heading">
        <div>
          <span>THREADS ADMINISTRATION</span>
          <h1>Orders Management</h1>
          <p>View and manage customer orders across your store.</p>
        </div>

        <div className="admin-orders-count">
          <strong>{pagination.totalElements}</strong>
          <span>Total Orders</span>
        </div>
      </div>

      <div className="admin-orders-toolbar">
        <div className="admin-orders-search">
          <input
            type="text"
            placeholder="Search order number or customer..."
            value={search}
            onChange={handleFilterChange(setSearch)}
          />
        </div>

        <select value={status} onChange={handleFilterChange(setStatus)}>
          <option value="">All Order Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="PAYMENT_EXPIRED">Payment Expired</option>
        </select>

        <select
          value={paymentMethod}
          onChange={handleFilterChange(setPaymentMethod)}
        >
          <option value="">All Payment Methods</option>
          <option value="COD">Cash on Delivery</option>
          <option value="CASHFREE">Online Payment</option>
        </select>

        <select
          value={paymentStatus}
          onChange={handleFilterChange(setPaymentStatus)}
        >
          <option value="">All Payment Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
        </select>

        <select
          value={deliveryConfirmed}
          onChange={handleFilterChange(setDeliveryConfirmed)}
        >
          <option value="">All Delivery Confirmations</option>
          <option value="false">Awaiting Customer</option>
          <option value="true">Customer Confirmed</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="admin-orders-clear"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>

      {error && <div className="admin-orders-error">{error}</div>}

      <div className="admin-orders-table-container">
        {loading ? (
          <div className="admin-orders-empty">
            <p>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="admin-orders-empty">
            <h3>No orders found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Payment Status</th>
                <th>Order Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.orderId}>
                  <td>
                    <button
                      type="button"
                      className="admin-order-number"
                      onClick={() => openOrderDetails(order)}
                    >
                      {order.orderNumber}
                    </button>
                  </td>

                  <td>
                    <div className="admin-orders-customer">
                      <strong>{order.customerName || "Customer"}</strong>
                      <span>{order.customerEmail}</span>
                    </div>
                  </td>

                  <td>{formatDate(order.createdAt)}</td>

                  <td>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                  </td>

                  <td>{getPaymentMethod(order.paymentMethod)}</td>

                  <td>
                    <span
                      className={`admin-order-badge ${order.paymentStatus?.toLowerCase()}`}
                    >
                      {order.paymentStatus?.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-order-badge ${order.status?.toLowerCase()}`}
                    >
                      {order.status?.replaceAll("_", " ")}
                    </span>

                    {order.status === "SHIPPED" && (
                      <span
                        className={`admin-order-delivery-hint ${
                          order.deliveryConfirmed ? "confirmed" : "waiting"
                        }`}
                      >
                        {order.deliveryConfirmed
                          ? "Customer confirmed"
                          : "Awaiting customer"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="admin-orders-pagination">
        <span>
          Showing {orders.length} of {pagination.totalElements} orders
        </span>

        <div>
          <button
            type="button"
            disabled={page === 0 || loading}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.totalPages === 0 ? 0 : page + 1} of{" "}
            {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={page + 1 >= pagination.totalPages || loading}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {selectedOrder && (
        <div className="admin-order-drawer-overlay" onClick={closeOrderDetails}>
          <aside
            className="admin-order-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-order-drawer-header">
              <div>
                <span>ORDER DETAILS</span>
                <h2>{selectedOrder.orderNumber}</h2>
                <p>Placed on {formatDateTime(selectedOrder.createdAt)}</p>
              </div>

              <button
                type="button"
                className="admin-order-drawer-close"
                onClick={closeOrderDetails}
                aria-label="Close order details"
                disabled={updatingStatus}
              >
                ×
              </button>
            </div>

            <div className="admin-order-drawer-content">
              <div className="admin-order-detail-status">
                <div>
                  <span>ORDER STATUS</span>
                  <strong
                    className={`admin-order-badge ${selectedOrder.status?.toLowerCase()}`}
                  >
                    {selectedOrder.status?.replaceAll("_", " ")}
                  </strong>
                </div>

                <div>
                  <span>PAYMENT STATUS</span>
                  <strong
                    className={`admin-order-badge ${selectedOrder.paymentStatus?.toLowerCase()}`}
                  >
                    {selectedOrder.paymentStatus?.replaceAll("_", " ")}
                  </strong>
                </div>
              </div>

              <section className="admin-order-detail-section">
                <h3>Customer Information</h3>
                <div className="admin-order-detail-grid">
                  <div>
                    <span>Customer Name</span>
                    <strong>{selectedOrder.customerName || "—"}</strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>{selectedOrder.customerEmail || "—"}</strong>
                  </div>

                  <div>
                    <span>Contact Number</span>
                    <strong>{selectedOrder.contactPhone || "—"}</strong>
                  </div>

                  <div>
                    <span>Customer ID</span>
                    <strong>{selectedOrder.customerId ?? "—"}</strong>
                  </div>
                </div>
              </section>

              <section className="admin-order-detail-section">
                <h3>Shipping Information</h3>
                <div className="admin-order-address">
                  {selectedOrder.shippingAddress ||
                    "No shipping address available"}
                </div>
              </section>

              <section className="admin-order-detail-section">
                <h3>Ordered Products</h3>

                {selectedOrder.items?.length ? (
                  <div className="admin-order-items">
                    {selectedOrder.items.map((item) => (
                      <div className="admin-order-item" key={item.variantId}>
                        <div className="admin-order-item-info">
                          <strong>{item.productName}</strong>
                          <span>SKU: {item.sku || "—"}</span>
                          <span>Size: {item.size || "—"}</span>
                          <span>Quantity: {item.quantity}</span>
                        </div>

                        <div className="admin-order-item-price">
                          <strong>{formatCurrency(item.subtotal)}</strong>
                          <span>{formatCurrency(item.unitPrice)} / item</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="admin-order-detail-muted">
                    No product items available.
                  </p>
                )}
              </section>

              <section className="admin-order-detail-section">
                <h3>Payment Information</h3>
                <div className="admin-order-detail-grid">
                  <div>
                    <span>Payment Method</span>
                    <strong>
                      {getPaymentMethod(selectedOrder.paymentMethod)}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>
                    <strong>
                      {selectedOrder.paymentStatus?.replaceAll("_", " ") || "—"}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="admin-order-total">
                <span>ORDER TOTAL</span>
                <strong>{formatCurrency(selectedOrder.totalAmount)}</strong>
              </section>

              <section className="admin-order-detail-section admin-order-management">
                <h3>Order Management</h3>

                {getAvailableStatuses(selectedOrder.status).length > 0 ? (
                  <div className="admin-order-status-actions">
                    {getAvailableStatuses(selectedOrder.status).map(
                      (nextStatus) => (
                        <button
                          type="button"
                          key={nextStatus}
                          disabled={
                            updatingStatus ||
                            (nextStatus === "DELIVERED" &&
                              !selectedOrder.deliveryConfirmed)
                          }
                          onClick={() => handleStatusUpdate(nextStatus)}
                        >
                          {updatingStatus
                            ? "Updating..."
                            : `Mark as ${nextStatus.replaceAll("_", " ")}`}
                        </button>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="admin-order-detail-muted">
                    No further status updates are available for this order.
                  </p>
                )}

                {selectedOrder.status === "SHIPPED" && (
                  <p
                    className={`admin-order-delivery-note ${
                      selectedOrder.deliveryConfirmed ? "confirmed" : "waiting"
                    }`}
                  >
                    {selectedOrder.deliveryConfirmed
                      ? `Customer confirmed receipt on ${formatDateTime(
                          selectedOrder.deliveryConfirmedAt,
                        )}. You can now mark this order as delivered.`
                      : "Waiting for the customer to confirm receipt. You can mark this order as delivered only after they confirm."}
                  </p>
                )}

                {detailError && (
                  <div className="admin-orders-error">{detailError}</div>
                )}
              </section>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

export default AdminOrders;
