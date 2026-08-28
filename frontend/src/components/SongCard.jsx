import { useEffect, useRef, useState } from "react";

import "./SongCard.css";

import {
  FaHeart,
  FaRegHeart,
  FaPlay,
  FaPause,
  FaSpotify,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import { useFavorites } from "./context/FavoritesContext";
import { useAuth } from "./context/AuthContext";

import api from "../services/api";


/* =========================================
   SONG CARD
========================================= */

function SongCard({ song }) {

  const navigate = useNavigate();


  const {
    toggleFavorite,
    isFavorite,
  } = useFavorites();


  const {
    user,
    isLoggedIn,
  } = useAuth();


  /* =========================================
     FAVORITE
  ========================================= */

  const favorite =
    isFavorite(song);


  /* =========================================
     FAVORITE CLICK
  ========================================= */

  const handleFavoriteClick = () => {

    if (!user || !isLoggedIn) {

      alert(
        "🔐 Please login first to add songs to your favorites."
      );

      navigate("/login");

      return;

    }


    toggleFavorite(song);

  };


  /* =========================================
     AUDIO
  ========================================= */

  const audioRef =
    useRef(null);


  const waveformRef =
    useRef(null);


  const [isPlaying, setIsPlaying] =
    useState(false);


  const [currentTime, setCurrentTime] =
    useState(0);


  const [duration, setDuration] =
    useState(30);


  /* =========================================
     SAVE RECENTLY PLAYED
  ========================================= */

  const saveToRecentlyPlayed =
    async () => {

      if (
        !user ||
        !isLoggedIn ||
        !song
      ) {

        return;

      }


      const token =
        localStorage.getItem(
          "access_token"
        );


      if (!token) {

        return;

      }


      try {

        await api.post(

          "/recently-played",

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


        window.dispatchEvent(
          new Event(
            "recentlyPlayedUpdated"
          )
        );


      } catch (error) {

        console.error(
          "Unable to save recently played song:",
          error
        );

      }

    };


  /* =========================================
     PLAY / PAUSE
  ========================================= */

  const togglePlay = () => {

    const audio =
      audioRef.current;


    if (!audio) {

      return;

    }


    if (audio.paused) {

      audio
        .play()
        .catch((error) => {

          console.error(
            "Unable to play preview:",
            error
          );

        });

    } else {

      audio.pause();

    }

  };


  /* =========================================
     AUDIO PLAY
  ========================================= */

  const handlePlay = () => {

    setIsPlaying(true);

    saveToRecentlyPlayed();

  };


  /* =========================================
     AUDIO PAUSE
  ========================================= */

  const handlePause = () => {

    setIsPlaying(false);

  };


  /* =========================================
     AUDIO TIME UPDATE
  ========================================= */

  const handleTimeUpdate = () => {

    const audio =
      audioRef.current;


    if (!audio) {

      return;

    }


    if (
      audio.currentTime >= 30
    ) {

      audio.pause();

      audio.currentTime = 30;

      setCurrentTime(30);

      setIsPlaying(false);

      return;

    }


    setCurrentTime(
      audio.currentTime
    );

  };


  /* =========================================
     AUDIO METADATA
  ========================================= */

  const handleLoadedMetadata = () => {

    const audio =
      audioRef.current;


    if (!audio) {

      return;

    }


    const audioDuration =
      Number(audio.duration);


    if (
      Number.isFinite(audioDuration) &&
      audioDuration > 0
    ) {

      setDuration(
        Math.min(
          audioDuration,
          30
        )
      );

    } else {

      setDuration(30);

    }

  };


  /* =========================================
     SONG ENDED
  ========================================= */

  const handleEnded = () => {

    setIsPlaying(false);

    setCurrentTime(0);

  };


  /* =========================================
     CLICK SMALL AUDIO LINE
  ========================================= */

  const handleWaveformClick = (
    event
  ) => {

    const audio =
      audioRef.current;

    const waveform =
      waveformRef.current;


    if (
      !audio ||
      !waveform
    ) {

      return;

    }


    const rect =
      waveform.getBoundingClientRect();


    const clickPosition =
      event.clientX -
      rect.left;


    const percentage =
      Math.min(
        Math.max(
          clickPosition /
            rect.width,
          0
        ),
        1
      );


    const newTime =
      percentage * duration;


    audio.currentTime =
      Math.min(
        newTime,
        30
      );


    setCurrentTime(
      Math.min(
        newTime,
        30
      )
    );

  };


  /* =========================================
     CLEANUP AUDIO
  ========================================= */

  useEffect(() => {

    return () => {

      if (audioRef.current) {

        audioRef.current.pause();

        audioRef.current.currentTime = 0;

      }

    };

  }, []);


  /* =========================================
     SPOTIFY CLICK
  ========================================= */

  const handleSpotifyClick = () => {

    saveToRecentlyPlayed();

  };


  /* =========================================
     FORMAT TIME
  ========================================= */

  const formatTime = (
    seconds
  ) => {

    const safeSeconds =
      Math.floor(
        Number(seconds) || 0
      );


    const minutes =
      Math.floor(
        safeSeconds / 60
      );


    const remainingSeconds =
      safeSeconds % 60;


    return `${minutes}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;

  };


  /* =========================================
     PROGRESS PERCENTAGE
  ========================================= */

  const progressPercentage =
    duration > 0
      ? Math.min(
          (currentTime / duration) *
            100,
          100
        )
      : 0;


  /* =========================================
     SAFETY CHECK
  ========================================= */

  if (!song) {

    return null;

  }


  /* =========================================
     COMPONENT
  ========================================= */

  return (

    <div className="song-card">


      {/* =====================================
          ALBUM IMAGE
      ===================================== */}

      <div className="image-container">

        {song.album_image ? (

          <img
            src={song.album_image}
            alt={
              song.title ||
              "Album artwork"
            }
            className="album-image"
          />

        ) : (

          <div className="album-placeholder">
            🎵
          </div>

        )}


        {/* =================================
            FAVORITE
        ================================= */}

        <button
          type="button"
          className={`favorite-btn ${
            favorite
              ? "favorited"
              : ""
          }`}
          onClick={
            handleFavoriteClick
          }
          aria-label={
            favorite
              ? "Remove from favorites"
              : "Add to favorites"
          }
        >

          {favorite ? (
            <FaHeart />
          ) : (
            <FaRegHeart />
          )}

        </button>

      </div>


      {/* =====================================
          SONG INFORMATION
      ===================================== */}

      <div className="song-info">

        <h3>
          {song.title}
        </h3>


        <p>
          🎤 {song.artist}
        </p>


        <p>
          💿 {song.album}
        </p>


        {/* =================================
            30 SECOND PREVIEW
        ================================= */}

        {song.preview_url ? (

          <div className="preview-player">


            {/* HIDDEN AUDIO */}

            <audio
              ref={audioRef}
              src={song.preview_url}
              preload="metadata"
              onPlay={handlePlay}
              onPause={handlePause}
              onTimeUpdate={
                handleTimeUpdate
              }
              onLoadedMetadata={
                handleLoadedMetadata
              }
              onEnded={handleEnded}
            />


            {/* =================================
                PLAYER
            ================================= */}

            <div className="preview-controls">


              {/* =================================
                  PLAY / PAUSE
              ================================= */}

              <button
                type="button"
                className="preview-play-btn"
                onClick={togglePlay}
                aria-label={
                  isPlaying
                    ? "Pause preview"
                    : "Play preview"
                }
              >

                {isPlaying ? (
                  <FaPause />
                ) : (
                  <FaPlay />
                )}

              </button>


              {/* =================================
                  SMALL INSTAGRAM STYLE AUDIO LINE
              ================================= */}

              <div
                ref={waveformRef}
                className="mini-audio-line"
                onClick={
                  handleWaveformClick
                }
                role="slider"
                tabIndex="0"
                aria-label="Audio progress"
                aria-valuemin="0"
                aria-valuemax="30"
                aria-valuenow={
                  Math.floor(currentTime)
                }
              >

                <div className="mini-line-base">

                  <div
                    className="mini-line-progress"
                    style={{
                      width:
                        `${progressPercentage}%`,
                    }}
                  />

                </div>

              </div>


              {/* =================================
                  TIME
              ================================= */}

              <span className="preview-time">

                {formatTime(
                  currentTime
                )}

                {" / "}

                0:30

              </span>


            </div>


            {/* =================================
                LABEL
            ================================= */}

            <div className="preview-label">

              <span>
                🎵 30 sec preview
              </span>


              <span>

                {isPlaying
                  ? "Playing"
                  : "Preview"}

              </span>

            </div>


          </div>

        ) : (

          <div className="preview-unavailable">

            🚫 30-second preview
            unavailable

          </div>

        )}


        {/* =================================
            SPOTIFY
        ================================= */}

        {song.spotify_url && (

          <a
            href={song.spotify_url}
            target="_blank"
            rel="noreferrer"
            className="spotify-btn"
            onClick={
              handleSpotifyClick
            }
          >

            <FaSpotify />

            <span>
              Listen on Spotify
            </span>

          </a>

        )}

      </div>

    </div>

  );

}


export default SongCard;