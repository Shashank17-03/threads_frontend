import { Link } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  const formattedPrice = Number.isFinite(Number(product.price))
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(Number(product.price))
    : "Price unavailable";

  return (
    <Link
      to={`/products/${product.id}`}
      className="product-card-link"
      aria-label={`View ${product.name}`}
    >
      <article className="product-card">
        <div className="product-card-image-wrap">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="product-card-image"
              loading="lazy"
            />
          ) : (
            <div className="product-card-image-placeholder">
              <span>THREADS</span>
            </div>
          )}
        </div>

        <div className="product-card-details">
          <span className="product-card-category">{product.category}</span>

          <h3 className="product-card-name">{product.name}</h3>

          <span className="product-card-price">{formattedPrice}</span>
        </div>
      </article>
    </Link>
  );
}

export default ProductCard;
