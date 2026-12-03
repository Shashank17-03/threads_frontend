import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./ProductDetails.css";

import {
  getProductById,
  getProductVariants,
} from "../../services/productService";

import { addToCart } from "../../services/cartService";

import Testimonials from "../../components/home/Testimonials";
import Footer from "../../components/layout/Footer";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [selectedSize, setSelectedSize] = useState("");
  const [addedVariantIds, setAddedVariantIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // FETCH PRODUCT DETAILS
  useEffect(() => {
    let ignore = false;

    const fetchProductDetails = async () => {
      setLoading(true);
      setProduct(null);
      setVariants([]);
      setSelectedSize("");
      setAddedVariantIds([]);
      setMessage("");
      setError("");

      try {
        const [productResponse, variantsResponse] = await Promise.all([
          getProductById(id),
          getProductVariants(id),
        ]);

        if (!ignore) {
          setProduct(productResponse);
          setVariants(variantsResponse || []);
        }
      } catch (error) {
        console.error("Failed to fetch product details:", error);

        if (!ignore) {
          setError("Unable to load product details. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchProductDetails();

    return () => {
      ignore = true;
    };
  }, [id]);

  // ADD PRODUCT TO CART
  const handleAddToCart = async () => {
    if (addingToCart) return;

    const selectedVariant = variants.find(
      (variant) => variant.size === selectedSize && variant.inStock,
    );

    if (!selectedVariant) {
      setError("Please select an available size.");
      return;
    }

    if (addedVariantIds.includes(selectedVariant.variantId)) {
      navigate("/cart");
      return;
    }

    try {
      setAddingToCart(true);
      setMessage("");
      setError("");

      const customerToken = localStorage.getItem("customerToken");

      if (customerToken) {
        await addToCart(selectedVariant.variantId, 1);
      } else {
        let guestCart = [];

        try {
          const storedCart = JSON.parse(
            localStorage.getItem("guestCart") || "[]",
          );

          guestCart = Array.isArray(storedCart) ? storedCart : [];
        } catch {
          guestCart = [];
        }

        const existingItem = guestCart.find(
          (item) => item.variantId === selectedVariant.variantId,
        );

        if (existingItem) {
          existingItem.quantity = (Number(existingItem.quantity) || 0) + 1;
        } else {
          guestCart.push({
            productId: product.id,
            variantId: selectedVariant.variantId,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            category: product.category,
            size: selectedVariant.size,
            quantity: 1,
          });
        }

        localStorage.setItem("guestCart", JSON.stringify(guestCart));
      }

      setAddedVariantIds((previous) => [
        ...previous,
        selectedVariant.variantId,
      ]);

      window.dispatchEvent(new Event("cartUpdated"));

      setMessage(
        `${product.name} · Size ${selectedVariant.size} added to your bag.`,
      );
    } catch (error) {
      console.error("Failed to add product to cart:", error);

      setError(
        error.response?.data?.message ||
          "Unable to add this product. Please try again.",
      );
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return <main className="product-details-loading">Loading product...</main>;
  }

  if (!product) {
    return (
      <main className="product-details-error">
        {error || "Product not found."}
      </main>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(product.price));

  const hasAvailableSizes = variants.some((variant) => variant.inStock);

  const selectedVariant = variants.find(
    (variant) => variant.size === selectedSize,
  );

  const isAdded =
    selectedVariant && addedVariantIds.includes(selectedVariant.variantId);

  return (
    <>
      {/* PRODUCT DETAILS */}
      <main className="product-details-page">
        <div className="product-details-container">
          {/* PRODUCT IMAGE */}
          <section className="product-details-image-section">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="product-details-image"
              />
            ) : (
              <div className="product-details-image-placeholder">
                <span>THREADS</span>
              </div>
            )}
          </section>

          {/* PRODUCT INFORMATION */}
          <section className="product-details-info">
            <span className="product-details-category">{product.category}</span>

            <h1 className="product-details-name">{product.name}</h1>

            <p className="product-details-price">{formattedPrice}</p>

            <div className="product-details-divider" />

            <p className="product-details-description">{product.description}</p>

            {/* SIZE SELECTION */}
            <div className="product-size-section">
              <div className="product-size-heading">
                <span>Select Size</span>

                <span>
                  {selectedSize
                    ? `Selected: ${selectedSize}`
                    : "Choose your size"}
                </span>
              </div>

              {variants.length > 0 ? (
                <div className="product-size-options">
                  {variants.map((variant) => (
                    <button
                      key={variant.variantId}
                      type="button"
                      className={`product-size-button ${
                        selectedSize === variant.size ? "selected" : ""
                      } ${!variant.inStock ? "out-of-stock" : ""}`}
                      disabled={!variant.inStock}
                      onClick={() => {
                        setSelectedSize(variant.size);
                        setMessage("");
                        setError("");
                      }}
                    >
                      {variant.size}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="product-size-unavailable">
                  Sizes are currently unavailable.
                </p>
              )}

              {variants.length > 0 && !hasAvailableSizes && (
                <p className="product-size-unavailable">
                  Currently unavailable in all sizes.
                </p>
              )}
            </div>

            {/* ADD TO CART */}
            <button
              type="button"
              className="product-add-to-cart"
              disabled={!selectedSize || !hasAvailableSizes || addingToCart}
              onClick={handleAddToCart}
            >
              {addingToCart
                ? "ADDING..."
                : isAdded
                  ? "GO TO BAG"
                  : "ADD TO CART"}
            </button>

            {message && <p className="product-cart-success">{message}</p>}

            {error && <p className="product-cart-error">{error}</p>}

            <p className="product-details-note">
              Refined essentials. Made for everyday comfort.
            </p>
          </section>
        </div>
      </main>

      {/* CUSTOMER TESTIMONIALS */}
      <Testimonials />

      {/* WEBSITE FOOTER */}
      <Footer />
    </>
  );
}

export default ProductDetails;
