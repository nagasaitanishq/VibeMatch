import "./AnalysisCard.css";

function AnalysisCard({ aiResult }) {
  if (!aiResult) return null;

  return (
    <div className="analysis-card">

      <div className="analysis-header">
        <h2>🤖 AI Mood Analysis</h2>
        <p>Your personalized music profile</p>
      </div>

      <div className="analysis-grid">

        <div className="analysis-item">
          <span>😊 Mood</span>
          <strong>{aiResult.mood}</strong>
        </div>

        <div className="analysis-item">
          <span>🎭 Genre</span>
          <strong>{aiResult.genre}</strong>
        </div>

        <div className="analysis-item">
          <span>⚡ Energy</span>
          <strong>{aiResult.energy}</strong>
        </div>

        <div className="analysis-item">
          <span>🌍 Language</span>
          <strong>{aiResult.language}</strong>
        </div>

      </div>

      <div className="reason-box">
        <h3>💡 Why these songs?</h3>
        <p>{aiResult.reason}</p>
      </div>

    </div>
  );
}

export default AnalysisCard;