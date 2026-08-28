import { useNavigate } from "react-router-dom";

import { useAuth } from "../components/context/AuthContext";
import { useFavorites } from "../components/context/FavoritesContext";

import "./Profile.css";


function Profile() {

  const navigate = useNavigate();

  const {
    user,
    logout,
  } = useAuth();

  const {
    favorites,
  } = useFavorites();


  /* =========================================
     USER INFORMATION
  ========================================= */

  const userName =
    user?.name ||
    user?.username ||
    user?.full_name ||
    "User";


  const userEmail =
    user?.email ||
    "No email available";


  /* =========================================
     USER INITIALS
  ========================================= */

  const getInitials = (name) => {

    if (!name || name === "User") {
      return "👤";
    }


    const words =
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean);


    if (words.length === 1) {

      return words[0]
        .charAt(0)
        .toUpperCase();

    }


    return (
      words[0].charAt(0) +
      words[words.length - 1].charAt(0)
    ).toUpperCase();

  };


  const initials =
    getInitials(userName);


  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = () => {

    logout();

    navigate(
      "/login",
      { replace: true }
    );

  };


  /* =========================================
     PROFILE UI
  ========================================= */

  return (

    <main className="profile-page">

      <section className="profile-card">


        {/* =====================================
            PROFILE HEADER
        ===================================== */}

        <div className="profile-main">


          <div className="profile-page-avatar">

            {initials}

          </div>


          <div className="profile-page-info">

            <h1>
              {userName}
            </h1>


            <p>
              {userEmail}
            </p>


            <span className="profile-status">
              ● Active VibeMatch Account
            </span>

          </div>

        </div>


        {/* =====================================
            ACCOUNT INFORMATION
        ===================================== */}

        <div className="profile-section">

          <h2>
            👤 Account Information
          </h2>


          <div className="profile-info-grid">


            <div className="profile-info-item">

              <span>
                Name
              </span>


              <strong>
                {userName}
              </strong>

            </div>


            <div className="profile-info-item">

              <span>
                Email
              </span>


              <strong>
                {userEmail}
              </strong>

            </div>

          </div>

        </div>


        {/* =====================================
            MUSIC STATISTICS
        ===================================== */}

        <div className="profile-section">

          <h2>
            🎵 Your Music
          </h2>


          <div className="profile-stats">


            {/* FAVORITES */}

            <button
              type="button"
              onClick={() =>
                navigate("/favorites")
              }
              className="profile-stat"
            >

              <strong>
                {favorites.length}
              </strong>


              <span>
                ❤️ Favorites
              </span>

            </button>


            {/* MY MUSIC */}

            <button
              type="button"
              onClick={() =>
                navigate("/my-music")
              }
              className="profile-stat"
            >

              <strong>
                🎵
              </strong>


              <span>
                My Music
              </span>

            </button>

          </div>

        </div>


        {/* =====================================
            SETTINGS
        ===================================== */}

        <div className="profile-section">

          <h2>
            ⚙️ Account Settings
          </h2>


          <button
            type="button"
            className="profile-settings-button"
            onClick={() =>
              navigate("/settings")
            }
          >

            <span>
              ⚙️
            </span>


            <div>

              <strong>
                Settings
              </strong>


              <small>
                Customize your VibeMatch experience
              </small>

            </div>

          </button>

        </div>


        {/* =====================================
            LOGOUT
        ===================================== */}

        <div className="profile-section">

          <button
            type="button"
            className="profile-settings-button logout-profile-button"
            onClick={handleLogout}
          >

            <span>
              🚪
            </span>


            <div>

              <strong>
                Logout
              </strong>


              <small>
                Sign out of your VibeMatch account
              </small>

            </div>

          </button>

        </div>


        {/* =====================================
            BACK HOME
        ===================================== */}

        <button
          type="button"
          className="profile-back-button"
          onClick={() =>
            navigate("/")
          }
        >
          ← Back to Home
        </button>


      </section>

    </main>

  );

}


export default Profile;