import { useState } from 'react';

interface RegisterProps {
  onRegisterSuccess: (username: string) => void;
  onSwitchToLogin: () => void;
}

function Register({ onRegisterSuccess, onSwitchToLogin }: RegisterProps) {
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
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUsername, password: trimmedPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Ошибка регистрации');
      }
      onRegisterSuccess(trimmedUsername);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen-container">
      <div className="sky-form-panel">
        <h1>Регистрация</h1>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Придумайте никнейм"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Придумайте пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="sky-form-btn btn-register-submit" disabled={loading}>
            {loading ? 'Создание...' : 'Зарегистрироваться'}
          </button>
          {error && <p className="sky-error-message">{error}</p>}
        </form>

        <p className="auth-switch-desc">
          Уже есть аккаунт?
          <button type="button" className="auth-switch-link" onClick={onSwitchToLogin}>
            Войти
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;