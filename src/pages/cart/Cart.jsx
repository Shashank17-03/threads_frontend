import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";
import {
  getCart,
  updateCartItem,
  removeCartItem,
} from "../../services/cartService";

// Safely reads the guest cart from localStorage.
const getGuestCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem("guestCart") || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
};

// Fetches and formats cart items for customers and guests.
const fetchCartItems = async () => {
  const customerToken = localStorage.getItem("customerToken");

  if (customerToken) {
    const cart = await getCart();

    return (cart.items || []).map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      name: item.productName,
      imageUrl: item.imageUrl,
      size: item.size,
      price: Number(item.unitPrice),
      quantity: Number(item.quantity),
      availableQuantity: item.availableQuantity,
    }));
  }

  return getGuestCart();
};

function Cart() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [error, setError] = useState("");

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  // Loads the cart when the page opens.
  useEffect(() => {
    let isMounted = true;

    const fetchInitialCart = async () => {
      try {
        const cartItems = await fetchCartItems();

        if (isMounted) {
          setItems(cartItems);
        }
      } catch (error) {
        console.error("Failed to load cart:", error);

        if (isMounted) {
          setError("Unable to load your shopping bag. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchInitialCart();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refreshes the cart after a customer cart update.
  const refreshCart = async () => {
    const cartItems = await fetchCartItems();
    setItems(cartItems);
  };

  const handleQuantityChange = async (item, change) => {
    if (updatingItem === item.variantId) return;

    const newQuantity = Number(item.quantity) + change;

    if (newQuantity < 1) {
      await handleRemoveItem(item.variantId);
      return;
    }

    if (
      item.availableQuantity !== undefined &&
      newQuantity > Number(item.availableQuantity)
    ) {
      setError("Sorry, the requested quantity is not available.");
      return;
    }

    try {
      setUpdatingItem(item.variantId);
      setError("");

      if (localStorage.getItem("customerToken")) {
        await updateCartItem(item.variantId, newQuantity);
        await refreshCart();
      } else {
        const guestCart = getGuestCart();

        const updatedCart = guestCart.map((cartItem) =>
          cartItem.variantId === item.variantId
            ? { ...cartItem, quantity: newQuantity }
            : cartItem,
        );

        localStorage.setItem("guestCart", JSON.stringify(updatedCart));
        setItems(updatedCart);
      }

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Failed to update quantity:", error);

      setError(
        error.response?.data?.message ||
          "Unable to update quantity. Please try again.",
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleRemoveItem = async (variantId) => {
    if (updatingItem === variantId) return;

    try {
      setUpdatingItem(variantId);
      setError("");

      if (localStorage.getItem("customerToken")) {
        await removeCartItem(variantId);
        await refreshCart();
      } else {
        const guestCart = getGuestCart();

        const updatedCart = guestCart.filter(
          (item) => item.variantId !== variantId,
        );

        localStorage.setItem("guestCart", JSON.stringify(updatedCart));
        setItems(updatedCart);
      }

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Failed to remove item:", error);

      setError(
        error.response?.data?.message ||
          "Unable to remove this item. Please try again.",
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

  const totalItems = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  if (loading) {
    return (
      <main className="cart-loading">
        <p>LOADING YOUR BAG...</p>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <section className="cart-header">
        <span className="cart-eyebrow">YOUR SELECTION</span>
        <h1>Your Shopping Bag</h1>
        <p>
          {totalItems} {totalItems === 1 ? "item" : "items"} in your bag
        </p>
      </section>

      {error && <p className="cart-error">{error}</p>}

      {items.length === 0 ? (
        <section className="cart-empty">
          <h2>Your bag is currently empty.</h2>
          <p>Discover refined essentials made for everyday comfort.</p>

          <Link to="/products" className="cart-continue-button">
            EXPLORE COLLECTION
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items-section">
            <div className="cart-items-heading">
              <span>PRODUCT</span>
              <span>PRICE</span>
            </div>

            {items.map((item) => (
              <article className="cart-item" key={item.variantId}>
                <div className="cart-item-product">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} />
                  ) : (
                    <div className="cart-item-placeholder">THREADS</div>
                  )}

                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p>Size: {item.size}</p>

                    <div className="cart-quantity">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={updatingItem === item.variantId}
                        onClick={() => handleQuantityChange(item, -1)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={
                          updatingItem === item.variantId ||
                          (item.availableQuantity !== undefined &&
                            Number(item.quantity) >=
                              Number(item.availableQuantity))
                        }
                        onClick={() => handleQuantityChange(item, 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="cart-remove-button"
                      disabled={updatingItem === item.variantId}
                      onClick={() => handleRemoveItem(item.variantId)}
                    >
                      REMOVE
                    </button>
                  </div>
                </div>

                <div className="cart-item-price">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </article>
            ))}

            <Link to="/products" className="cart-continue-link">
              ← Continue shopping
            </Link>
          </section>

          <aside className="cart-summary">
            <span className="cart-summary-eyebrow">ORDER SUMMARY</span>
            <h2>Your Order</h2>

            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="cart-summary-row">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>

            <div className="cart-summary-divider" />

            <div className="cart-summary-total">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <button
              type="button"
              className="cart-checkout-button"
              onClick={() => {
                if (!localStorage.getItem("customerToken")) {
                  navigate("/account", {
                    state: { from: "/checkout" },
                  });
                } else {
                  navigate("/checkout");
                }
              }}
            >
              PROCEED TO CHECKOUT
            </button>

            <p className="cart-summary-note">
              Secure checkout. Thoughtfully delivered.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
