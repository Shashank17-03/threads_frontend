import "./CategorySection.css";

// Homepage collection categories
const categories = [
  {
    name: "Shirts",
    description: "Refined essentials for every occasion.",
    image: "/images/categories/shirts.jpg",
    link: "/collections/shirts",
  },
  {
    name: "Trousers",
    description: "A perfect balance of comfort and style.",
    image: "/images/categories/trousers.jpg",
    link: "/collections/trousers",
  },
  {
    name: "T-Shirts",
    description: "Everyday simplicity, elevated.",
    image: "/images/categories/tshirts.jpg",
    link: "/collections/tshirts",
  },
  {
    name: "Sweatshirts",
    description: "Relaxed comfort with timeless appeal.",
    image: "/images/categories/sweatshirts.jpg",
    link: "/collections/sweatshirts",
  },
];

function CategorySection() {
  return (
    <section className="category-section" id="collections">
      {/* Section Heading */}
      <div className="category-heading">
        <span>CURATED FOR YOU</span>
        <h2>Explore the Collection</h2>
        <p>Discover timeless essentials designed for modern living.</p>
      </div>

      {/* Collection Categories */}
      <div className="category-grid">
        {categories.map((category) => (
          <a href={category.link} className="category-card" key={category.name}>
            <div className="category-image-wrapper">
              <img src={category.image} alt={category.name} loading="lazy" />
            </div>

            <div className="category-info">
              <div className="category-details">
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </div>

              <span className="category-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export default CategorySection;
