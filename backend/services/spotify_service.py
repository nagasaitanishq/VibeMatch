import os
from dotenv import load_dotenv

import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
import requests


# =========================================
# LOAD ENVIRONMENT VARIABLES
# =========================================

load_dotenv()

client_id = os.getenv("SPOTIFY_CLIENT_ID")
client_secret = os.getenv("SPOTIFY_CLIENT_SECRET")


if not client_id or not client_secret:
    raise Exception(
        "Spotify Client ID or Spotify Client Secret not found in .env"
    )


# =========================================
# SPOTIFY AUTHENTICATION
# =========================================

auth_manager = SpotifyClientCredentials(
    client_id=client_id,
    client_secret=client_secret
)

sp = spotipy.Spotify(
    auth_manager=auth_manager,
    requests_timeout=10
)


# =========================================
# FIND 30-SECOND PREVIEW
# =========================================

def find_preview_url(title, artist):

    try:

        query = f"{title} {artist}"

        response = requests.get(
            "https://itunes.apple.com/search",
            params={
                "term": query,
                "media": "music",
                "entity": "song",
                "limit": 5
            },
            timeout=10
        )

        if response.status_code != 200:
            print(
                "iTunes Error:",
                response.status_code
            )
            return None

        data = response.json()

        results = data.get(
            "results",
            []
        )

        if not results:
            return None

        # Try to find the closest matching song
        title_lower = title.lower()
        artist_lower = artist.lower()

        for item in results:

            track_name = item.get(
                "trackName",
                ""
            ).lower()

            artist_name = item.get(
                "artistName",
                ""
            ).lower()

            preview_url = item.get(
                "previewUrl"
            )

            if not preview_url:
                continue

            # Prefer matching title + artist
            if (
                title_lower in track_name
                or track_name in title_lower
            ) and (
                artist_lower in artist_name
                or artist_name in artist_lower
            ):
                return preview_url

        # If exact match isn't found,
        # use the first available preview.
        for item in results:

            preview_url = item.get(
                "previewUrl"
            )

            if preview_url:
                return preview_url

        return None

    except Exception as e:

        print(
            "iTunes preview error:",
            str(e)
        )

        return None


# =========================================
# SEARCH SONGS
# =========================================
def search_songs(query, language="Any"):

    print(f"\nSearching Spotify: {query}")
    print(f"Language preference: {language}")

    try:

        # =========================================
        # LANGUAGE
        # =========================================

        selected_language = (
            language or "Any"
        ).strip().lower()

        specific_language = (
            selected_language != "any"
        )

        other_languages = [
            "hindi",
            "tamil",
            "kannada",
            "malayalam",
            "bengali",
            "marathi",
            "punjabi",
            "odia",
            "assamese"
        ]

        # =========================================
        # SEARCH QUERIES
        # =========================================

        search_queries = [query]

        if specific_language:

            search_queries = [
                f"{query} {language}",
                f"{language} {query}",
                query
            ]

        # =========================================
        # COLLECT TRACKS
        # =========================================

        tracks = []
        seen_ids = set()

        for search_query in search_queries:

            print(
                f"Spotify search: {search_query}"
            )

            # IMPORTANT:
            # Spotify request stays at 10
            results = sp.search(
                q=search_query,
                type="track",
                limit=10,
                offset=0
            )

            found_tracks = (
                results
                .get("tracks", {})
                .get("items", [])
            )

            for item in found_tracks:

                track_id = item.get("id")

                if not track_id:
                    continue

                if track_id in seen_ids:
                    continue

                seen_ids.add(track_id)

                tracks.append(item)


        # =========================================
        # NO RESULTS
        # =========================================

        if not tracks:

            print("No songs found.")

            return []


        # =========================================
        # LANGUAGE RANKING
        # =========================================

        if specific_language:

            preferred = []
            neutral = []

            for item in tracks:

                title = (
                    item.get(
                        "name",
                        ""
                    ).lower()
                )

                album = (
                    item.get(
                        "album",
                        {}
                    )
                    .get(
                        "name",
                        ""
                    )
                    .lower()
                )

                artists = " ".join(
                    artist.get(
                        "name",
                        ""
                    )
                    for artist in item.get(
                        "artists",
                        []
                    )
                ).lower()

                text = (
                    f"{title} "
                    f"{album} "
                    f"{artists}"
                )

                # ---------------------------------
                # Explicit wrong-language version
                # ---------------------------------

                wrong_language = False

                for other in other_languages:

                    if (
                        other != selected_language
                        and other in text
                    ):

                        wrong_language = True
                        break

                if wrong_language:
                    continue


                # ---------------------------------
                # Requested language explicitly found
                # ---------------------------------

                if selected_language in text:

                    preferred.append(item)

                else:

                    # Keep neutral songs.
                    # Example:
                    # Sooreede
                    # Prathi Gaadhallo
                    #
                    # They may be Telugu songs
                    # without "Telugu" in metadata.

                    neutral.append(item)


            # Preferred language songs first
            tracks = preferred + neutral


        # =========================================
        # FINAL MAXIMUM = 10
        # =========================================

        tracks = tracks[:10]


        # =========================================
        # BUILD SONG DATA
        # =========================================

        songs = []

        for item in tracks:

            album = item.get(
                "album",
                {}
            )

            album_images = album.get(
                "images",
                []
            )

            artists = item.get(
                "artists",
                []
            )

            external_urls = item.get(
                "external_urls",
                {}
            )

            title = item.get(
                "name",
                "Unknown Song"
            )

            artist = ", ".join(
                artist.get(
                    "name",
                    "Unknown Artist"
                )
                for artist in artists
            )


            # =================================
            # SPOTIFY PREVIEW
            # =================================

            preview_url = item.get(
                "preview_url"
            )


            # =================================
            # ITUNES FALLBACK
            # =================================

            if not preview_url:

                print(
                    f"Finding preview: "
                    f"{title} - {artist}"
                )

                preview_url = find_preview_url(
                    title,
                    artist
                )


            songs.append({

                "title": title,

                "artist": artist,

                "album": album.get(
                    "name",
                    "Unknown Album"
                ),

                "album_image": (
                    album_images[0].get("url")
                    if album_images
                    else None
                ),

                "spotify_url": external_urls.get(
                    "spotify"
                ),

                "preview_url": preview_url

            })


        # =========================================
        # FINAL STATUS
        # =========================================

        print(
            f"Found {len(songs)} songs."
        )

        preview_count = sum(
            1
            for song in songs
            if song.get("preview_url")
        )

        print(
            f"Preview available for "
            f"{preview_count}/{len(songs)} songs."
        )

        return songs


    except Exception as e:

        print(
            "Spotify Error:",
            str(e)
        )

        return []