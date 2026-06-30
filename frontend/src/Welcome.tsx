interface WelcomeProps {
  onLogin: () => void;
  onRegister: () => void;
}

function Welcome({ onLogin, onRegister }: WelcomeProps) {
  return (
    <div className="welcome-container">
      {/* Источники объемного света в небе */}
      <div className="sky-orb orb-1"></div>
      <div className="sky-orb orb-2"></div>

      {/* Левое объемное зефирное облако */}
      <div className="cotton-cloud cloud-left">
        <div className="puff puff-1"></div>
        <div className="puff puff-2"></div>
        <div className="puff puff-3"></div>
      </div>

      {/* Правое объемное зефирное облако */}
      <div className="cotton-cloud cloud-right">
        <div className="puff puff-1"></div>
        <div className="puff puff-2"></div>
        <div className="puff puff-3"></div>
      </div>

      {/* Центр: 3D Пузырь с глянцевыми бликами и желе-текстом */}
      <div className="bubblegum-wrapper">
        <div className="bubblegum-sphere">
          <div className="lens-flare"></div>
          <div className="lens-glow"></div>
          <h1 className="jelly-text">Sky</h1>
        </div>
      </div>

      {/* Текстовый блок и кнопки */}
      <div className="welcome-content">
        <h2 className="welcome-title">Общайся. Торгуй. Развивайся.</h2>
        <p className="welcome-subtitle">
          Sky — это больше, чем мессенджер. <br /> Твой мир. Твои правила.
        </p>

        <div className="welcome-buttons">
          <button className="login-btn" onClick={onLogin}>
            Войти
          </button>
          <button className="register-btn" onClick={onRegister}>
            Создать аккаунт
          </button>
        </div>
      </div>
    </div>
  );
}

export default Welcome;