import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Comments({ videoId, user, disabled }) {
  const [comments, setComments] = useState([]);
  const [error, setError] = useState('');
  const url = `/videos/${videoId}/comments`;

  const load = () => api(url).then(setComments).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, [url]);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    setError('');
    try {
      await api(url, { method: 'POST', body: { text: form.text.value } });
      form.reset();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h3>Комментарии</h3>
      {disabled && <p>Комментарии отключены</p>}
      {!disabled && !user && <p>Войдите, чтобы оставить комментарий</p>}
      {!disabled && user && (
        <form onSubmit={submit}>
          <textarea name="text" placeholder="Ваш комментарий" maxLength="1000" required />
          <button>Отправить</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {comments.map((c) => (
        <p key={c.id}>
          <strong>{c.author}</strong> <small>{new Date(`${c.created_at.replace(' ', 'T')}Z`).toLocaleString('ru-RU')}</small>
          <br />
          {c.text}
        </p>
      ))}
    </section>
  );
}