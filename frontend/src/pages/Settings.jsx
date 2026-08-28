import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useVibeMatch } from "../components/context/VibeMatchContext";

import "./Settings.css";


function Settings() {

  const navigate = useNavigate();

  const {
    language,
    setLanguage,
    mood,
    setMood,
    genre,
    setGenre,
  } = useVibeMatch();


  /* =========================================
     THEME
  ========================================= */

  const [theme, setTheme] = useState(() => {

    return (
      localStorage.getItem("vibeTheme") ||
      "dark"
    );

  });


  /* =========================================
     NOTIFICATIONS
  ========================================= */

  const [notifications, setNotifications] =
    useState(() => {

      return (
        localStorage.getItem(
          "vibeNotifications"
        ) !== "false"
      );

    });


  const [saved, setSaved] = useState(false);


  /* =========================================
     APPLY THEME
  ========================================= */

  useEffect(() => {

    document.documentElement.setAttribute(
      "data-theme",
      theme
    );

    localStorage.setItem(
      "vibeTheme",
      theme
    );

  }, [theme]);


  /* =========================================
     SAVE SETTINGS
  ========================================= */

  const saveSettings = () => {

    localStorage.setItem(
      "vibeLanguage",
      language
    );

    localStorage.setItem(
      "vibeMood",
      mood
    );

    localStorage.setItem(
      "vibeGenre",
      genre
    );

    localStorage.setItem(
      "vibeNotifications",
      String(notifications)
    );

    localStorage.setItem(
      "vibeTheme",
      theme
    );


    setSaved(true);


    setTimeout(() => {

      setSaved(false);

    }, 2000);

  };


  /* =========================================
     CLEAR RECENTLY PLAYED
  ========================================= */

  const clearRecentlyPlayed = () => {

    if (
      !localStorage.getItem(
        "recentlyPlayed"
      )
    ) {

      return;

    }


    const confirmClear = window.confirm(
      "Clear all recently played songs?"
    );


    if (!confirmClear) {
      return;
    }


    localStorage.removeItem(
      "recentlyPlayed"
    );


    window.dispatchEvent(
      new Event(
        "recentlyPlayedUpdated"
      )
    );

  };


  /* =========================================
     CLEAR ALL MUSIC DATA
  ========================================= */

  const clearMusicData = () => {

    const confirmClear = window.confirm(
      "This will remove your Favorites, Recently Played songs and recommendations. Continue?"
    );


    if (!confirmClear) {
      return;
    }


    localStorage.removeItem(
      "favorites"
    );

    localStorage.removeItem(
      "recentlyPlayed"
    );

    localStorage.removeItem(
      "recentRecommendations"
    );


    window.dispatchEvent(
      new Event(
        "recentlyPlayedUpdated"
      )
    );


    window.dispatchEvent(
      new Event(
        "recommendationsUpdated"
      )
    );


    alert(
      "Music data cleared."
    );

  };


  return (

    <main className="settings-page">


      {/* =====================================
          HEADER
      ===================================== */}

      <section className="settings-header">

        <div className="settings-icon">
          ⚙️
        </div>


        <h1>
          Settings
        </h1>


        <p>
          Customize your VibeMatch experience.
        </p>

      </section>


      <section className="settings-card">


        {/* =================================
            APPEARANCE
        ================================= */}

        <div className="settings-section">

          <div className="settings-section-title">

            <span>
              🎨
            </span>


            <div>

              <h2>
                Appearance
              </h2>


              <p>
                Choose how VibeMatch looks.
              </p>

            </div>

          </div>


          <div className="settings-options">


            {/* DARK */}

            <button
              type="button"
              className={`settings-option ${
                theme === "dark"
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                setTheme("dark")
              }
            >

              <span>
                🌙
              </span>


              <div>

                <strong>
                  Dark
                </strong>


                <small>
                  Recommended
                </small>

              </div>

            </button>


            {/* LIGHT */}

            <button
              type="button"
              className={`settings-option ${
                theme === "light"
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                setTheme("light")
              }
            >

              <span>
                ☀️
              </span>


              <div>

                <strong>
                  Light
                </strong>


                <small>
                  Bright appearance
                </small>

              </div>

            </button>

          </div>

        </div>


        {/* =================================
            MUSIC PREFERENCES
        ================================= */}

        <div className="settings-section">

          <div className="settings-section-title">

            <span>
              🎵
            </span>


            <div>

              <h2>
                Music Preferences
              </h2>


              <p>
                Set your default recommendation preferences.
              </p>

            </div>

          </div>


          {/* LANGUAGE */}

          <label className="settings-field">

            <span>
              🌍 Preferred Language
            </span>


            <select
              value={language}
              onChange={(event) =>
                setLanguage(
                  event.target.value
                )
              }
            >

              <option value="Any">
                Any Language
              </option>

              <option value="English">
                English
              </option>

              <option value="Hindi">
                Hindi
              </option>

              <option value="Telugu">
                Telugu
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

              <option value="Japanese">
                Japanese
              </option>

              <option value="Korean">
                Korean
              </option>

              <option value="Spanish">
                Spanish
              </option>

            </select>

          </label>


          {/* MOOD */}

          <label className="settings-field">

            <span>
              🎭 Default Mood
            </span>


            <select
              value={mood}
              onChange={(event) =>
                setMood(
                  event.target.value
                )
              }
            >

              <option value="Any">
                Any Mood
              </option>

              <option value="Happy">
                Happy
              </option>

              <option value="Sad">
                Sad
              </option>

              <option value="Relaxed">
                Relaxed
              </option>

              <option value="Energetic">
                Energetic
              </option>

              <option value="Romantic">
                Romantic
              </option>

              <option value="Motivational">
                Motivational
              </option>

            </select>

          </label>


          {/* GENRE */}

          <label className="settings-field">

            <span>
              🎸 Default Genre
            </span>


            <select
              value={genre}
              onChange={(event) =>
                setGenre(
                  event.target.value
                )
              }
            >

              <option value="Any">
                Any Genre
              </option>

              <option value="Pop">
                Pop
              </option>

              <option value="Rock">
                Rock
              </option>

              <option value="Hip-Hop">
                Hip-Hop
              </option>

              <option value="R&B">
                R&B
              </option>

              <option value="Classical">
                Classical
              </option>

              <option value="Lo-Fi">
                Lo-Fi
              </option>

              <option value="Electronic">
                Electronic
              </option>

            </select>

          </label>

        </div>


        {/* =================================
            NOTIFICATIONS
        ================================= */}

        <div className="settings-section">

          <div className="settings-section-title">

            <span>
              🔔
            </span>


            <div>

              <h2>
                Notifications
              </h2>


              <p>
                Manage your VibeMatch notifications.
              </p>

            </div>

          </div>


          <div className="notification-row">

            <div>

              <strong>
                Music Recommendations
              </strong>


              <small>
                Allow VibeMatch to show recommendation updates.
              </small>

            </div>


            <button
              type="button"
              className={`toggle-button ${
                notifications
                  ? "enabled"
                  : ""
              }`}
              onClick={() =>
                setNotifications(
                  !notifications
                )
              }
              aria-label="Toggle notifications"
            >

              <span />

            </button>

          </div>

        </div>


        {/* =================================
            MUSIC DATA
        ================================= */}

        <div className="settings-section">

          <div className="settings-section-title">

            <span>
              🗑️
            </span>


            <div>

              <h2>
                Music Data
              </h2>


              <p>
                Manage your saved music data.
              </p>

            </div>

          </div>


          <div className="data-actions">

            <button
              type="button"
              onClick={
                clearRecentlyPlayed
              }
              className="data-button"
            >

              🕘 Clear Recently Played

            </button>


            <button
              type="button"
              onClick={
                clearMusicData
              }
              className="data-button danger"
            >

              🗑️ Clear All Music Data

            </button>

          </div>

        </div>


        {/* =================================
            SAVE / BACK
        ================================= */}

        <div className="settings-footer">

          <button
            type="button"
            className="back-button"
            onClick={() =>
              navigate("/")
            }
          >
            ← Back
          </button>


          <button
            type="button"
            className="save-settings-button"
            onClick={saveSettings}
          >

            {saved
              ? "✓ Saved!"
              : "💾 Save Settings"}

          </button>

        </div>


      </section>

    </main>

  );
}


export default Settings;