import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Discover.css";

function Discover() {
  const navigate = useNavigate();

  const [selectedMood, setSelectedMood] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");

  const vibes = [
    {
      emoji: "😊",
      name: "Happy",
      prompt: "happy uplifting songs",
    },
    {
      emoji: "😌",
      name: "Relaxing",
      prompt: "relaxing peaceful songs",
    },
    {
      emoji: "🔥",
      name: "Energetic",
      prompt: "energetic high energy songs",
    },
    {
      emoji: "❤️",
      name: "Romantic",
      prompt: "romantic love songs",
    },
    {
      emoji: "💔",
      name: "Sad",
      prompt: "emotional sad songs",
    },
    {
      emoji: "🌙",
      name: "Calm",
      prompt: "calm soothing songs",
    },
  ];

  const languages = [
    // Indian
    "Telugu",
    "Hindi",
    "Tamil",
    "Kannada",
    "Malayalam",
    "Bengali",
    "Marathi",
    "Punjabi",

    // International
    "English",
    "Spanish",
    "French",
    "German",
    "Italian",
    "Portuguese",
    "Japanese",
    "Korean",
    "Chinese",
    "Arabic",
    "Russian",
    "Turkish",
  ];

  const findSongs = () => {
    if (!selectedMood && !selectedLanguage) {
      alert("Please select a mood or language.");
      return;
    }

    const params = new URLSearchParams();

    if (selectedMood) {
      params.set("prompt", selectedMood);
    }

    if (selectedLanguage) {
      params.set("language", selectedLanguage);
    }

    navigate(`/?${params.toString()}`);
  };

  return (
    <div className="discover-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="discover-header">

        <span className="discover-icon">
          🔍
        </span>

        <h1>
          Discover Your Vibe
        </h1>

        <p>
          Choose your mood and language to find
          music that perfectly matches your vibe.
        </p>

      </div>


      {/* =========================
          MOOD SELECTION
      ========================= */}

      <section className="discover-section">

        <h2>
          🎭 Choose Your Mood
        </h2>

        <div className="vibe-grid">

          {vibes.map((vibe) => (

            <button
              key={vibe.name}
              className={`vibe-card ${
                selectedMood === vibe.prompt
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                setSelectedMood(
                  selectedMood === vibe.prompt
                    ? ""
                    : vibe.prompt
                )
              }
            >

              <span className="vibe-emoji">
                {vibe.emoji}
              </span>

              <span className="vibe-name">
                {vibe.name}
              </span>

              {selectedMood === vibe.prompt && (
                <span className="selected-check">
                  ✓
                </span>
              )}

            </button>

          ))}

        </div>

      </section>


      {/* =========================
          LANGUAGE DROPDOWN
      ========================= */}

      <section className="discover-section language-section">

        <h2>
          🌍 Choose Your Language
        </h2>

        <div className="language-select-wrapper">

  <select
            value={selectedLanguage}
            onChange={(e) =>
              setSelectedLanguage(e.target.value)
            }
            className="language-select"
          >

            <option value="">
              Any Language
            </option>

            <optgroup label="🇮🇳 Indian Languages">

              <option value="Telugu">
                Telugu
              </option>

              <option value="Hindi">
                Hindi
              </option>

              <option value="Tamil">
                Tamil
              </option>

              <option value="Kannada">
                Kannada
              </option>

              <option value="Malayalam">
                Malayalam
              </option>

              <option value="Bengali">
                Bengali
              </option>

              <option value="Marathi">
                Marathi
              </option>

              <option value="Punjabi">
                Punjabi
              </option>

            </optgroup>


            <optgroup label="🌍 International Languages">

              <option value="English">
                English
              </option>

              <option value="Spanish">
                Spanish
              </option>

              <option value="French">
                French
              </option>

              <option value="German">
                German
              </option>

              <option value="Italian">
                Italian
              </option>

              <option value="Portuguese">
                Portuguese
              </option>

              <option value="Japanese">
                Japanese
              </option>

              <option value="Korean">
                Korean
              </option>

              <option value="Chinese">
                Chinese
              </option>

              <option value="Arabic">
                Arabic
              </option>

              <option value="Russian">
                Russian
              </option>

              <option value="Turkish">
                Turkish
              </option>

            </optgroup>

          </select>

        </div>

      </section>


      {/* =========================
          SELECTION SUMMARY
      ========================= */}

      {(selectedMood || selectedLanguage) && (

        <div className="selection-summary">

          <h3>
            ✨ Your Selection
          </h3>

          <div className="selection-tags">

            {selectedMood && (
              <span>
                🎭 {selectedMood}
              </span>
            )}

            {selectedLanguage && (
              <span>
                🌍 {selectedLanguage}
              </span>
            )}

          </div>

        </div>

      )}


      {/* =========================
          FIND SONGS
      ========================= */}

      <button
        className="find-songs-btn"
        onClick={findSongs}
        disabled={
          !selectedMood &&
          !selectedLanguage
        }
      >
        🎵 Find My Songs
      </button>


      {/* =========================
          TIP
      ========================= */}

      <div className="discover-tip">

        💡 Select a mood, language, or both for a
        more personalized recommendation.

      </div>

    </div>
  );
}

export default Discover;