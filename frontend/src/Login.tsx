import { useState } from 'react';

interface LoginProps {
  onLoginSuccess: (username: string) => void;
  onSwitchToRegister: () => void;
}

function Login({ onLoginSuccess, onSwitchToRegister }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUsername, password: trimmedPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Ошибка входа');
      }
      onLoginSuccess(trimmedUsername);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen-container">
      <div className="sky-form-panel">
        <h1>Вход в систему</h1>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Никнейм"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="sky-form-btn btn-login-submit" disabled={loading}>
            {loading ? 'Загрузка...' : 'Войти'}
          </button>
          {error && <p className="sky-error-message">{error}</p>}
        </form>
        
        <p className="auth-switch-desc">
          Ещё нет аккаунта?
          <button type="button" className="auth-switch-link" onClick={onSwitchToRegister}>
            Создать аккаунт
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;