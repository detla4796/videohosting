import { useState } from 'react';
import { api } from '../api.js';

export default function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{isRegister ? 'Регистрация' : 'Вход'}</h2>
      <input name="username" placeholder="Логин" required />
      {isRegister && <input name="email" type="email" placeholder="Email" required />}
      <input name="password" type="password" placeholder="Пароль" minLength={isRegister ? 8 : undefined} required />
      <button>{isRegister ? 'Зарегистрироваться' : 'Войти'}</button>
      <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
        {isRegister ? 'У меня есть аккаунт' : 'Создать аккаунт'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}