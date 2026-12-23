import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminPanel({ onOpen }) {
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState('');

  const load = () => api('/admin/videos').then(setVideos).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  async function update(id, body) {
    setError('');
    try {
      await api(`/admin/videos/${id}`, { method: 'PATCH', body });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function toggleBlock(video) {
    if (video.is_blocked) return update(video.id, { is_blocked: false });
    const reason = prompt('Причина блокировки');
    if (reason) update(video.id, { is_blocked: true, block_reason: reason });
  }

  const checkbox = (video, key) => (
    <input type="checkbox" checked={Boolean(video[key])} onChange={(e) => update(video.id, { [key]: e.target.checked })} />
  );

  return (
    <>
      <h2>Все видео</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Название</th><th>Автор</th><th>Скрыто</th><th>18+</th><th>Без комментариев</th><th>Блокировка</th></tr>
        </thead>
        <tbody>
          {videos.map((video) => (
            <tr key={video.id}>
              <td><button onClick={() => onOpen(video.id)}>{video.title}</button></td>
              <td>{video.author}</td>
              <td>{checkbox(video, 'is_hidden')}</td>
              <td>{checkbox(video, 'is_adult')}</td>
              <td>{checkbox(video, 'comments_disabled')}</td>
              <td>
                <button onClick={() => toggleBlock(video)}>{video.is_blocked ? 'Разблокировать' : 'Заблокировать'}</button>
                {video.block_reason && <small> {video.block_reason}</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}