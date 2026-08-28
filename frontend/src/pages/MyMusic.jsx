import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  useFavorites,
} from "../components/context/FavoritesContext";

import {
  useAuth,
} from "../components/context/AuthContext";

import SongCard from "../components/SongCard";

import api from "../services/api";

import "./MyMusic.css";


/* =========================================
   GET UNIQUE USER KEY
========================================= */

function getUserKey(user) {

  if (!user) {
    return null;
  }


  const identifier =
    user.id ||
    user.email ||
    user.username ||
    user.full_name ||
    user.name;


  if (!identifier) {
    return null;
  }


  return String(identifier)
    .trim()
    .toLowerCase()
    .replace(
      /[^a-z0-9_-]/g,
      "_"
    );

}


/* =========================================
   LOAD LOCAL STORAGE SAFELY
   Used only for recommendations
========================================= */

function loadSongs(key) {

  if (!key) {
    return [];
  }


  try {

    const saved =
      localStorage.getItem(key);


    if (!saved) {
      return [];
    }


    const parsed =
      JSON.parse(saved);


    return Array.isArray(parsed)
      ? parsed
      : [];

  } catch (error) {

    console.error(
      `Unable to load ${key}:`,
      error
    );

    return [];

  }

}


/* =========================================
   MY MUSIC
========================================= */

function MyMusic() {

  const navigate =
    useNavigate();


  /* =========================================
     AUTH
  ========================================= */

  const {
    user,
    loading: authLoading,
  } = useAuth();


  /* =========================================
     FAVORITES
  ========================================= */

  const {
    favorites,
  } = useFavorites();


  /* =========================================
     USER KEY
  ========================================= */

  const userKey =
    getUserKey(user);


  /* =========================================
     RECOMMENDATIONS KEY
  ========================================= */

  const recommendationsKey =
    userKey
      ? `recentRecommendations_${userKey}`
      : null;


  /* =========================================
     RECENTLY PLAYED
     NOW FROM BACKEND
  ========================================= */

  const [
    recentlyPlayed,
    setRecentlyPlayed,
  ] = useState([]);


  const [
    recentlyPlayedLoading,
    setRecentlyPlayedLoading,
  ] = useState(false);


  /* =========================================
     RECOMMENDATIONS
  ========================================= */

  const [
    recentRecommendations,
    setRecentRecommendations,
  ] = useState([]);


  /* =========================================
     LOAD RECENTLY PLAYED FROM BACKEND
  ========================================= */

  const loadRecentlyPlayed =
    async () => {

      if (
        authLoading ||
        !user ||
        !userKey
      ) {

        setRecentlyPlayed([]);

        return;

      }


      const token =
        localStorage.getItem(
          "access_token"
        );


      if (!token) {

        setRecentlyPlayed([]);

        return;

      }


      try {

        setRecentlyPlayedLoading(
          true
        );


        const response =
          await api.get(
            "/recently-played",
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        const songs =
          response.data?.songs;


        setRecentlyPlayed(
          Array.isArray(songs)
            ? songs
            : []
        );

      } catch (error) {

        console.error(
          "Unable to load recently played:",
          error
        );


        /*
         * If the token is invalid,
         * don't show old/local data.
         */

        setRecentlyPlayed([]);

      } finally {

        setRecentlyPlayedLoading(
          false
        );

      }

    };


  /* =========================================
     LOAD RECOMMENDATIONS
     LOCAL STORAGE
  ========================================= */

  const loadRecommendations =
    () => {

      if (
        authLoading ||
        !user ||
        !recommendationsKey
      ) {

        setRecentRecommendations([]);

        return;

      }


      setRecentRecommendations(
        loadSongs(
          recommendationsKey
        )
      );

    };


  /* =========================================
     LOAD USER MUSIC
  ========================================= */

  useEffect(() => {

    if (
      authLoading ||
      !user ||
      !userKey
    ) {

      setRecentlyPlayed([]);

      setRecentRecommendations([]);

      return;

    }


    /*
     * Recently Played → BACKEND
     */

    loadRecentlyPlayed();


    /*
     * Recommendations → LOCAL STORAGE
     */

    loadRecommendations();

  }, [
    authLoading,
    user,
    userKey,
    recommendationsKey,
  ]);


  /* =========================================
     REFRESH MUSIC
  ========================================= */

  useEffect(() => {

    const refreshMusic = () => {

      if (
        authLoading ||
        !user ||
        !userKey
      ) {

        setRecentlyPlayed([]);

        setRecentRecommendations([]);

        return;

      }


      /*
       * Always get Recently Played
       * from backend.
       */

      loadRecentlyPlayed();


      /*
       * Recommendations remain
       * local-storage based.
       */

      loadRecommendations();

    };


    /* =====================================
       REFRESH WHEN WINDOW GETS FOCUS
    ===================================== */

    window.addEventListener(
      "focus",
      refreshMusic
    );


    /* =====================================
       SONG PLAYED
    ===================================== */

    window.addEventListener(
      "recentlyPlayedUpdated",
      refreshMusic
    );


    /* =====================================
       RECOMMENDATIONS UPDATED
    ===================================== */

    window.addEventListener(
      "recommendationsUpdated",
      refreshMusic
    );


    return () => {

      window.removeEventListener(
        "focus",
        refreshMusic
      );


      window.removeEventListener(
        "recentlyPlayedUpdated",
        refreshMusic
      );


      window.removeEventListener(
        "recommendationsUpdated",
        refreshMusic
      );

    };

  }, [
    authLoading,
    user,
    userKey,
    recommendationsKey,
  ]);


  /* =========================================
     CLEAR RECENTLY PLAYED
     BACKEND
  ========================================= */

  const clearRecentlyPlayed =
    async () => {

      if (
        !user ||
        !userKey ||
        recentlyPlayed.length === 0
      ) {

        return;

      }


      const confirmClear =
        window.confirm(
          "Are you sure you want to clear your recently played songs?"
        );


      if (!confirmClear) {
        return;
      }


      const token =
        localStorage.getItem(
          "access_token"
        );


      if (!token) {

        alert(
          "Please login again to clear recently played songs."
        );

        navigate("/login");

        return;

      }


      try {

        setRecentlyPlayedLoading(
          true
        );


        await api.delete(
          "/recently-played",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );


        setRecentlyPlayed([]);


        window.dispatchEvent(
          new Event(
            "recentlyPlayedUpdated"
          )
        );


      } catch (error) {

        console.error(
          "Unable to clear recently played:",
          error
        );


        if (
          error.response?.status === 401
        ) {

          alert(
            "Your session has expired. Please login again."
          );

          navigate("/login");

        } else {

          alert(
            "Unable to clear recently played songs. Please try again."
          );

        }

      } finally {

        setRecentlyPlayedLoading(
          false
        );

      }

    };


  /* =========================================
     AUTH LOADING
  ========================================= */

  if (authLoading) {

    return (

      <main className="my-music-page">

        <section className="my-music-header">

          <div className="my-music-icon">
            🎵
          </div>


          <h1>
            My Music
          </h1>


          <p>
            Loading your music...
          </p>

        </section>

      </main>

    );

  }


  /* =========================================
     NOT LOGGED IN
  ========================================= */

  if (!user) {

    return (

      <main className="my-music-page">

        <section className="my-music-header">

          <div className="my-music-icon">
            🔐
          </div>


          <h1>
            Login Required
          </h1>


          <p>
            Please login to view your personal music collection.
          </p>


          <button
            type="button"
            onClick={() =>
              navigate("/login")
            }
          >
            🔐 Login
          </button>

        </section>

      </main>

    );

  }


  /* =========================================
     PAGE
  ========================================= */

  return (

    <main className="my-music-page">


      {/* =====================================
          HEADER
      ===================================== */}

      <section className="my-music-header">

        <div className="my-music-icon">
          🎵
        </div>


        <h1>
          My Music
        </h1>


        <p>
          Your personal VibeMatch music collection.
        </p>

      </section>


      {/* =====================================
          FAVORITES
      ===================================== */}

      <section className="music-section">

        <div className="music-section-header">

          <div>

            <h2>
              ❤️ Favorites
            </h2>


            <p>
              Songs you've saved
            </p>

          </div>


          <button
            type="button"
            onClick={() =>
              navigate("/favorites")
            }
          >
            View All →
          </button>

        </div>


        {favorites.length > 0 ? (

          <div className="music-grid">

            {favorites
              .slice(0, 4)
              .map(
                (song, index) => (

                  <SongCard
                    key={
                      song.spotify_url ||
                      index
                    }
                    song={song}
                  />

                )
              )}

          </div>

        ) : (

          <div className="music-empty">

            <span>
              ♡
            </span>


            <h3>
              No favorites yet
            </h3>


            <p>
              Discover music and save songs you love.
            </p>


            <button
              type="button"
              onClick={() =>
                navigate("/")
              }
            >
              🎵 Discover Music
            </button>

          </div>

        )}

      </section>


      {/* =====================================
          RECENTLY PLAYED
      ===================================== */}

      <section className="music-section">

        <div className="music-section-header">

          <div>

            <h2>
              🕘 Recently Played
            </h2>


            <p>
              Your recently played songs
            </p>

          </div>


          {recentlyPlayed.length > 0 && (

            <button
              type="button"
              onClick={
                clearRecentlyPlayed
              }
              disabled={
                recentlyPlayedLoading
              }
            >
              {recentlyPlayedLoading
                ? "🔄 Clearing..."
                : "🗑️ Clear"}
            </button>

          )}

        </div>


        {recentlyPlayedLoading &&
        recentlyPlayed.length === 0 ? (

          <div className="music-empty">

            <span>
              🔄
            </span>


            <h3>
              Loading recently played...
            </h3>


            <p>
              Getting your listening history.
            </p>

          </div>

        ) : recentlyPlayed.length > 0 ? (

          <div className="music-grid">

            {recentlyPlayed
              .slice(0, 4)
              .map(
                (song, index) => (

                  <SongCard
                    key={
                      song.spotify_url ||
                      index
                    }
                    song={song}
                  />

                )
              )}

          </div>

        ) : (

          <div className="music-empty">

            <span>
              🕘
            </span>


            <h3>
              Nothing played yet
            </h3>


            <p>
              Songs you play will appear here.
            </p>

          </div>

        )}

      </section>


      {/* =====================================
          AI RECOMMENDATIONS
      ===================================== */}

      <section className="music-section">

        <div className="music-section-header">

          <div>

            <h2>
              🤖 Recommended For You
            </h2>


            <p>
              Your latest AI music recommendations
            </p>

          </div>

        </div>


        {recentRecommendations.length > 0 ? (

          <div className="music-grid">

            {recentRecommendations
              .slice(0, 4)
              .map(
                (song, index) => (

                  <SongCard
                    key={
                      song.spotify_url ||
                      index
                    }
                    song={song}
                  />

                )
              )}

          </div>

        ) : (

          <div className="music-empty">

            <span>
              ✨
            </span>


            <h3>
              No recommendations yet
            </h3>


            <p>
              Use VibeMatch to discover music
              based on your mood.
            </p>


            <button
              type="button"
              onClick={() =>
                navigate("/")
              }
            >
              ✨ Find My Vibe
            </button>

          </div>

        )}

      </section>


    </main>

  );

}


export default MyMusic;