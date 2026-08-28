import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Routes,
  Route,
  useSearchParams,
  useLocation,
} from "react-router-dom";


import {
  useVibeMatch,
} from "./components/context/VibeMatchContext";


import {
  useAuth,
} from "./components/context/AuthContext";


import ProtectedRoute
  from "./components/ProtectedRoute";


import Profile
  from "./pages/Profile";

import MyMusic
  from "./pages/MyMusic";

import Settings
  from "./pages/Settings";

import Favorites
  from "./pages/Favorites";

import Login
  from "./pages/Login";

import Register
  from "./pages/Register";


import HowItWorks
  from "./components/HowItWorks";

import Footer
  from "./components/Footer";

import Background
  from "./components/Background";

import api
  from "./services/api";

import Loader
  from "./components/Loader";

import Navbar
  from "./components/Navbar";

import Hero
  from "./components/Hero";

import UploadCard
  from "./components/UploadCard";

import AnalysisCard
  from "./components/AnalysisCard";

import SongList
  from "./components/SongList";


import Discover
  from "./pages/Discover";

import About
  from "./pages/About";


import "./App.css";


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
   SAVE USER-SPECIFIC RECOMMENDATIONS
========================================= */

function saveRecommendations(
  user,
  songs
) {

  if (!user) {

    console.warn(
      "Cannot save recommendations: user not logged in."
    );

    return;

  }


  const userKey =
    getUserKey(user);


  if (!userKey) {

    console.warn(
      "Cannot save recommendations: user ID unavailable."
    );

    return;

  }


  const storageKey =
    `recentRecommendations_${userKey}`;


  try {

    localStorage.setItem(
      storageKey,
      JSON.stringify(
        Array.isArray(songs)
          ? songs
          : []
      )
    );


    /* =====================================
       TELL MY MUSIC TO REFRESH
    ===================================== */

    window.dispatchEvent(
      new Event(
        "recommendationsUpdated"
      )
    );


  } catch (error) {

    console.error(
      "Unable to save recommendations:",
      error
    );

  }

}


/* =========================================
   HOME PAGE
========================================= */

function HomePage() {

  const [
    searchParams,
  ] = useSearchParams();


  const location =
    useLocation();


  /* =========================================
     AUTH
  ========================================= */

  const {
    user,
  } = useAuth();


  /* =========================================
     VIBE MATCH
  ========================================= */

  const {
    result,
    setResult,
    prompt,
    setPrompt,
    language,
    setLanguage,
  } = useVibeMatch();


  /* =========================================
     IMAGE
  ========================================= */

  const [
    image,
    setImage,
  ] = useState(null);


  /* =========================================
     LOADING
  ========================================= */

  const [
    loading,
    setLoading,
  ] = useState(false);


  /* =========================================
     DISCOVER SELECTION
  ========================================= */

  const [
    discoverSelection,
    setDiscoverSelection,
  ] = useState("");


  /* =========================================
     PREVENT DUPLICATE DISCOVER REQUESTS
  ========================================= */

  const lastDiscoverRequest =
    useRef("");


  /* =========================================
     DISCOVER → HOME
  ========================================= */

  useEffect(() => {

    if (
      location.pathname !== "/"
    ) {

      return;

    }


    const selectedLanguage =
      searchParams.get(
        "language"
      ) || "";


    const selectedPrompt =
      searchParams.get(
        "prompt"
      ) || "";


    if (
      !selectedLanguage &&
      !selectedPrompt
    ) {

      setDiscoverSelection("");

      return;

    }


    const requestKey =
      `${selectedLanguage}|${selectedPrompt}`;


    if (
      lastDiscoverRequest.current ===
      requestKey
    ) {

      return;

    }


    lastDiscoverRequest.current =
      requestKey;


    /* =====================================
       UPDATE HOME FIELDS
    ===================================== */

    if (selectedLanguage) {

      setLanguage(
        selectedLanguage
      );

    }


    if (selectedPrompt) {

      setPrompt(
        selectedPrompt
      );

    }


    /* =====================================
       DISCOVERY DISPLAY
    ===================================== */

    if (
      selectedLanguage &&
      selectedPrompt
    ) {

      setDiscoverSelection(
        `🎭 ${selectedPrompt} • 🌍 ${selectedLanguage}`
      );

    } else if (
      selectedLanguage
    ) {

      setDiscoverSelection(
        `🌍 ${selectedLanguage} Music`
      );

    } else {

      setDiscoverSelection(
        `🎭 ${selectedPrompt}`
      );

    }


    /* =====================================
       REQUEST RECOMMENDATION
    ===================================== */

    const runRecommendation =
      async () => {

        const formData =
          new FormData();


        formData.append(
          "prompt",
          selectedPrompt ||
            `Recommend ${selectedLanguage} songs`
        );


        formData.append(
          "language",
          selectedLanguage ||
            "Any"
        );


        try {

          setLoading(true);

          setResult(null);


          const response =
            await api.post(
              "/upload-image",
              formData
            );


          setResult(
            response.data
          );


          /* =================================
             SAVE USER-SPECIFIC RECOMMENDATIONS
          ================================= */

          saveRecommendations(
            user,
            response.data?.songs || []
          );


        } catch (error) {

          console.error(
            "Discover recommendation error:",
            error
          );


          alert(
            "Unable to get recommendations."
          );


          lastDiscoverRequest.current =
            "";

        } finally {

          setLoading(false);

        }

      };


    /*
     * Only run when the authenticated
     * user is available.
     */

    if (user) {

      runRecommendation();

    }


  }, [
    location.pathname,
    searchParams,
    user,
    setLanguage,
    setPrompt,
    setResult,
  ]);


  /* =========================================
     NORMAL RECOMMENDATION
  ========================================= */

  const uploadImage =
    async () => {


      if (
        !image &&
        !prompt.trim()
      ) {

        alert(
          "Please upload an image or enter a description."
        );

        return;

      }


      const formData =
        new FormData();


      /* =====================================
         IMAGE
      ===================================== */

      if (image) {

        formData.append(
          "file",
          image
        );

      }


      /* =====================================
         PROMPT
      ===================================== */

      formData.append(
        "prompt",
        prompt
      );


      /* =====================================
         LANGUAGE
      ===================================== */

      formData.append(
        "language",
        language
      );


      try {

        setLoading(true);

        setResult(null);

        setDiscoverSelection("");


        const response =
          await api.post(
            "/upload-image",
            formData
          );


        setResult(
          response.data
        );


        /* =================================
           SAVE USER-SPECIFIC RECOMMENDATIONS
        ================================= */

        saveRecommendations(
          user,
          response.data?.songs || []
        );


      } catch (error) {

        console.error(
          "Recommendation error:",
          error
        );


        if (
          error.response
        ) {

          alert(
            "Backend Error"
          );

        } else {

          alert(
            "Server not responding."
          );

        }

      } finally {

        setLoading(false);

      }

    };


  /* =========================================
     HOME UI
  ========================================= */

  return (

    <>

      <Hero />


      <div className="container">


        {/* =================================
            DISCOVER SELECTION
        ================================= */}

        {discoverSelection && (

          <div className="discover-selection">

            <h2>
              ✨ Your Discovery
            </h2>


            <p>
              {discoverSelection}
            </p>


            <small>
              AI is finding songs based on
              your selection.
            </small>

          </div>

        )}


        {/* =================================
            MAIN HEADING
        ================================= */}

        <h1>
          🎵 VibeMatch
        </h1>


        <p>
          Upload an image, type a prompt,
          or do both to get AI-powered
          music recommendations.
        </p>


        {/* =================================
            UPLOAD CARD
        ================================= */}

        <UploadCard
          image={image}
          setImage={setImage}
          prompt={prompt}
          setPrompt={setPrompt}
          language={language}
          setLanguage={setLanguage}
          uploadImage={uploadImage}
          loading={loading}
        />


        {/* =================================
            LOADER
        ================================= */}

        {loading && (
          <Loader />
        )}


        {/* =================================
            RESULTS
        ================================= */}

        {result &&
          !loading && (

            <>

              <AnalysisCard
                aiResult={
                  result.ai_result
                }
              />


              <SongList
                songs={
                  result.songs
                }
              />

            </>

          )}


        {/* =================================
            HOW IT WORKS
        ================================= */}

        <HowItWorks />


      </div>

    </>

  );

}


/* =========================================
   APP
========================================= */

function App() {

  return (

    <>

      <Background />

      <Navbar />


      <Routes>


        {/* =================================
            LOGIN
        ================================= */}

        <Route
          path="/login"
          element={
            <Login />
          }
        />


        {/* =================================
            REGISTER
        ================================= */}

        <Route
          path="/register"
          element={
            <Register />
          }
        />


        {/* =================================
            EVERYTHING ELSE REQUIRES LOGIN
        ================================= */}

        <Route
          element={
            <ProtectedRoute />
          }
        >


          {/* =================================
              HOME
          ================================= */}

          <Route
            path="/"
            element={
              <HomePage />
            }
          />


          {/* =================================
              DISCOVER
          ================================= */}

          <Route
            path="/discover"
            element={
              <Discover />
            }
          />


          {/* =================================
              ABOUT
          ================================= */}

          <Route
            path="/about"
            element={
              <About />
            }
          />


          {/* =================================
              PROFILE
          ================================= */}

          <Route
            path="/profile"
            element={
              <Profile />
            }
          />


          {/* =================================
              MY MUSIC
          ================================= */}

          <Route
            path="/my-music"
            element={
              <MyMusic />
            }
          />


          {/* =================================
              SETTINGS
          ================================= */}

          <Route
            path="/settings"
            element={
              <Settings />
            }
          />


          {/* =================================
              FAVORITES
          ================================= */}

          <Route
            path="/favorites"
            element={
              <Favorites />
            }
          />


        </Route>


      </Routes>


      <Footer />

    </>

  );

}


export default App;