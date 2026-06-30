import { useEffect, useState, useRef } from 'react';
import io, { Socket } from 'socket.io-client';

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
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<User[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);

  // Инициализация сокета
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

  // Автоскролл к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Поиск пользователей с debounce
  useEffect(() => {
    if (searchQuery.trim().length < 1) {
      setContacts([]);
      return;
    }

    const delayDebounce = setTimeout(() => {
      fetch(`http://localhost:5000/api/users?search=${encodeURIComponent(searchQuery)}`)
        .then((res) => res.json())
        .then((data) => {
          const filtered = data.filter((u: User) => u.username !== username);
          setContacts(filtered);
        })
        .catch((err) => console.error('Ошибка поиска:', err));
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, username]);

  const sendMessage = () => {
    if (!inputText.trim() || !socket) return;

    const msgData = {
      username: username,
      text: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    socket.emit('send_message', msgData);
    setInputText('');
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="chat-container">
      {/* САЙДБАР ЛЕВЫЙ */}
      <div className="contacts-panel">
        <div className="sidebar-top">
          <div className="brand-header">
            <span className="brand-logo">Sky</span>
            <span className="brand-badge">Beta</span>
          </div>
          
          <div className="search-box">
            <div className="search-input-wrapper">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск собеседника..."
              />
            </div>
          </div>
        </div>

        <div className="contacts-list">
          <div className="list-section-title">Диалоги</div>
          
          <div 
            className={`contact-item ${selectedContact === null ? 'active' : ''}`}
            onClick={() => setSelectedContact(null)}
          >
            <div className="contact-avatar global-chat-avatar">#</div>
            <div className="contact-info">
              <div className="contact-name">Общий чат</div>
              <div className="contact-status">публичный сектор</div>
            </div>
          </div>

          {contacts.map((user) => (
            <div
              key={user.id}
              className={`contact-item ${selectedContact === user.username ? 'active' : ''}`}
              onClick={() => setSelectedContact(user.username)}
            >
              <div className="contact-avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="contact-info">
                <div className="contact-name">{user.username}</div>
                <div className="contact-status online">в сети</div>
              </div>
            </div>
          ))}

          {searchQuery.trim() && contacts.length === 0 && (
            <div className="no-contacts">Пользователь не найден</div>
          )}
        </div>

        <div className="sidebar-user-profile">
          <div className="user-profile-card">
            <div className="current-user-avatar">
              {username.charAt(0).toUpperCase()}
            </div>
            <div className="current-user-info">
              <div className="current-user-name">{username}</div>
              <div className="current-user-meta">Мой профиль</div>
            </div>
          </div>
          
          <button className="icon-action-btn logout-trigger" onClick={onLogout} title="Выйти из аккаунта">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* ЧАТ ПРАВЫЙ */}
      <div className="chat-panel">
        <div className="chat-header">
          <div className="active-chat-details">
            <div className="active-chat-title">
              {selectedContact ? selectedContact : 'Общий чат'}
            </div>
            <div className="active-chat-status">
              {selectedContact ? 'прямое подключение' : 'онлайн-комната'}
            </div>
          </div>
        </div>

        <div className="messages-area">
          {messages.map((msg) => {
            const isMine = msg.username === username;
            return (
              <div
                key={msg.id}
                className={`message-wrapper ${isMine ? 'my-message-wrapper' : 'other-message-wrapper'}`}
              >
                {!isMine && <div className="msg-avatar-letter">{msg.username.charAt(0).toUpperCase()}</div>}
                
                <div className="message-bubble-container">
                  {!isMine && <span className="msg-username">{msg.username}</span>}
                  <div className={`message-bubble ${isMine ? 'my-bubble' : 'other-bubble'}`}>
                    <p className="msg-text">{msg.text}</p>
                    <span className="msg-time">{formatTime(msg.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <div className="input-field-container">
            <button className="input-attach-btn" title="Прикрепить файл">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
            </button>
            
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Напишите сообщение..."
            />
            
            <button className="input-send-btn" onClick={sendMessage} disabled={!inputText.trim()} title="Отправить">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chat;