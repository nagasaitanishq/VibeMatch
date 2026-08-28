import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { useFavorites } from "./context/FavoritesContext";
import { useAuth } from "./context/AuthContext";

import "./Navbar.css";


function Navbar() {

  const { favorites } = useFavorites();

  const {
    user,
    isLoggedIn,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] =
    useState(false);

  const profileRef = useRef(null);


  /* =========================================
     CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  ========================================= */

  useEffect(() => {

    const handleClickOutside = (event) => {

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {

        setProfileOpen(false);

      }

    };


    document.addEventListener(
      "mousedown",
      handleClickOutside
    );


    return () => {

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

    };

  }, []);


  /* =========================================
     CLOSE DROPDOWN ON ESCAPE
  ========================================= */

  useEffect(() => {

    const handleEscape = (event) => {

      if (event.key === "Escape") {

        setProfileOpen(false);

      }

    };


    document.addEventListener(
      "keydown",
      handleEscape
    );


    return () => {

      document.removeEventListener(
        "keydown",
        handleEscape
      );

    };

  }, []);


  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = () => {

    setProfileOpen(false);

    logout();

    navigate("/login");

  };


  /* =========================================
     NAVIGATION HELPER
  ========================================= */

  const openProfilePage = (path) => {

    setProfileOpen(false);

    navigate(path);

  };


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
    "";


  return (

    <nav className="navbar">


      {/* =====================================
          LOGO
      ===================================== */}

      <div
        className="logo"
        onClick={() => navigate("/")}
        style={{ cursor: "pointer" }}
      >

        🎵 <span>VibeMatch</span>

      </div>


      {/* =====================================
          NAVIGATION
      ===================================== */}

      <ul className="nav-links">


        {/* HOME */}

        <li>

          <NavLink to="/">
            Home
          </NavLink>

        </li>


        {/* DISCOVER */}

        <li>

          <NavLink to="/discover">
            Discover
          </NavLink>

        </li>


        {/* ABOUT */}

        <li>

          <NavLink to="/about">
            About
          </NavLink>

        </li>


        {/* =================================
            AUTH
        ================================= */}

        {!isLoggedIn ? (

          <li>

            <NavLink
              to="/login"
              className="login-nav-link"
            >

              🔐 Login

            </NavLink>

          </li>

        ) : (

          <li
            className="profile-wrapper"
            ref={profileRef}
          >


            {/* =================================
                PROFILE BUTTON
            ================================= */}

            <button
              type="button"
              className={`profile-button ${
                profileOpen
                  ? "profile-button-active"
                  : ""
              }`}
              onClick={() =>
                setProfileOpen(
                  (previous) =>
                    !previous
                )
              }
              aria-expanded={profileOpen}
            >

              <span className="profile-avatar">
                👤
              </span>


              <span className="profile-name">

                {userName}

              </span>


              <span className="profile-arrow">

                {profileOpen
                  ? "▲"
                  : "▼"}

              </span>

            </button>


            {/* =================================
                PROFILE DROPDOWN
            ================================= */}

            {profileOpen && (

              <div className="profile-dropdown">


                {/* =================================
                    USER HEADER
                ================================= */}

                <div className="profile-header">

                  <div className="profile-large-avatar">
                    👤
                  </div>


                  <div className="profile-user-info">

                    <strong>
                      {userName}
                    </strong>


                    {userEmail && (

                      <span>
                        {userEmail}
                      </span>

                    )}

                  </div>

                </div>


                <div className="profile-divider" />


                {/* =================================
                    MY PROFILE
                ================================= */}

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() =>
                    openProfilePage(
                      "/profile"
                    )
                  }
                >

                  <span>
                    👤
                  </span>


                  <div>

                    <strong>
                      My Profile
                    </strong>

                    <small>
                      View your account
                    </small>

                  </div>

                </button>


                {/* =================================
                    MY MUSIC
                ================================= */}

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() =>
                    openProfilePage(
                      "/my-music"
                    )
                  }
                >

                  <span>
                    🎵
                  </span>


                  <div>

                    <strong>
                      My Music
                    </strong>

                    <small>
                      Recently played & recommendations
                    </small>

                  </div>

                </button>


                {/* =================================
                    FAVORITES
                ================================= */}

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() =>
                    openProfilePage(
                      "/favorites"
                    )
                  }
                >

                  <span>
                    ❤️
                  </span>


                  <div>

                    <strong>
                      Favorites
                    </strong>


                    <small>

                      {favorites.length}{" "}

                      {favorites.length === 1
                        ? "song"
                        : "songs"}{" "}

                      saved

                    </small>

                  </div>

                </button>


                {/* =================================
                    SETTINGS
                ================================= */}

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() =>
                    openProfilePage(
                      "/settings"
                    )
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
                      Customize VibeMatch
                    </small>

                  </div>

                </button>


                <div className="profile-divider" />


                {/* =================================
                    LOGOUT
                ================================= */}

                <button
                  type="button"
                  className="profile-menu-item logout-menu-item"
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
                      Sign out of VibeMatch
                    </small>

                  </div>

                </button>


              </div>

            )}

          </li>

        )}

      </ul>

    </nav>

  );

}


export default Navbar;