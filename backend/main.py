from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    HTTPException,
    Depends,
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
)

from typing import Optional
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel, EmailStr

from services.image_analyzer import analyze_image
from services.spotify_service import search_songs

from pwdlib import PasswordHash
from jose import jwt, JWTError

import os
import shutil
import sqlite3
import json


# =========================================================
# APP
# =========================================================

app = FastAPI(
    title="VibeMatch API",
    version="2.0.0"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://192.168.0.100:5173",
        "http://192.168.0.100:5174",
        "https://vibe-match-henna.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# UPLOADS
# =========================================================

UPLOAD_FOLDER = "uploads"

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)


# =========================================================
# AUTH SETTINGS
# =========================================================

DATABASE = "vibematch.db"

SECRET_KEY = os.getenv(
    "VIBEMATCH_SECRET_KEY",
    "development-secret-change-before-deployment"
)

ALGORITHM = "HS256"

password_hash = PasswordHash.recommended()

security = HTTPBearer()


# =========================================================
# DATABASE CONNECTION
# =========================================================

def get_db():

    connection = sqlite3.connect(DATABASE)

    connection.row_factory = sqlite3.Row

    return connection


# =========================================================
# CREATE DATABASE TABLES
# =========================================================

def create_tables():

    connection = get_db()

    cursor = connection.cursor()

    # -----------------------------------------------------
    # USERS
    # -----------------------------------------------------

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    # -----------------------------------------------------
    # FAVORITES
    # -----------------------------------------------------

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            title TEXT,
            artist TEXT,
            album TEXT,
            album_image TEXT,
            spotify_url TEXT UNIQUE,
            preview_url TEXT,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id)
        )
        """
    )

    # -----------------------------------------------------
    # RECENTLY PLAYED
    # -----------------------------------------------------

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS recently_played (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            title TEXT,
            artist TEXT,
            album TEXT,
            album_image TEXT,
            spotify_url TEXT,
            preview_url TEXT,

            played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id)
        )
        """
    )

    # -----------------------------------------------------
    # RECOMMENDATIONS
    # -----------------------------------------------------

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS recommendations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,

            title TEXT,
            artist TEXT,
            album TEXT,
            album_image TEXT,
            spotify_url TEXT,
            preview_url TEXT,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id)
        )
        """
    )

    connection.commit()

    connection.close()


create_tables()


# =========================================================
# REQUEST MODELS
# =========================================================

class RegisterRequest(BaseModel):

    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):

    email: EmailStr
    password: str


class SongRequest(BaseModel):

    title: Optional[str] = None
    artist: Optional[str] = None
    album: Optional[str] = None
    album_image: Optional[str] = None
    spotify_url: Optional[str] = None
    preview_url: Optional[str] = None


class RecommendationsRequest(BaseModel):

    songs: list[SongRequest]


# =========================================================
# PASSWORD
# =========================================================

def hash_password(password: str):

    return password_hash.hash(password)


def verify_password(
    password: str,
    hashed_password: str
):

    return password_hash.verify(
        password,
        hashed_password
    )


# =========================================================
# JWT
# =========================================================

def create_access_token(user_id: int):

    payload = {
        "sub": str(user_id)
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# =========================================================
# GET CURRENT USER
# =========================================================

def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    token = credentials.credentials

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:

            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        return int(user_id)

    except (JWTError, ValueError):

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


# =========================================================
# HOME
# =========================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to VibeMatch 🎵",
        "version": "2.0.0",
        "status": "running"
    }


# =========================================================
# REGISTER
# =========================================================

@app.post("/register")
def register_user(
    data: RegisterRequest
):

    name = data.name.strip()

    email = data.email.lower().strip()

    password = data.password

    if len(name) < 2:

        raise HTTPException(
            status_code=400,
            detail="Name must contain at least 2 characters."
        )

    if len(password) < 6:

        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 6 characters."
        )

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        "SELECT id FROM users WHERE email = ?",
        (email,)
    )

    existing_user = cursor.fetchone()

    if existing_user:

        connection.close()

        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists."
        )

    hashed_password = hash_password(password)

    cursor.execute(
        """
        INSERT INTO users
        (name, email, password)
        VALUES (?, ?, ?)
        """,
        (
            name,
            email,
            hashed_password
        )
    )

    connection.commit()

    user_id = cursor.lastrowid

    connection.close()

    return {

        "success": True,

        "message": "Account created successfully 🎉",

        "user": {

            "id": user_id,

            "name": name,

            "email": email

        }

    }


# =========================================================
# LOGIN
# =========================================================

@app.post("/login")
def login_user(
    data: LoginRequest
):

    email = data.email.lower().strip()

    password = data.password

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT *
        FROM users
        WHERE email = ?
        """,
        (email,)
    )

    user = cursor.fetchone()

    connection.close()

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not verify_password(
        password,
        user["password"]
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token(
        user["id"]
    )

    return {

        "success": True,

        "message": "Login successful 🎉",

        "access_token": token,

        "token_type": "bearer",

        "user": {

            "id": user["id"],

            "name": user["name"],

            "email": user["email"]

        }

    }


# =========================================================
# CURRENT USER
# =========================================================

@app.get("/me")
def get_me(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT id, name, email, created_at
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    connection.close()

    if not user:

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    return {

        "success": True,

        "user": {

            "id": user["id"],

            "name": user["name"],

            "email": user["email"],

            "created_at": user["created_at"]

        }

    }


# =========================================================
# SONG HELPER
# =========================================================

def song_to_dict(song):

    return {
        "title": song.title,
        "artist": song.artist,
        "album": song.album,
        "album_image": song.album_image,
        "spotify_url": song.spotify_url,
        "preview_url": song.preview_url,
    }


# =========================================================
# ADD FAVORITE
# =========================================================

@app.post("/favorites")
def add_favorite(
    song: SongRequest,
    user_id: int = Depends(get_current_user_id)
):

    if not song.spotify_url:

        raise HTTPException(
            status_code=400,
            detail="Spotify URL is required."
        )

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT id
        FROM favorites
        WHERE user_id = ?
        AND spotify_url = ?
        """,
        (
            user_id,
            song.spotify_url
        )
    )

    existing = cursor.fetchone()

    if existing:

        connection.close()

        return {
            "success": True,
            "message": "Song already in favorites."
        }

    cursor.execute(
        """
        INSERT INTO favorites
        (
            user_id,
            title,
            artist,
            album,
            album_image,
            spotify_url,
            preview_url
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            song.title,
            song.artist,
            song.album,
            song.album_image,
            song.spotify_url,
            song.preview_url
        )
    )

    connection.commit()

    connection.close()

    return {
        "success": True,
        "message": "Added to favorites ❤️"
    }


# =========================================================
# GET FAVORITES
# =========================================================

@app.get("/favorites")
def get_favorites(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            title,
            artist,
            album,
            album_image,
            spotify_url,
            preview_url
        FROM favorites
        WHERE user_id = ?
        ORDER BY created_at DESC
        """,
        (user_id,)
    )

    rows = cursor.fetchall()

    connection.close()

    songs = [
        dict(row)
        for row in rows
    ]

    return {
        "success": True,
        "songs": songs
    }


# =========================================================
# REMOVE FAVORITE
# =========================================================

@app.delete("/favorites/{spotify_id:path}")
def remove_favorite(
    spotify_id: str,
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM favorites
        WHERE user_id = ?
        AND spotify_url = ?
        """,
        (
            user_id,
            spotify_id
        )
    )

    deleted = cursor.rowcount

    connection.commit()

    connection.close()

    return {
        "success": True,
        "removed": deleted > 0
    }


# =========================================================
# CLEAR FAVORITES
# =========================================================

@app.delete("/favorites")
def clear_favorites(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM favorites
        WHERE user_id = ?
        """,
        (user_id,)
    )

    connection.commit()

    connection.close()

    return {
        "success": True,
        "message": "Favorites cleared."
    }


# =========================================================
# ADD RECENTLY PLAYED
# =========================================================

@app.post("/recently-played")
def add_recently_played(
    song: SongRequest,
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    # Remove previous copy of same song
    # for this user so the newest play appears first.

    if song.spotify_url:

        cursor.execute(
            """
            DELETE FROM recently_played
            WHERE user_id = ?
            AND spotify_url = ?
            """,
            (
                user_id,
                song.spotify_url
            )
        )

    cursor.execute(
        """
        INSERT INTO recently_played
        (
            user_id,
            title,
            artist,
            album,
            album_image,
            spotify_url,
            preview_url
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            song.title,
            song.artist,
            song.album,
            song.album_image,
            song.spotify_url,
            song.preview_url
        )
    )

    # Keep only latest 20 songs per user.

    cursor.execute(
        """
        DELETE FROM recently_played
        WHERE user_id = ?
        AND id NOT IN (
            SELECT id
            FROM recently_played
            WHERE user_id = ?
            ORDER BY played_at DESC, id DESC
            LIMIT 20
        )
        """,
        (
            user_id,
            user_id
        )
    )

    connection.commit()

    connection.close()

    return {
        "success": True,
        "message": "Recently played updated."
    }


# =========================================================
# GET RECENTLY PLAYED
# =========================================================

@app.get("/recently-played")
def get_recently_played(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            title,
            artist,
            album,
            album_image,
            spotify_url,
            preview_url
        FROM recently_played
        WHERE user_id = ?
        ORDER BY played_at DESC, id DESC
        LIMIT 20
        """,
        (user_id,)
    )

    rows = cursor.fetchall()

    connection.close()

    songs = [
        dict(row)
        for row in rows
    ]

    return {
        "success": True,
        "songs": songs
    }


# =========================================================
# CLEAR RECENTLY PLAYED
# =========================================================

@app.delete("/recently-played")
def clear_recently_played(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM recently_played
        WHERE user_id = ?
        """,
        (user_id,)
    )

    connection.commit()

    connection.close()

    return {
        "success": True,
        "message": "Recently played cleared."
    }


# =========================================================
# SAVE RECOMMENDATIONS
# =========================================================

@app.post("/recommendations")
def save_recommendations(
    data: RecommendationsRequest,
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    # Clear previous recommendations
    # because we only need the latest AI result.

    cursor.execute(
        """
        DELETE FROM recommendations
        WHERE user_id = ?
        """,
        (user_id,)
    )

    for song in data.songs:

        cursor.execute(
            """
            INSERT INTO recommendations
            (
                user_id,
                title,
                artist,
                album,
                album_image,
                spotify_url,
                preview_url
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                song.title,
                song.artist,
                song.album,
                song.album_image,
                song.spotify_url,
                song.preview_url
            )
        )

    connection.commit()

    connection.close()

    return {
        "success": True,
        "message": "Recommendations saved 🤖",
        "count": len(data.songs)
    }


# =========================================================
# GET RECOMMENDATIONS
# =========================================================

@app.get("/recommendations")
def get_recommendations(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            title,
            artist,
            album,
            album_image,
            spotify_url,
            preview_url
        FROM recommendations
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 20
        """,
        (user_id,)
    )

    rows = cursor.fetchall()

    connection.close()

    songs = [
        dict(row)
        for row in rows
    ]

    return {
        "success": True,
        "songs": songs
    }


# =========================================================
# CLEAR RECOMMENDATIONS
# =========================================================

@app.delete("/recommendations")
def clear_recommendations(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_db()

    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM recommendations
        WHERE user_id = ?
        """,
        (user_id,)
    )

    connection.commit()

    connection.close()

    return {
        "success": True,
        "message": "Recommendations cleared."
    }


# =========================================================
# UPLOAD IMAGE + AI + SPOTIFY
# =========================================================

@app.post("/upload-image")
async def upload_image(
    file: Optional[UploadFile] = File(None),
    prompt: str = Form(""),
    language: str = Form("Any"),
    user_id: Optional[int] = Depends(
        lambda: None
    )
):

    print("\n========== REQUEST ==========")

    print(
        "File:",
        file.filename if file else "No Image"
    )

    print(
        "Prompt:",
        prompt
    )

    print(
        "Language:",
        language
    )

    print(
        "=============================\n"
    )

    file_path = None

    # =====================================================
    # SAVE UPLOADED IMAGE
    # =====================================================

    if file:

        # Prevent unsafe path manipulation.

        safe_filename = os.path.basename(
            file.filename
        )

        file_path = os.path.abspath(
            os.path.join(
                UPLOAD_FOLDER,
                safe_filename
            )
        )

        with open(
            file_path,
            "wb"
        ) as buffer:

            shutil.copyfileobj(
                file.file,
                buffer
            )

    # =====================================================
    # AI ANALYSIS
    # =====================================================

    print(
        "Image Path:",
        file_path
    )

    result = analyze_image(
        image_path=file_path,
        prompt=prompt,
        language=language
    )

    print(
        "\n========== AI RESULT =========="
    )

    print(result)

    print(
        "================================\n"
    )

    # =====================================================
    # AI ERROR
    # =====================================================

    if result.get("status") != "success":

        raise HTTPException(
            status_code=500,
            detail=result.get(
                "message",
                "Unknown AI error"
            )
        )

    # =====================================================
    # SPOTIFY SEARCH
    # =====================================================

    songs = search_songs(
    result["search_query"],
    language
)

    # =====================================================
    # RETURN
    # =====================================================

    return {

        "success": True,

        "filename":
            file.filename if file else None,

        "saved_to": file_path,

        "ai_result": result,

        "songs": songs

    }