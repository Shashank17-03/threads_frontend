import { useLocation, useNavigate } from "react-router-dom";
import "./OrderConfirmation.css";

function OrderConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  const order = location.state?.order;

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  if (!order) {
    return (
      <main className="order-confirmation-page">
        <div className="order-confirmation-empty">
          <h1>Order Details Unavailable</h1>
          <p>Please visit your account to check your recent orders.</p>
          <button onClick={() => navigate("/account")}>GO TO MY ACCOUNT</button>
        </div>
      </main>
    );
  }

  return (
    <main className="order-confirmation-page">
      <section className="order-confirmation-content">
        <span className="order-confirmation-eyebrow">THREADS — THANK YOU</span>

        <div className="order-success-icon">✓</div>

        <h1>Thank You for Your Order.</h1>

        <p className="order-confirmation-message">
          Your order has been received. We're getting it ready for you.
        </p>

        <div className="order-confirmation-details">
          <div>
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>

          <div>
            <span>Order Status</span>
            <strong>{order.status}</strong>
          </div>

          <div>
            <span>Payment Method</span>
            <strong>{order.paymentMethod}</strong>
          </div>

          <div>
            <span>Payment Status</span>
            <strong>{order.paymentStatus}</strong>
          </div>
        </div>

        <section className="order-confirmation-items">
          <h2>Order Summary</h2>

          {(order.items || []).map((item) => (
            <article key={item.variantId}>
              <div>
                <h3>{item.productName}</h3>
                <p>Size: {item.size}</p>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>{formatPrice(item.subtotal)}</strong>
            </article>
          ))}

          <div className="order-confirmation-total">
            <span>Total Paid / Payable</span>
            <strong>{formatPrice(order.totalAmount)}</strong>
          </div>
        </section>

        <button
          className="order-confirmation-button"
          onClick={() => navigate("/products")}
        >
          CONTINUE SHOPPING
        </button>
      </section>
    </main>
  );
}

export default OrderConfirmation;
