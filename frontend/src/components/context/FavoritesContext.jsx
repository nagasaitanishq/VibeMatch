import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";
import api from "../../services/api";

const FavoritesContext = createContext(null);


/* =========================================
   FAVORITES PROVIDER
========================================= */

export function FavoritesProvider({ children }) {

  const { user } = useAuth();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);


  /* =========================================
     GET TOKEN
  ========================================= */

  const getToken = () => {
    return localStorage.getItem("access_token");
  };


  /* =========================================
     LOAD FAVORITES FROM BACKEND
  ========================================= */

  useEffect(() => {

    const loadFavorites = async () => {

      if (!user) {
        setFavorites([]);
        return;
      }

      const token = getToken();

      if (!token) {
        setFavorites([]);
        return;
      }

      setLoading(true);

      try {

        const response = await api.get(
          "/favorites",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const songs =
          response.data?.songs || [];

        setFavorites(
          Array.isArray(songs)
            ? songs
            : []
        );

      } catch (error) {

        console.error(
          "Unable to load favorites:",
          error
        );

        setFavorites([]);

      } finally {

        setLoading(false);

      }

    };

    loadFavorites();

  }, [user]);


  /* =========================================
     ADD / REMOVE FAVORITE
  ========================================= */

  const toggleFavorite = async (song) => {

    if (!user) {

      console.warn(
        "Please login to save favorites."
      );

      return;

    }

    if (!song) {
      return;
    }

    const token = getToken();

    if (!token) {
      return;
    }


    const exists =
      favorites.some(
        (item) =>
          item.spotify_url ===
          song.spotify_url
      );


    /* =====================================
       REMOVE
    ===================================== */

    if (exists) {

      try {

        await api.delete(
          `/favorites/${encodeURIComponent(
            song.spotify_url
          )}`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        setFavorites(
          (currentFavorites) =>
            currentFavorites.filter(
              (item) =>
                item.spotify_url !==
                song.spotify_url
            )
        );

      } catch (error) {

        console.error(
          "Unable to remove favorite:",
          error
        );

      }

      return;

    }


    /* =====================================
       ADD
    ===================================== */

    try {

      await api.post(
        "/favorites",
        {
          title:
            song.title || "",

          artist:
            song.artist || "",

          album:
            song.album || "",

          album_image:
            song.album_image || null,

          spotify_url:
            song.spotify_url || "",

          preview_url:
            song.preview_url || null,
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );


      setFavorites(
        (currentFavorites) => [
          ...currentFavorites,
          song,
        ]
      );

    } catch (error) {

      console.error(
        "Unable to add favorite:",
        error
      );

    }

  };


  /* =========================================
     CHECK FAVORITE
  ========================================= */

  const isFavorite = (song) => {

    if (!song) {
      return false;
    }

    return favorites.some(
      (item) =>
        item.spotify_url ===
        song.spotify_url
    );

  };


  /* =========================================
     CLEAR ALL FAVORITES
  ========================================= */

  const clearFavorites = async () => {

    if (!user) {
      return;
    }

    const token = getToken();

    if (!token) {
      return;
    }

    try {

      await api.delete(
        "/favorites",
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      setFavorites([]);

    } catch (error) {

      console.error(
        "Unable to clear favorites:",
        error
      );

    }

  };


  /* =========================================
     CONTEXT
  ========================================= */

  return (

    <FavoritesContext.Provider
      value={{
        favorites,
        loading,
        toggleFavorite,
        isFavorite,
        clearFavorites,
      }}
    >

      {children}

    </FavoritesContext.Provider>

  );

}


/* =========================================
   USE FAVORITES
========================================= */

export function useFavorites() {

  const context =
    useContext(
      FavoritesContext
    );

  if (!context) {

    throw new Error(
      "useFavorites must be used inside FavoritesProvider"
    );

  }

  return context;

}