import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";


function ProtectedRoute() {

  const {
    user,
    loading,
    isLoggedIn,
  } = useAuth();

  const location =
    useLocation();


  /* =========================================
     WAIT FOR AUTHENTICATION CHECK
  ========================================= */

  if (loading) {

    return (

      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: "18px",
        }}
      >

        🔄 Loading VibeMatch...

      </div>

    );

  }


  /* =========================================
     CHECK LOGIN
  ========================================= */

  if (
    !user ||
    !isLoggedIn
  ) {

    return (

      <Navigate
        to="/login"
        replace
        state={{
          from:
            location.pathname +
            location.search,
        }}
      />

    );

  }


  /* =========================================
     USER IS AUTHENTICATED
  ========================================= */

  return <Outlet />;

}


export default ProtectedRoute;