import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import api from "../services/api";

import { useAuth } from "../components/context/AuthContext";

import "./Login.css";


function Login() {

  const navigate = useNavigate();

  const location = useLocation();

  const {
    login,
  } = useAuth();


  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  /* =========================================
     LOGIN
  ========================================= */

  const handleLogin = async (e) => {

    e.preventDefault();

    setError("");


    /* =========================================
       VALIDATION
    ========================================= */

    if (
      !email.trim() ||
      !password.trim()
    ) {

      setError(
        "Please enter your email and password."
      );

      return;

    }


    try {

      setLoading(true);


      /* =======================================
         BACKEND LOGIN
      ======================================= */

      const response =
        await api.post(
          "/login",
          {
            email:
              email.trim(),

            password:
              password,
          }
        );


      const token =
        response.data?.access_token;


      const userData =
        response.data?.user;


      /* =======================================
         CHECK RESPONSE
      ======================================= */

      if (!token || !userData) {

        setError(
          "Login succeeded, but user information was not received."
        );

        return;

      }


      /* =======================================
         UPDATE AUTH CONTEXT
      ======================================= */

      login(
        token,
        userData
      );


      /* =======================================
         GO TO HOME
      ======================================= */

      navigate(
        "/",
        {
          replace: true,
        }
      );


    } catch (error) {

      console.error(
        "Login error:",
        error
      );


      if (
        error.response?.data?.detail
      ) {

        setError(
          error.response.data.detail
        );

      } else {

        setError(
          "Unable to login. Please try again."
        );

      }

    } finally {

      setLoading(false);

    }

  };


  /* =========================================
     PAGE
  ========================================= */

  return (

    <main className="login-page">

      <div className="login-card">


        <div className="login-icon">
          🎵
        </div>


        <h1>
          Welcome Back
        </h1>


        <p className="login-subtitle">
          Login to continue discovering your vibe.
        </p>


        {error && (

          <div className="login-error">

            ⚠️ {error}

          </div>

        )}


        <form
          onSubmit={handleLogin}
        >


          {/* EMAIL */}

          <div className="login-field">

            <label>
              Email
            </label>


            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) =>
                setEmail(
                  e.target.value
                )
              }
              autoComplete="email"
              disabled={loading}
            />

          </div>


          {/* PASSWORD */}

          <div className="login-field">

            <label>
              Password
            </label>


            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              autoComplete="current-password"
              disabled={loading}
            />

          </div>


          {/* LOGIN BUTTON */}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >

            {loading
              ? "🔄 Logging in..."
              : "🎵 Login"}

          </button>


        </form>


        <div className="login-divider">

          <span>
            or
          </span>

        </div>


        <p className="register-link">

          Don't have an account?

          {" "}

          <Link to="/register">
            Create Account
          </Link>

        </p>


      </div>

    </main>

  );

}


export default Login;