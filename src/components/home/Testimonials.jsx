import { useState } from "react";
import "./Testimonials.css";

const testimonials = [
  {
    number: "01",
    quote:
      "The perfect balance of simplicity, comfort and understated style. Exactly what my wardrobe needed.",
    name: "A NOTE FROM A CUSTOMER",
    product: "THE EVERYDAY COLLECTION",
  },
  {
    number: "02",
    quote:
      "The attention to detail really stands out. Everything feels thoughtfully designed and effortlessly stylish.",
    name: "A NOTE FROM A CUSTOMER",
    product: "THE PREMIUM COLLECTION",
  },
  {
    number: "03",
    quote:
      "A refreshing approach to everyday menswear. Clean designs, timeless appeal and comfort that lasts.",
    name: "A NOTE FROM A CUSTOMER",
    product: "THE ESSENTIAL COLLECTION",
  },
];

function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);

  const showPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? testimonials.length - 1 : current - 1,
    );
  };

  const showNext = () => {
    setActiveIndex((current) =>
      current === testimonials.length - 1 ? 0 : current + 1,
    );
  };

  return (
    <section className="testimonials-section">
      <div className="testimonials-header">
        <span className="testimonials-eyebrow">WORDS THAT MATTER</span>

        <h2 className="testimonials-heading">
          A WORD FROM THOSE
          <span>WHO WEAR THREADS.</span>
        </h2>

        <div className="testimonials-divider"></div>

        <p className="testimonials-intro">
          Thoughtful details, everyday comfort and confidence that make THREADS
          special.
        </p>
      </div>

      <div className="testimonials-slider-viewport">
        <div
          className="testimonials-grid"
          style={{
            "--testimonial-index": activeIndex,
          }}
        >
          {testimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.number}>
              <div className="testimonial-card-top">
                <span className="testimonial-number">
                  / {testimonial.number}
                </span>

                <span className="testimonial-quote-mark">“</span>
              </div>

              <p className="testimonial-quote">{testimonial.quote}</p>

              <div className="testimonial-card-bottom">
                <span className="testimonial-customer">{testimonial.name}</span>

                <span className="testimonial-product">
                  {testimonial.product}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="testimonials-slider-controls">
        <button
          type="button"
          className="testimonial-arrow"
          onClick={showPrevious}
          aria-label="Previous review"
        >
          ←
        </button>

        <div className="testimonial-indicators">
          {testimonials.map((testimonial, index) => (
            <button
              type="button"
              key={testimonial.number}
              className={`testimonial-indicator ${
                activeIndex === index ? "active" : ""
              }`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Go to review ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          className="testimonial-arrow"
          onClick={showNext}
          aria-label="Next review"
        >
          →
        </button>
      </div>

      <div className="testimonials-footer-line">
        <span>THE THREADS EXPERIENCE</span>
        <span>MADE TO BE REMEMBERED</span>
      </div>
    </section>
  );
}

export default Testimonials;
