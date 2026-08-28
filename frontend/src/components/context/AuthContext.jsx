import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../../services/api";


const AuthContext =
  createContext(null);


/* =========================================
   AUTH PROVIDER
========================================= */

export function AuthProvider({
  children,
}) {

  /* =========================================
     LOAD SAVED USER IMMEDIATELY
  ========================================= */

  const [user, setUser] =
    useState(() => {

      try {

        const savedUser =
          localStorage.getItem("user");

        if (!savedUser) {
          return null;
        }

        return JSON.parse(savedUser);

      } catch (error) {

        console.error(
          "Unable to read saved user:",
          error
        );

        localStorage.removeItem("user");

        return null;

      }

    });


  const [loading, setLoading] =
    useState(true);


  /* =========================================
     CHECK EXISTING LOGIN
  ========================================= */

  useEffect(() => {

    let isMounted = true;


    const checkUser = async () => {

      const token =
        localStorage.getItem(
          "access_token"
        );


      /* =====================================
         NO TOKEN
      ===================================== */

      if (!token) {

        if (isMounted) {

          setUser(null);
          setLoading(false);

        }

        return;

      }


      /* =====================================
         SHOW SAVED USER IMMEDIATELY
      ===================================== */

      const savedUser =
        localStorage.getItem(
          "user"
        );


      if (savedUser) {

        try {

          const parsedUser =
            JSON.parse(savedUser);


          if (isMounted) {

            setUser(parsedUser);

          }

        } catch {

          localStorage.removeItem(
            "user"
          );

        }

      }


      /*
       * Don't keep the entire application
       * waiting for /me.
       */

      if (isMounted) {

        setLoading(false);

      }


      /* =====================================
         VERIFY TOKEN IN BACKGROUND
      ===================================== */

      try {

        const response =
          await api.get(
            "/me",
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },

              /*
               * Prevent the application from
               * getting stuck forever.
               */

              timeout: 8000,

            }
          );


        const userData =
          response.data?.user ||
          response.data;


        if (
          userData &&
          isMounted
        ) {

          setUser(userData);


          localStorage.setItem(
            "user",
            JSON.stringify(
              userData
            )
          );

        }

      } catch (error) {

        console.error(
          "Background authentication check:",
          error
        );


        /*
         * ONLY remove login when the backend
         * explicitly says the token is invalid.
         */

        if (
          error.response?.status === 401
        ) {

          localStorage.removeItem(
            "access_token"
          );

          localStorage.removeItem(
            "user"
          );


          if (isMounted) {

            setUser(null);

          }

        }

        /*
         * For network errors / temporary
         * backend problems, KEEP the saved
         * login instead of logging the user out.
         */

      }

    };


    checkUser();


    return () => {

      isMounted = false;

    };

  }, []);


  /* =========================================
     LOGIN
  ========================================= */

  const login = (
    token,
    userData
  ) => {

    if (!token) {

      console.error(
        "Login failed: access token missing."
      );

      return;

    }


    localStorage.setItem(
      "access_token",
      token
    );


    if (userData) {

      localStorage.setItem(
        "user",
        JSON.stringify(
          userData
        )
      );

    }


    setUser(
      userData || null
    );

  };


  /* =========================================
     LOGOUT
  ========================================= */

  const logout = () => {

    localStorage.removeItem(
      "access_token"
    );

    localStorage.removeItem(
      "user"
    );


    setUser(null);

  };


  /* =========================================
     LOGIN STATUS
  ========================================= */

  const isLoggedIn =
    !!user &&
    !!localStorage.getItem(
      "access_token"
    );


  /* =========================================
     CONTEXT
  ========================================= */

  return (

    <AuthContext.Provider
      value={{
        user,
        loading,
        isLoggedIn,
        login,
        logout,
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}


/* =========================================
   USE AUTH
========================================= */

export function useAuth() {

  const context =
    useContext(
      AuthContext
    );


  if (!context) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );

  }


  return context;

}