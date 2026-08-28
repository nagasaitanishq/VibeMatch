# 🎵 VibeMatch

> **AI-powered music recommendation system that matches songs to your mood, images, descriptions, and language preferences.**

VibeMatch is an intelligent music recommendation web application that helps users discover songs based on their current vibe.

Users can provide an image, describe what they are feeling, select a mood, or choose a preferred language. VibeMatch analyzes the input using AI and finds relevant songs through Spotify.

---

## ✨ Features

### 🤖 AI-Powered Recommendations
- Analyze uploaded images using AI.
- Understand user descriptions and moods.
- Generate music recommendations based on the detected vibe.

### 🖼️ Image-Based Music Discovery
Upload an image and let the AI understand its mood and context.

The system can identify characteristics such as:

- Mood
- Genre
- Energy
- Language
- Search intent

### 😊 Mood-Based Recommendations

Users can discover music based on moods such as:

- Joyful
- Sad
- Calm
- Energetic

### 🌍 Language Preferences

Users can select their preferred language, including:

- Telugu
- Hindi
- Tamil
- Kannada
- Malayalam
- Bengali
- Marathi
- Punjabi
- English

When a language is selected, VibeMatch prioritizes songs matching that language.

### 🎧 Spotify Integration

VibeMatch searches Spotify for relevant tracks and provides:

- Song title
- Artist
- Album
- Album artwork
- Spotify link

### ▶️ 30-Second Song Previews

When available, VibeMatch provides a 30-second preview of recommended songs.

An iTunes preview is used as a fallback when a Spotify preview is unavailable.

### ❤️ Favorites

Logged-in users can save their favorite songs and access them later.

### 🕘 Recently Played

VibeMatch keeps track of recently played music to make the experience more personalized.

### 👤 User Authentication

The application includes:

- User registration
- Login
- Profile
- Logout
- Protected pages

### 📱 Responsive Design

VibeMatch is designed to work on:

- 💻 Desktop
- 📱 Mobile
- 🌐 Modern web browsers

---

# 🧠 How VibeMatch Works

```text
              User Input
                  │
        ┌─────────┼─────────┐
        │         │         │
      Image   Description  Mood
        │         │         │
        └─────────┼─────────┘
                  ↓
             AI Analysis
                  ↓
        Mood / Genre / Energy
                  ↓
          Language Preference
                  ↓
          Spotify Song Search
                  ↓
        ┌───────────────────┐
        │ Recommended Songs │
        └───────────────────┘
                  │
          Preview + Spotify