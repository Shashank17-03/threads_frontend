import { useEffect, useState } from "react";
import {
  getMyOrders,
  cancelOrder,
  confirmDelivery,
} from "../../services/orderService";
import { getMyProfile } from "../../services/customerProfileService";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [cancellationErrors, setCancellationErrors] = useState({});
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);
  const [confirmationErrors, setConfirmationErrors] = useState({});

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const [ordersData, profileData] = await Promise.all([
          getMyOrders(),
          getMyProfile().catch(() => null),
        ]);

        if (isMounted) {
          setOrders(Array.isArray(ordersData) ? ordersData : []);
          setCustomerName(profileData?.name || "");
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "Unable to load your orders. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  const canCancelOrder = (order) => {
    const isCOD = order.paymentMethod?.toUpperCase() === "COD";
    const isEligibleStatus = ["PENDING", "CONFIRMED"].includes(
      order.status?.toUpperCase(),
    );

    return isCOD && isEligibleStatus;
  };

  const handleCancelOrder = async (order) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?`,
    );

    if (!confirmed) return;

    setCancellingOrderId(order.orderId);
    setCancellationErrors((previous) => ({
      ...previous,
      [order.orderId]: "",
    }));

    try {
      await cancelOrder(order.orderId);

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.orderId === order.orderId
            ? { ...item, status: "CANCELLED" }
            : item,
        ),
      );
    } catch (error) {
      setCancellationErrors((previous) => ({
        ...previous,
        [order.orderId]:
          error.response?.data?.message ||
          "Unable to cancel this order. Please try again.",
      }));
    } finally {
      setCancellingOrderId(null);
    }
  };
  // The customer can confirm receipt only while the order is shipped
  // and has not been confirmed yet.
  const canConfirmDelivery = (order) =>
    order.status?.toUpperCase() === "SHIPPED" && !order.deliveryConfirmed;

  const handleConfirmDelivery = async (order) => {
    const confirmed = window.confirm(
      `Have you received order ${order.orderNumber}?`,
    );

    if (!confirmed) return;

    setConfirmingOrderId(order.orderId);
    setConfirmationErrors((previous) => ({
      ...previous,
      [order.orderId]: "",
    }));

    try {
      const updatedOrder = await confirmDelivery(order.orderId);

      // Use the order returned by the server so the page matches the database.
      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.orderId === order.orderId ? { ...item, ...updatedOrder } : item,
        ),
      );
    } catch (error) {
      setConfirmationErrors((previous) => ({
        ...previous,
        [order.orderId]:
          error.response?.data?.message ||
          "Unable to confirm delivery. Please try again.",
      }));
    } finally {
      setConfirmingOrderId(null);
    }
  };

  if (loading) {
    return (
      <main className="my-orders-page">
        <div className="my-orders-container">
          <p className="my-orders-message">Loading your orders...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="my-orders-page">
        <div className="my-orders-container">
          <p className="my-orders-message">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="my-orders-page">
      <div className="my-orders-container">
        <div className="my-orders-header">
          <span className="my-orders-eyebrow">
            WELCOME BACK{customerName ? `, ${customerName}` : ""}
          </span>

          <h1>My Orders</h1>

          <p>Keep track of your purchases and order details.</p>
        </div>

        {orders.length === 0 ? (
          <div className="my-orders-empty">
            <h2>No orders yet</h2>
            <p>Your next favourite piece is waiting for you.</p>
          </div>
        ) : (
          <div className="my-orders-list">
            {orders.map((order) => {
              const status = order.status || "PENDING";

              return (
                <article className="my-order-card" key={order.orderId}>
                  <div className="my-order-header">
                    <div>
                      <span>ORDER NUMBER</span>
                      <h3>{order.orderNumber}</h3>
                    </div>

                    <span
                      className={`my-order-status status-${status.toLowerCase()}`}
                    >
                      {status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div className="my-order-details">
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </span>

                    <span>
                      {(order.items || []).reduce(
                        (total, item) => total + Number(item.quantity || 0),
                        0,
                      )}{" "}
                      items
                    </span>

                    <strong>
                      ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div className="my-order-items">
                    {(order.items || []).map((item) => (
                      <div className="my-order-item" key={item.variantId}>
                        <div>
                          <h4>{item.productName}</h4>
                          <p>
                            Size: {item.size} · Qty: {item.quantity}
                          </p>
                        </div>

                        <span>
                          ₹{Number(item.subtotal).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="my-order-footer">
                    <span>
                      Payment Method:{" "}
                      {order.paymentMethod?.replaceAll("_", " ") || "N/A"}
                    </span>

                    <span>
                      Payment Status:{" "}
                      {order.paymentStatus?.replaceAll("_", " ") || "N/A"}
                    </span>
                  </div>

                  {cancellationErrors[order.orderId] && (
                    <p className="my-order-cancel-error">
                      {cancellationErrors[order.orderId]}
                    </p>
                  )}
                  {confirmationErrors[order.orderId] && (
                    <p className="my-order-cancel-error">
                      {confirmationErrors[order.orderId]}
                    </p>
                  )}

                  {canConfirmDelivery(order) && (
                    <div className="my-order-actions my-order-confirm">
                      <p>
                        Received your order? Confirm delivery so we can complete
                        it.
                      </p>

                      <button
                        type="button"
                        className="my-order-confirm-button"
                        onClick={() => handleConfirmDelivery(order)}
                        disabled={confirmingOrderId !== null}
                      >
                        {confirmingOrderId === order.orderId
                          ? "Confirming..."
                          : "Confirm Delivery"}
                      </button>
                    </div>
                  )}

                  {status.toUpperCase() === "SHIPPED" &&
                    order.deliveryConfirmed && (
                      <div className="my-order-actions my-order-confirm">
                        <p>
                          You confirmed receipt on{" "}
                          {new Date(
                            order.deliveryConfirmedAt,
                          ).toLocaleDateString("en-IN")}
                          . We will complete your order shortly.
                        </p>
                      </div>
                    )}
                  {canCancelOrder(order) && (
                    <div className="my-order-actions">
                      <button
                        type="button"
                        className="my-order-cancel-button"
                        onClick={() => handleCancelOrder(order)}
                        disabled={cancellingOrderId !== null}
                      >
                        {cancellingOrderId === order.orderId
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyOrders;
