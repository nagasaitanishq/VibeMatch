import "./HowItWorks.css";

function HowItWorks() {
  const steps = [
    {
      icon: "📸",
      title: "Upload or Describe",
      text: "Upload an image or tell VibeMatch how you feel.",
    },
    {
      icon: "🤖",
      title: "AI Understands",
      text: "AI analyzes your mood, genre, energy, and language.",
    },
    {
      icon: "🎧",
      title: "Discover Music",
      text: "Get personalized songs that match your vibe.",
    },
  ];

  return (
    <section className="how-it-works-home">

      <div className="how-title">
        <h2>✨ How VibeMatch Works</h2>
        <p>Three simple steps to discover your next favorite song.</p>
      </div>

      <div className="how-steps">

        {steps.map((step, index) => (
          <div className="how-step" key={step.title}>

            <div className="how-icon">
              {step.icon}
            </div>

            <div className="how-number">
              0{index + 1}
            </div>

            <h3>{step.title}</h3>

            <p>{step.text}</p>

          </div>
        ))}

      </div>

    </section>
  );
}

export default HowItWorks;