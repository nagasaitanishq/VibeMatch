import "./About.css";

function About() {
  return (
    <div className="about-page">

      <section className="about-hero">
        <div className="about-icon">🎵</div>

        <h1>About VibeMatch</h1>

        <p>
          Music that understands your mood.
          VibeMatch uses AI to connect your emotions,
          descriptions, and images with songs you'll love.
        </p>
      </section>


      <section className="about-cards">

        <div className="about-card">
          <div className="about-card-icon">🤖</div>

          <h2>AI Powered</h2>

          <p>
            VibeMatch analyzes your description or uploaded
            image and understands the mood, genre, energy,
            and language that best match your vibe.
          </p>
        </div>


        <div className="about-card">
          <div className="about-card-icon">🎧</div>

          <h2>Personalized Music</h2>

          <p>
            Get music recommendations based on your
            individual mood instead of searching through
            endless playlists.
          </p>
        </div>


        <div className="about-card">
          <div className="about-card-icon">❤️</div>

          <h2>Your Favorites</h2>

          <p>
            Save songs you love and easily access them
            anytime from your Favorites collection.
          </p>
        </div>

      </section>


      <section className="how-it-works">

        <h2>✨ How VibeMatch Works</h2>

        <div className="steps">

          <div className="step">
            <span>01</span>

            <h3>Tell Us Your Vibe</h3>

            <p>
              Enter a description, choose a mood,
              or upload an image.
            </p>
          </div>


          <div className="step">
            <span>02</span>

            <h3>AI Understands</h3>

            <p>
              Our AI analyzes your input and creates
              a personalized music profile.
            </p>
          </div>


          <div className="step">
            <span>03</span>

            <h3>Discover Music</h3>

            <p>
              Get songs that match your mood,
              energy, genre, and language.
            </p>
          </div>

        </div>

      </section>


      <section className="about-cta">

        <h2>Ready to find your vibe?</h2>

        <p>
          Let VibeMatch discover your next favorite song.
        </p>

      </section>

    </div>
  );
}

export default About;