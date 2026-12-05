import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyPayment } from "../../services/checkoutService";
import "./PaymentReturn.css";

function PaymentReturn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const orderNumber = searchParams.get("order_id");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  // Verify payment when the customer manually retries.
  const handleRetry = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await verifyPayment(orderNumber);
      setOrder(response);
    } catch (error) {
      console.error("Payment verification failed:", error);

      setError(
        error.response?.data?.message ||
          "We couldn't confirm your payment status. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Redirect unauthenticated customers and verify payment on page load.
  useEffect(() => {
    if (!localStorage.getItem("customerToken")) {
      navigate("/account", {
        state: {
          from: `/payment/return?order_id=${encodeURIComponent(orderNumber || "")}`,
        },
        replace: true,
      });
      return;
    }

    if (!orderNumber) {
      return;
    }

    let isMounted = true;

    const verifyInitialPayment = async () => {
      try {
        const response = await verifyPayment(orderNumber);

        if (isMounted) {
          setOrder(response);
        }
      } catch (error) {
        console.error("Payment verification failed:", error);

        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "We couldn't confirm your payment status. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyInitialPayment();

    return () => {
      isMounted = false;
    };
  }, [navigate, orderNumber]);

  const paymentStatus = order?.paymentStatus?.toUpperCase();
  const orderStatus = order?.status?.toUpperCase();

  const isPaid = paymentStatus === "PAID";

  const isExpired =
    paymentStatus === "FAILED" || orderStatus === "PAYMENT_EXPIRED";

  if (!orderNumber) {
    return (
      <main className="payment-return-page">
        <section className="payment-return-content">
          <span className="payment-return-eyebrow">THREADS — PAYMENT</span>

          <div className="payment-return-icon payment-return-warning">!</div>

          <h1>Order Reference Missing.</h1>

          <p>
            We couldn't find your order reference. Please visit your account to
            check your orders.
          </p>

          <button
            type="button"
            className="payment-return-secondary-button"
            onClick={() => navigate("/account")}
          >
            GO TO MY ACCOUNT
          </button>
        </section>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="payment-return-page">
        <section className="payment-return-content">
          <span className="payment-return-eyebrow">THREADS — PAYMENT</span>

          <div className="payment-return-loader"></div>

          <h1>Verifying Your Payment.</h1>

          <p>Please wait while we securely confirm your transaction.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="payment-return-page">
      <section className="payment-return-content">
        <span className="payment-return-eyebrow">THREADS — PAYMENT</span>

        {error ? (
          <div className="payment-return-result">
            <div className="payment-return-icon payment-return-warning">!</div>

            <h1>Unable to Confirm Payment.</h1>

            <p>{error}</p>

            <button
              type="button"
              className="payment-return-button"
              onClick={handleRetry}
            >
              CHECK PAYMENT AGAIN
            </button>
          </div>
        ) : isPaid ? (
          <div className="payment-return-result">
            <div className="payment-return-icon">✓</div>

            <h1>Payment Successful.</h1>

            <p>
              Your payment has been verified. Thank you for choosing THREADS.
            </p>
          </div>
        ) : isExpired ? (
          <div className="payment-return-result">
            <div className="payment-return-icon payment-return-warning">!</div>

            <h1>Payment Not Completed.</h1>

            <p>
              This payment session has expired or the payment was unsuccessful.
              Your order has not been confirmed.
            </p>
          </div>
        ) : (
          <div className="payment-return-result">
            <div className="payment-return-icon payment-return-pending">
              ...
            </div>

            <h1>Payment Processing.</h1>

            <p>
              Your payment has not been confirmed yet. Please check again
              shortly.
            </p>

            <button
              type="button"
              className="payment-return-button"
              onClick={handleRetry}
            >
              CHECK PAYMENT STATUS
            </button>
          </div>
        )}

        {order && (
          <div className="payment-return-summary">
            <div className="payment-return-detail">
              <span>Order Number</span>
              <strong>{order.orderNumber}</strong>
            </div>

            <div className="payment-return-detail">
              <span>Order Status</span>
              <strong>{order.status}</strong>
            </div>

            <div className="payment-return-detail">
              <span>Payment Status</span>
              <strong>{order.paymentStatus}</strong>
            </div>

            <div className="payment-return-items">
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

              <div className="payment-return-total">
                <span>Total Amount</span>
                <strong>{formatPrice(order.totalAmount)}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Shop More after successful payment; retain account link otherwise. */}
        <button
          type="button"
          className="payment-return-secondary-button"
          onClick={() => navigate(isPaid ? "/#collections" : "/account")}
        >
          {isPaid ? "SHOP MORE" : "GO TO MY ACCOUNT"}
        </button>
      </section>
    </main>
  );
}

export default PaymentReturn;
