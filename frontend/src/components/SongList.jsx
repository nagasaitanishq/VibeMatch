import SongCard from "./SongCard";
import "./SongList.css";

function SongList({ songs }) {
  if (!songs || songs.length === 0) {
    return (
      <div className="song-section empty-songs">
        <h2>🎵 Recommended Songs</h2>
        <p>No songs found. Try a different mood or description.</p>
      </div>
    );
  }

  return (
    <section className="song-section">

      <div className="song-section-header">
        <div>
          <h2>🎵 Recommended Songs</h2>
          <p>Music selected specially for your vibe</p>
        </div>

        <span className="song-count">
          {songs.length} {songs.length === 1 ? "Song" : "Songs"}
        </span>
      </div>

      <div className="song-grid">
        {songs.map((song, index) => (
          <SongCard
            key={song.spotify_url || index}
            song={song}
          />
        ))}
      </div>

    </section>
  );
}

export default SongList;