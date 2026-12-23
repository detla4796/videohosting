import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function VideoList({ onOpen }) {
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/videos').then(setVideos).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!videos.length) return <p>Видео пока нет</p>;

  return (
    <div className="grid">
      {videos.map((video) => (
        <button key={video.id} className="card" onClick={() => onOpen(video.id)}>
          {video.is_adult ? <div className="adult">18+</div> : <video src={`/api/videos/${video.id}/file`} preload="metadata" muted />}
          <strong>{video.title}</strong>
          <span>{video.author}</span>
        </button>
      ))}
    </div>
  );
}