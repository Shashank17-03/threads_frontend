import "./Preloader.css";

function Preloader({ isExiting }) {
  return (
    <div className={`preloader ${isExiting ? "is-exiting" : ""}`}>
      <div className="preloader-content">
        <div className="preloader-logo">
          <div className="thread-ring"></div>

          <img
            src="/favicon/favicon.png"
            alt="THREADS"
            className="preloader-image"
          />
        </div>

        <div className="preloader-loading">
          <span>CRAFTING YOUR EXPERIENCE</span>
          <div className="loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <div className="preloader-progress">
          <div className="preloader-progress-bar"></div>
        </div>
      </div>
    </div>
  );
}

export default Preloader;
