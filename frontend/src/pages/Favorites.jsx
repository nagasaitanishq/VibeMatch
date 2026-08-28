import { Link } from "react-router-dom";
import { useFavorites } from "../components/context/FavoritesContext";
import SongCard from "../components/SongCard";
import "./Favorites.css";

function Favorites() {
  const { favorites, clearFavorites } = useFavorites();

  const handleClearFavorites = () => {
    if (favorites.length === 0) {
      return;
    }

    const confirmClear = window.confirm(
      "Are you sure you want to remove all your favorite songs?"
    );

    if (confirmClear) {
      clearFavorites();
    }
  };

  return (
    <main className="favorites-page">

      {/* =========================
          HEADER
      ========================= */}

      <section className="favorites-header">

        <div className="favorites-icon">
          ❤️
        </div>

        <h1>Your Favorites</h1>

        <p>
          {favorites.length === 0
            ? "Your favorite songs will appear here."
            : `${favorites.length} ${
                favorites.length === 1
                  ? "song"
                  : "songs"
              } saved to your collection`}
        </p>

      </section>


      {/* =========================
          FAVORITES CONTENT
      ========================= */}

      {favorites.length > 0 ? (

        <section className="favorites-content">

          {/* Toolbar */}

          <div className="favorites-toolbar">

            <div className="favorites-count-text">
              🎵{" "}
              <strong>
                {favorites.length}
              </strong>{" "}
              {favorites.length === 1
                ? "Favorite Song"
                : "Favorite Songs"}
            </div>


            <button
              className="clear-favorites-btn"
              onClick={handleClearFavorites}
            >
              🗑️ Clear All
            </button>

          </div>


          {/* Song Grid */}

          <div className="favorites-grid">

            {favorites.map((song, index) => (

              <SongCard
                key={
                  song.spotify_url || index
                }
                song={song}
              />

            ))}

          </div>

        </section>

      ) : (

        /* =========================
           EMPTY STATE
        ========================= */

        <section className="favorites-empty">

          <div className="empty-heart">
            ♡
          </div>

          <h2>
            No Favorites Yet
          </h2>

          <p>
            Start discovering music and tap
            the ♡ icon to save songs you love.
          </p>

          <Link
            to="/"
            className="discover-favorites-btn"
          >
            🎵 Discover Music
          </Link>

        </section>

      )}

    </main>
  );
}

export default Favorites;