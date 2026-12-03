import { useState } from "react";
import "./BrandStory.css";

const storySlides = [
  {
    number: "01",
    title: "THE MAKING",
    description: "CAREFULLY SELECTED FABRICS",
    image: "/images/brandstory/brand-story-craft.jpg",
    alt: "The making of premium clothing with carefully selected fabric",
  },
  {
    number: "02",
    title: "THE STITCHING",
    description: "PRECISION IN EVERY DETAIL",
    image: "/images/brandstory/brand-story-stitching.jpg",
    alt: "Artisan carefully stitching premium clothing",
  },
  {
    number: "03",
    title: "THE FINISHING",
    description: "CRAFTED WITH CARE",
    image: "/images/brandstory/brand-story-finishing.jpg",
    alt: "Finishing details of a premium menswear garment",
  },
];

function BrandStory() {
  const [activeSlide, setActiveSlide] = useState(0);

  const currentSlide = storySlides[activeSlide];

  const showPrevious = () => {
    setActiveSlide((prev) => (prev === 0 ? storySlides.length - 1 : prev - 1));
  };

  const showNext = () => {
    setActiveSlide((prev) => (prev === storySlides.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="brand-story-section">
      <div className="brand-story-overlay"></div>

      <div className="brand-story-container">
        <div className="brand-story-content">
          <span className="brand-story-eyebrow">THE ART OF CRAFTSMANSHIP</span>

          <h2 className="brand-story-heading">
            MADE WITH
            <span>INTENTION.</span>
            WORN WITH
            <span>CONFIDENCE.</span>
          </h2>

          <div className="brand-story-divider"></div>

          <p className="brand-story-description secondary">
            At THREADS, we believe premium style is found in the details you can
            see, and the craftsmanship you can feel.
          </p>

          <a href="/our-story" className="brand-story-link">
            DISCOVER OUR STORY
            <span>↗</span>
          </a>
        </div>

        <div className="brand-story-visual">
          <div className="brand-story-image-frame">
            <img
              key={currentSlide.image}
              src={currentSlide.image}
              alt={currentSlide.alt}
              className="brand-story-image"
            />
          </div>

          <div className="brand-story-image-caption">
            <div className="brand-story-caption-info">
              <span className="brand-story-slide-number">
                {currentSlide.number} / 03
              </span>

              <h3>{currentSlide.title}</h3>

              <span className="brand-story-caption-description">
                {currentSlide.description}
              </span>
            </div>

            <div className="brand-story-navigation">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous craftsmanship image"
              >
                ←
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next craftsmanship image"
              >
                →
              </button>
            </div>
          </div>

          <div className="brand-story-progress">
            {storySlides.map((slide, index) => (
              <button
                key={slide.number}
                type="button"
                className={
                  activeSlide === index
                    ? "brand-story-progress-item active"
                    : "brand-story-progress-item"
                }
                onClick={() => setActiveSlide(index)}
                aria-label={`View ${slide.title}`}
                aria-current={activeSlide === index ? "step" : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="brand-story-footer">
        <span>THREADS — BEYOND THE ORDINARY</span>
        <span>QUALITY IN EVERY DETAIL</span>
      </div>
    </section>
  );
}

export default BrandStory;
