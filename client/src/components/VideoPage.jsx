import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Comments from './Comments.jsx';
import Reactions from './Reactions.jsx';

export default function VideoPage({ id, user }) {
  const [video, setVideo] = useState(null);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setError('');
    api(`/videos/${id}`).then(setVideo).catch((err) => setError(err.message));
  }, [id, user]);

  if (error) return <p className="error">{error}</p>;
  if (!video) return <p>Загрузка...</p>;

  const token = localStorage.getItem('token');
  const src = `/api/videos/${id}/file${token ? `?token=${token}` : ''}`;

  return (
    <article>
      {video.is_adult && !confirmed ? (
        <div>
          <p>Видео с ограничением 18+</p>
          <button onClick={() => setConfirmed(true)}>Мне есть 18 лет</button>
        </div>
      ) : (
        <video src={src} controls />
      )}
      <h2>{video.title}</h2>
      <p>{video.author}</p>
      <p>{video.description}</p>
      <Reactions videoId={id} user={user} />
      <Comments videoId={id} user={user} disabled={Boolean(video.comments_disabled)} />
    </article>
  );
}