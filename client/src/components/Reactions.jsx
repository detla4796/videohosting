import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Reactions({ videoId, user }) {
  const [stats, setStats] = useState({ likes: 0, dislikes: 0, mine: 0 });
  const [error, setError] = useState('');
  const url = `/videos/${videoId}/reaction`;

  useEffect(() => {
    api(url).then(setStats).catch((err) => setError(err.message));
  }, [url, user]);

  async function rate(value) {
    try {
      const body = { value: stats.mine === value ? 0 : value };
      setStats(await api(url, { method: 'PUT', body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="row">
      <button className={user && stats.mine === 1 ? 'active' : ''} disabled={!user} onClick={() => rate(1)}>👍 {stats.likes}</button>
      <button className={user && stats.mine === -1 ? 'active' : ''} disabled={!user} onClick={() => rate(-1)}>👎 {stats.dislikes}</button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}