import "./Hero.css";

function Hero() {
  const scrollToUpload = () => {
    const uploadSection = document.querySelector(".upload-card");

    if (uploadSection) {
      uploadSection.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  return (
    <section className="hero">

      <div className="hero-content">

        <div className="hero-icon">
          🎵
        </div>

        <div className="hero-badge">
          ✨ AI-Powered Music Discovery
        </div>

        <h1>
          Music That Matches
          <span>Your Vibe</span>
        </h1>

        <p>
          Tell us how you feel, upload an image,
          or choose your vibe. VibeMatch uses AI
          to discover songs made for your mood.
        </p>

        <button
          className="hero-button"
          onClick={scrollToUpload}
        >
          🎧 Start Discovering
          <span>↓</span>
        </button>

        <div className="hero-features">

          <div className="hero-feature">
            <span>🤖</span>
            <p>AI Powered</p>
          </div>

          <div className="hero-feature">
            <span>🎧</span>
            <p>Personalized</p>
          </div>

          <div className="hero-feature">
            <span>❤️</span>
            <p>Save Favorites</p>
          </div>

        </div>

      </div>

    </section>
  );
}

export default Hero;