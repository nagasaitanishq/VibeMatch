import { Link, useNavigate } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const navigate = useNavigate();

  const quickVibes = [
    { name: "Happy", emoji: "😊" },
    { name: "Relaxing", emoji: "😌" },
    { name: "Energetic", emoji: "🔥" },
    { name: "Romantic", emoji: "❤️" },
    { name: "Sad", emoji: "💔" },
    { name: "Calm", emoji: "🌙" },
  ];

  const handleVibe = (vibe) => {
    navigate(`/?prompt=I want ${vibe} songs`);
  };

  return (
    <footer className="footer">

      <div className="footer-content">

        {/* VibeMatch */}
        <div className="footer-brand">
          <h2>🎵 VibeMatch</h2>

          <p>
            Discover music that matches your mood,
            emotions, and vibe with AI.
          </p>
        </div>

        {/* Explore */}
        <div className="footer-links">
          <h3>🔗 Explore</h3>

          <Link to="/">Home</Link>
          <Link to="/discover">Discover</Link>
          <Link to="/about">About</Link>
        </div>

        {/* Quick Vibe */}
        <div className="footer-vibes">
          <h3>🎶 Quick Vibe</h3>

          <div className="quick-vibe-grid">
            {quickVibes.map((vibe) => (
              <button
                key={vibe.name}
                onClick={() => handleVibe(vibe.name)}
              >
                {vibe.emoji} {vibe.name}
              </button>
            ))}
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © 2026 VibeMatch. Made with 🎵 and AI.
        </p>
      </div>

    </footer>
  );
}

export default Footer;