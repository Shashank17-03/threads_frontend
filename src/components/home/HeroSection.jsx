import "./HeroSection.css";

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <p className="hero-subtitle">THREADS &nbsp; / &nbsp; EST. 2027</p>

        <h1>
          An Art of Dressing
          <br />
          <span>Timeless by Nature.</span>
        </h1>

        <p className="hero-description">
          A considered collection of refined essentials, crafted for a life well
          dressed.
        </p>

        <a href="/products" className="hero-button">
          EXPLORE COLLECTION
          <span>↗</span>
        </a>
      </div>
    </section>
  );
}

export default HeroSection;
