import { useEffect, useState } from 'react';
import { api } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import UploadForm from './components/UploadForm.jsx';
import VideoList from './components/VideoList.jsx';
import VideoPage from './components/VideoPage.jsx';
import AdminPanel from './components/AdminPanel.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState({ name: 'list' });

  useEffect(() => {
    if (localStorage.getItem('token')) {
      api('/auth/me').then(setUser).catch(() => localStorage.removeItem('token'));
    }
  }, []);

  function login({ token, user }) {
    localStorage.setItem('token', token);
    setUser(user);
    setPage({ name: 'list' });
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    setPage({ name: 'list' });
  }

  const openVideo = (id) => setPage({ name: 'video', id });

  return (
    <>
      <header>
        <button onClick={() => setPage({ name: 'list' })}>Видео</button>
        {user ? (
          <>
            <button onClick={() => setPage({ name: 'upload' })}>Загрузить</button>
            {user.role === 'admin' && <button onClick={() => setPage({ name: 'admin' })}>Админ-панель</button>}
            <span>{user.username}</span>
            <button onClick={logout}>Выйти</button>
          </>
        ) : (
          <button onClick={() => setPage({ name: 'auth' })}>Войти</button>
        )}
      </header>
      <main>
        {page.name === 'list' && <VideoList onOpen={openVideo} />}
        {page.name === 'video' && <VideoPage key={page.id} id={page.id} user={user} />}
        {page.name === 'admin' && user?.role === 'admin' && <AdminPanel onOpen={openVideo} />}  
        {page.name === 'auth' && <AuthForm onLogin={login} />}
        {page.name === 'upload' && user && <UploadForm onUploaded={openVideo} />}
      </main>
    </>
  );
}