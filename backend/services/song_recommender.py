import random

SONGS = {
    "Joyful": [
        {"title": "Happy", "artist": "Pharrell Williams"},
        {"title": "On Top of the World", "artist": "Imagine Dragons"},
        {"title": "Good Life", "artist": "OneRepublic"},
        {"title": "Best Day Of My Life", "artist": "American Authors"},
        {"title": "Can't Stop The Feeling!", "artist": "Justin Timberlake"}
    ],

    "Sad": [
        {"title": "Someone Like You", "artist": "Adele"},
        {"title": "Let Her Go", "artist": "Passenger"},
        {"title": "Fix You", "artist": "Coldplay"},
        {"title": "All I Want", "artist": "Kodaline"},
        {"title": "Photograph", "artist": "Ed Sheeran"}
    ],

    "Calm": [
        {"title": "River Flows In You", "artist": "Yiruma"},
        {"title": "Weightless", "artist": "Marconi Union"},
        {"title": "Sunset Lover", "artist": "Petit Biscuit"},
        {"title": "Bloom", "artist": "The Paper Kites"},
        {"title": "Holocene", "artist": "Bon Iver"}
    ],

    "Energetic": [
        {"title": "Believer", "artist": "Imagine Dragons"},
        {"title": "Stronger", "artist": "Kanye West"},
        {"title": "Titanium", "artist": "David Guetta"},
        {"title": "Remember The Name", "artist": "Fort Minor"},
        {"title": "Hall of Fame", "artist": "The Script"}
    ]
}


def recommend_songs(mood):
    songs = SONGS.get(mood, SONGS["Calm"])
    return random.sample(songs, min(3, len(songs)))