import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

import { getCart } from "../../services/cartService";
import { checkout } from "../../services/checkoutService";
import { load } from "@cashfreepayments/cashfree-js";

function Checkout() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [shippingAddress, setShippingAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASHFREE");

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  useEffect(() => {
    let isMounted = true;

    const loadCart = async () => {
      try {
        if (!localStorage.getItem("customerToken")) {
          navigate("/account", {
            state: { from: "/checkout" },
            replace: true,
          });
          return;
        }

        const cart = await getCart();

        if (isMounted) {
          setItems(
            (cart.items || []).map((item) => ({
              variantId: item.variantId,
              name: item.productName,
              imageUrl: item.imageUrl,
              size: item.size,
              price: Number(item.unitPrice),
              quantity: item.quantity,
            })),
          );
        }
      } catch (error) {
        console.error("Failed to load checkout cart:", error);

        if (isMounted) {
          setError("Unable to load your order. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const handlePlaceOrder = async () => {
    setError("");

    if (!shippingAddress.trim()) {
      setError("Please enter your complete shipping address.");
      return;
    }

    if (shippingAddress.trim().length > 500) {
      setError("Shipping address cannot exceed 500 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(contactPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await checkout({
        shippingAddress: shippingAddress.trim(),
        contactPhone,
        paymentMethod,
      });

      if (paymentMethod === "CASHFREE") {
        if (!response.paymentSessionId) {
          throw new Error("Unable to create the Cashfree payment session.");
        }

        const cashfree = await load({
          mode: import.meta.env.VITE_CASHFREE_MODE || "sandbox",
        });

        if (!cashfree) {
          throw new Error("Unable to load Cashfree checkout.");
        }

        await cashfree.checkout({
          paymentSessionId: response.paymentSessionId,
          redirectTarget: "_self",
        });

        return;
      }

      navigate("/order-confirmation", {
        state: { order: response },
      });
    } catch (error) {
      console.error("Checkout failed:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to process your order. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="checkout-loading">
        <p>PREPARING YOUR CHECKOUT...</p>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <section className="checkout-header">
        <span className="checkout-eyebrow">ALMOST YOURS</span>
        <h1>Checkout</h1>
        <p>Complete your details to place your order.</p>
      </section>

      {error && <p className="checkout-error">{error}</p>}

      {items.length === 0 ? (
        <section className="checkout-empty">
          <h2>Your shopping bag is empty.</h2>
          <button type="button" onClick={() => navigate("/products")}>
            EXPLORE COLLECTION
          </button>
        </section>
      ) : (
        <div className="checkout-layout">
          <section className="checkout-form-section">
            <h2>Shipping Details</h2>

            <label htmlFor="shippingAddress">Full Shipping Address</label>
            <textarea
              id="shippingAddress"
              value={shippingAddress}
              onChange={(event) => setShippingAddress(event.target.value)}
              maxLength={500}
              placeholder="House number, street, area, city, state and PIN code"
              rows={5}
            />

            <label htmlFor="contactPhone">Contact Phone Number</label>
            <input
              id="contactPhone"
              type="tel"
              value={contactPhone}
              onChange={(event) =>
                setContactPhone(
                  event.target.value.replace(/\D/g, "").slice(0, 10),
                )
              }
              maxLength={10}
              placeholder="10-digit mobile number"
            />

            <h2>Payment Method</h2>

            <label className="checkout-payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="CASHFREE"
                checked={paymentMethod === "CASHFREE"}
                onChange={(event) => setPaymentMethod(event.target.value)}
              />
              Online Payment
              <span>Secure payment via Cashfree</span>
            </label>

            <label className="checkout-payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={(event) => setPaymentMethod(event.target.value)}
              />
              Cash on Delivery
              <span>Pay when your order arrives</span>
            </label>
          </section>

          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            {items.map((item) => (
              <article className="checkout-summary-item" key={item.variantId}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} />
                ) : (
                  <div className="checkout-image-placeholder">THREADS</div>
                )}

                <div>
                  <h3>{item.name}</h3>
                  <p>Size: {item.size}</p>
                  <p>Quantity: {item.quantity}</p>
                </div>

                <span>{formatPrice(item.price * item.quantity)}</span>
              </article>
            ))}

            <div className="checkout-total">
              <span>Total</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <button
              type="button"
              className="checkout-submit-button"
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
            >
              {isSubmitting ? "PROCESSING..." : "PLACE ORDER"}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Checkout;
