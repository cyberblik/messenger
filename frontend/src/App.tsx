import { useState } from 'react';
import Welcome from './Welcome';
import Register from './Register';
import Login from './Login';
import Chat from './Chat';
import './App.css';

type Screen = 'welcome' | 'login' | 'register' | 'chat';

function App() {
const [screen, setScreen] = useState<Screen>('welcome');
const [username, setUsername] = useState('');

const handleRegisterSuccess = (nickname: string) => {
setUsername(nickname);
setScreen('login');
};

const handleLoginSuccess = (nickname: string) => {
setUsername(nickname);
setScreen('chat');
};

const handleLogout = () => {
setUsername('');
setScreen('welcome');
};

return (
<div className="app-container">
{screen === 'welcome' && (
<Welcome
onLogin={() => setScreen('login')}
onRegister={() => setScreen('register')}
/>
)}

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
    <Chat
      username={username}
      onLogout={handleLogout}
    />
  )}
</div>

);
}

export default App;

