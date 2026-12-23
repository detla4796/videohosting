import { useState } from 'react';
import { api } from '../api.js';

export default function UploadForm({ onUploaded }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { id } = await api('/videos', { method: 'POST', body: new FormData(e.target) });
      onUploaded(id);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Загрузка видео</h2>
      <input name="title" placeholder="Название" required />
      <textarea name="description" placeholder="Описание" rows="4" />
      <input name="video" type="file" accept="video/mp4,video/webm" required />
      <button disabled={loading}>{loading ? 'Загрузка...' : 'Загрузить'}</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}