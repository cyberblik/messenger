import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';

interface Message {
  id: number;
  username: string;
  text: string;
  timestamp: string;
}

interface User {
  id: number;
  username: string;
}

interface ChatProps {
  username: string;
  onLogout: () => void;
}

function Chat({ username, onLogout }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [socket, setSocket] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<User[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);

  //  WebSocket
  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('receive_message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Авто-прокрутка вниз
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Поиск контактов 
  useEffect(() => {
    const delay = setTimeout(() => {
      if (searchQuery.trim() === '') {
        setContacts([]);
        return;
      }
      fetch(`http://localhost:5000/api/users?search=${encodeURIComponent(searchQuery.trim())}`)
        .then(res => res.json())
        .then(data => setContacts(data))
        .catch(err => console.error('Ошибка поиска:', err));
    }, 500);
    return () => clearTimeout(delay);
  }, [searchQuery]);

  const sendMessage = () => {
    if (inputText.trim() === '' || !socket) return;
    socket.emit('send_message', {
      username: username,
      text: inputText.trim()
    });
    setInputText('');
  };

  // Форматирование времени
  const formatTime = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  // Эмодзи для пользователя (для своих – единорог, для чужих – 👤)
  const getUserEmoji = (msgUsername: string) => {
    return msgUsername === username ? '🦄' : '👤';
  };

  return (
    <div className="chat-container">
      {/* Левая панель */}
      <div className="contacts-panel">
        <div className="contacts-header">
          <h2>Контакты</h2>
          <button onClick={onLogout} className="logout-btn">Выйти</button>
        </div>
        <div className="search-box">
          <input
            type="text"
            placeholder="Поиск по нику..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="contacts-list">
          {contacts.length === 0 && searchQuery.trim() !== '' && (
            <div className="no-contacts">Никого не найдено</div>
          )}
          {contacts.length === 0 && searchQuery.trim() === '' && (
            <div className="no-contacts">Введите ник для поиска</div>
          )}
          {contacts.map((user) => (
            <div
              key={user.id}
              className={`contact-item ${selectedContact === user.username ? 'active' : ''}`}
              onClick={() => setSelectedContact(user.username)}
            >
              {user.username}
            </div>
          ))}
        </div>
      </div>

      {/* Правая панель */}
      <div className="chat-panel">
        <div className="chat-header">
          <span>{selectedContact ? `Чат с ${selectedContact}` : 'Общий чат'}</span>
        </div>
        <div className="messages-area">
          {messages.map((msg) => {
            const isMine = msg.username === username;
            return (
              <div
                key={msg.id}
                className={`message-wrapper ${isMine ? 'my-message-wrapper' : 'other-message-wrapper'}`}
              >
                <div className="message-header">
                  <span className="msg-emoji">{getUserEmoji(msg.username)}</span>
                  <span className="msg-username">{msg.username}</span>
                  <span className="msg-time">{formatTime(msg.timestamp)}</span>
                </div>
                <div className={`message-bubble ${isMine ? 'my-bubble' : 'other-bubble'}`}>
                  {msg.text}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
        <div className="input-area">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Введите сообщение..."
          />
          <button onClick={sendMessage}>Отправить</button>
        </div>
      </div>
    </div>
  );
}

export default Chat;