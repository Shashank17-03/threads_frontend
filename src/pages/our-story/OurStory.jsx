import { Link } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import "./OurStory.css";

const storyChapters = [
  {
    number: "01",
    category: "THE FOUNDATION",
    title: "The Fabric",
    heading: "Everything begins with a feeling.",
    description:
      "The character of a garment begins long before it is worn. In the weight, texture and natural movement of its fabric. We believe the right material makes all the difference.",
    image: "/images/our-story/fabric-editorial.jpg",
    imageAlt: "Beautifully textured natural fabric in warm neutral tones",
    note: "A FOUNDATION WORTH FEELING",
  },
  {
    number: "02",
    category: "THE DETAILS",
    title: "The Craft",
    heading: "Made with intention. Always.",
    description:
      "A considered silhouette. A thoughtful finish. Details that feel right without asking for attention. We appreciate the work that goes into making simplicity look effortless.",
    image: "/images/our-story/craft-editorial.jpg",
    imageAlt: "Close-up of careful tailoring and garment construction",
    note: "DETAILS THAT MAKE THE DIFFERENCE",
  },
  {
    number: "03",
    category: "THE EVERYDAY",
    title: "The Experience",
    heading: "Confidence in your own style.",
    description:
      "The best clothes become part of your everyday life. They move with you, feel natural and give you the confidence to show up exactly as you are and as you feel.",
    image: "/images/our-story/lifestyle-editorial.jpg",
    imageAlt: "Contemporary menswear styled for everyday life",
    note: "WEAR WHAT FEELS LIKE YOU",
  },
];

function StoryHero() {
  return (
    <section className="story-hero">
      <div className="story-hero-inner">
        <div className="story-hero-copy">
          <span className="story-kicker">
            THREADS <span>/</span> OUR STORY
          </span>

          <h1>
            Beyond the
            <em>ordinary.</em>
          </h1>

          <div className="story-hero-rule" />

          <p>
            We believe getting dressed should feel effortless. A thoughtful
            approach to everyday menswear, where timeless design meets the
            confidence of being yourself.
          </p>

          <Link to="/products" className="story-primary-link">
            DISCOVER THE COLLECTION
            <span>↗</span>
          </Link>
        </div>

        <div className="story-hero-visual">
          <img
            src="/images/our-story/story-hero.jpg"
            alt="A relaxed Mediterranean setting representing the world of THREADS"
          />

          <div className="story-image-index">
            <span>THE WORLD OF</span>
            <strong>THREADS.</strong>
          </div>
        </div>
      </div>

      <div className="story-hero-bottom">
        <span>DESIGNED FOR THE WAY YOU LIVE</span>
        <span>EST. 2025</span>
      </div>
    </section>
  );
}

function StoryChapters() {
  return (
    <section className="story-chapters">
      <div className="story-section-heading">
        <div className="story-section-heading-copy">
          <span className="story-kicker">THE THINKING BEHIND THREADS</span>

          <h2>
            Not just what you wear.
            <em>But how it makes you feel.</em>
          </h2>
        </div>
      </div>

      <div className="story-chapter-grid">
        {storyChapters.map((chapter) => (
          <article className="story-chapter" key={chapter.number}>
            <div className="story-chapter-image">
              <img src={chapter.image} alt={chapter.imageAlt} loading="lazy" />

              <span className="story-chapter-image-number">
                {chapter.number}
              </span>
            </div>

            <div className="story-chapter-meta">
              <span>{chapter.category}</span>
              <span>THREADS®</span>
            </div>

            <h3>{chapter.title}</h3>

            <h4>{chapter.heading}</h4>

            <p>{chapter.description}</p>

            <span className="story-chapter-note">{chapter.note}</span>
          </article>
        ))}
      </div>

      <div className="story-chapters-footer">
        <span>THOUGHTFUL CHOICES. CONSIDERED DETAILS.</span>
        <span>01 — 03 / THE THREADS APPROACH</span>
      </div>
    </section>
  );
}

function StoryPhilosophy() {
  return (
    <section className="story-philosophy">
      <div className="story-philosophy-topline">
        <span>OUR POINT OF VIEW</span>
        <span>THREADS / EST. 2025</span>
      </div>

      <div className="story-philosophy-main">
        <span className="story-kicker">THE THREADS PHILOSOPHY</span>

        <h2>
          Style is not
          <br />
          about more.
          <em>It's about what matters.</em>
        </h2>

        <div className="story-philosophy-divider" />

        <p>
          Thoughtful choices. Considered details.
          <br />
          Everyday confidence.
        </p>

        <Link to="/products" className="story-philosophy-link">
          FIND YOUR EVERYDAY STYLE
          <span>↗</span>
        </Link>
      </div>

      <span className="story-philosophy-watermark">T.</span>
    </section>
  );
}

function OurStory() {
  return (
    <main className="our-story-page">
      <StoryHero />
      <StoryChapters />
      <StoryPhilosophy />
      <Footer />
    </main>
  );
}

export default OurStory;
