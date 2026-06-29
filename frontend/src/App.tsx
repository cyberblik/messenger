import { useState } from 'react';
import Register from './Register';
import Login from './Login';
import Chat from './Chat';
import './App.css';

type Screen = 'login' | 'register' | 'chat';

function App() {
  const [screen, setScreen] = useState<Screen>('register');
  const [username, setUsername] = useState('');

  const handleRegisterSuccess = (nickname: string) => {
    setUsername(nickname);
    setScreen('login');
  };

  const handleLoginSuccess = (nickname: string) => {
    setUsername(nickname);
    setScreen('chat');
  };

  return (
    <div className="app-container">
      {screen === 'register' && (
        <Register
          onRegisterSuccess={handleRegisterSuccess}
          onSwitchToLogin={() => setScreen('login')}
        />
      )}
      {screen === 'login' && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onSwitchToRegister={() => setScreen('register')}
        />
      )}
      {screen === 'chat' && (
        <Chat username={username} onLogout={() => setScreen('login')} />
      )}
    </div>
  );
}

export default App;