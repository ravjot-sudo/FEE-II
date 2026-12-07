import React, { useState, useEffect } from 'react';

const WALLPAPER_PRESETS = [
  {
    name: 'Yellow GT-R',
    url: 'https://wallpapers.com/images/hd/revzilla-hks-yellow-nissan-gt-r-4k-dy960e9hbyidd1ln.jpg',
  },
  {
    name: 'Cyberpunk Night',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=85',
  },
  {
    name: 'Mountain Dusk',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=85',
  },
  {
    name: 'Minimal Dark',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1920&q=85',
  },
];

const QUICK_LINKS = [
  { name: 'YouTube', icon: '▶️', url: 'https://www.youtube.com' },
  { name: 'GitHub', icon: '💻', url: 'https://github.com' },
  { name: 'ChatGPT', icon: '🤖', url: 'https://chatgpt.com' },
  { name: 'Gmail', icon: '✉️', url: 'https://mail.google.com' },
];

export default function App() {
  const defaultWallpaperUrl = WALLPAPER_PRESETS[0].url;

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('app_registered_users');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return localStorage.getItem('app_active_session') || '';
    } catch {
      return '';
    }
  });

  const isLoggedIn = Boolean(currentUser);
  const activeUserObj = registeredUsers.find(
    (u) => u.username.toLowerCase() === currentUser.toLowerCase()
  );

  const [showAuthModal, setShowAuthModal] = useState(!isLoggedIn);
  const [authMode, setAuthMode] = useState('login');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [guestWallpaper, setGuestWallpaper] = useState(defaultWallpaperUrl);
  const [urlInput, setUrlInput] = useState('');
  const [profileUrlInput, setProfileUrlInput] = useState('');
  const [bioInput, setBioInput] = useState('');
  const [bgDim, setBgDim] = useState(0.25);
  const [bgBlur, setBgBlur] = useState(0);

  const [now, setNow] = useState(new Date());

  const [showTodo, setShowTodo] = useState(false);
  const [todoInput, setTodoInput] = useState('');
  const [guestTodos, setGuestTodos] = useState([]);

  const [showTimer, setShowTimer] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);

  const [notification, setNotification] = useState({
    show: false,
    message: '',
    type: 'success',
  });

  useEffect(() => {
    try {
      localStorage.setItem('app_registered_users', JSON.stringify(registeredUsers));
    } catch {
      // Ignore storage errors
    }
  }, [registeredUsers]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('app_active_session', currentUser);
      } else {
        localStorage.removeItem('app_active_session');
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  useEffect(() => {
    const clockId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clockId);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const timerId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          triggerNotification('⏰ Focus session complete! Take a break.', 'success');
          return 1500;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerId);
  }, [timerRunning]);

  const triggerNotification = (msg, type = 'success') => {
    setNotification({ show: true, message: msg, type });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, show: false }));
    }, 3200);
  };

  const updateCurrentUserData = (updates) => {
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.username.toLowerCase() === currentUser.toLowerCase()
          ? { ...u, ...updates }
          : u
      )
    );
  };

  const activeWallpaper =
    isLoggedIn && activeUserObj?.wallpaper
      ? activeUserObj.wallpaper
      : guestWallpaper;
  const activeAvatar = isLoggedIn ? activeUserObj?.avatar || '' : '';
  const activeBio = isLoggedIn ? activeUserObj?.bio || '' : '';
  const activeTodos = isLoggedIn ? activeUserObj?.todos || [] : guestTodos;

  const getGreeting = () => {
    const hour = now.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const formatTimer = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const switchAuthMode = (mode) => {
    setAuthMode(mode);
    setUsername('');
    setPassword('');
    setShowPassword(false);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser || !password) return;

    const userExists = registeredUsers.some(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase()
    );

    if (userExists) {
      triggerNotification('✕ Username already taken! Choose another.', 'error');
      return;
    }

    const newUser = {
      username: cleanUser,
      password,
      avatar: '',
      bio: 'Ready to focus',
      wallpaper: defaultWallpaperUrl,
      todos: [],
    };

    setRegisteredUsers((prev) => [...prev, newUser]);
    setCurrentUser(cleanUser);
    setShowAuthModal(false);
    setUsername('');
    setPassword('');
    triggerNotification(`✓ Registered & logged in as ${cleanUser}!`, 'success');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser || !password) return;

    const matchedUser = registeredUsers.find(
      (u) =>
        u.username.toLowerCase() === cleanUser.toLowerCase() &&
        u.password === password
    );

    if (!matchedUser) {
      triggerNotification('✕ Invalid username or password!', 'error');
      return;
    }

    setCurrentUser(matchedUser.username);
    setShowAuthModal(false);
    setShowProfileMenu(false);
    setUsername('');
    setPassword('');
    triggerNotification('✓ You are logged in!', 'success');
  };

  const handleLogout = () => {
    setCurrentUser('');
    setShowFullPhoto(false);
    setShowAuthModal(false);
    setShowProfileMenu(false);
    setUsername('');
    setPassword('');
    triggerNotification('✓ You are logged out!', 'success');
  };

  const handleOpenAuth = (mode = 'login') => {
    setShowProfileMenu(false);
    switchAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleApplyProfileUrl = () => {
    const cleanUrl = profileUrlInput.trim();
    if (!cleanUrl) return;
    if (isLoggedIn) {
      updateCurrentUserData({ avatar: cleanUrl });
    }
    setProfileUrlInput('');
    triggerNotification('✓ Profile photo updated!', 'success');
  };

  const handleProfileImgError = () => {
    setShowFullPhoto(false);
    if (isLoggedIn) {
      updateCurrentUserData({ avatar: '' });
    }
    triggerNotification('✕ Invalid image URL! Reverted to initial.', 'error');
  };

  const handleRemoveProfilePic = () => {
    setProfileUrlInput('');
    setShowFullPhoto(false);
    if (isLoggedIn) {
      updateCurrentUserData({ avatar: '' });
    }
    triggerNotification('✓ Profile photo removed!', 'success');
  };

  const handleSaveBio = () => {
    if (!isLoggedIn) return;
    updateCurrentUserData({ bio: bioInput.trim() });
    setBioInput('');
    triggerNotification('✓ Status bio updated!', 'success');
  };

  const applyWallpaper = (newUrl) => {
    if (isLoggedIn) {
      updateCurrentUserData({ wallpaper: newUrl });
    } else {
      setGuestWallpaper(newUrl);
    }
  };

  const handleApplyWallpaperUrl = () => {
    if (urlInput.trim()) {
      applyWallpaper(urlInput.trim());
      setUrlInput('');
      triggerNotification('✓ Wallpaper updated!', 'success');
    }
  };

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (!todoInput.trim()) return;
    const newTask = {
      id: Date.now(),
      text: todoInput.trim(),
      done: false,
    };
    const updated = [...activeTodos, newTask];
    if (isLoggedIn) {
      updateCurrentUserData({ todos: updated });
    } else {
      setGuestTodos(updated);
    }
    setTodoInput('');
  };

  const toggleTodo = (id) => {
    const updated = activeTodos.map((t) =>
      t.id === id ? { ...t, done: !t.done } : t
    );
    if (isLoggedIn) {
      updateCurrentUserData({ todos: updated });
    } else {
      setGuestTodos(updated);
    }
  };

  const deleteTodo = (id) => {
    const updated = activeTodos.filter((t) => t.id !== id);
    if (isLoggedIn) {
      updateCurrentUserData({ todos: updated });
    } else {
      setGuestTodos(updated);
    }
  };

  return (
    <div style={styles.root}>
      {/* Background Image Layer */}
      <div
        style={{
          ...styles.bgLayer,
          backgroundImage: `url('${activeWallpaper}')`,
          filter: `blur(${bgBlur}px)`,
          transform: bgBlur > 0 ? 'scale(1.04)' : 'scale(1)',
        }}
      />

      {/* Brightness / Dim Overlay Layer */}
      <div
        style={{
          ...styles.dimOverlay,
          backgroundColor: `rgba(0, 0, 0, ${bgDim})`,
        }}
      />

      {/* Top-Left Notification Toast */}
      <div
        style={{
          ...styles.notification,
          top: notification.show ? '20px' : '-80px',
          backgroundColor:
            notification.type === 'error' ? '#dc2626' : '#16a34a',
          boxShadow:
            notification.type === 'error'
              ? '0 6px 20px rgba(220, 38, 38, 0.4)'
              : '0 6px 20px rgba(22, 163, 74, 0.4)',
        }}
      >
        {notification.message}
      </div>

      {/* WhatsApp-Style Full-Screen Profile Photo Viewer */}
      {isLoggedIn && activeAvatar && showFullPhoto && (
        <div
          style={styles.lightboxOverlay}
          onClick={() => setShowFullPhoto(false)}
        >
          <div
            style={styles.lightboxTopBar}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.lightboxUserInfo}>
              <img
                src={activeAvatar}
                alt={currentUser}
                style={styles.lightboxMiniAvatar}
              />
              <span style={styles.lightboxUsername}>{currentUser}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowFullPhoto(false)}
              style={styles.lightboxCloseBtn}
            >
              ✕
            </button>
          </div>
          <img
            src={activeAvatar}
            alt="Full Profile"
            style={styles.lightboxFullImg}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* CENTER STAGE: Live Digital Clock (with Seconds) & Greeting */}
      {(!showAuthModal || isLoggedIn) && (
        <div style={styles.centerClockBox}>
          <div style={styles.clockTime}>{formattedTime}</div>
          <div style={styles.clockDate}>{formattedDate}</div>
          <h1 style={styles.greetingText}>
            {getGreeting()}
            {isLoggedIn ? `, ${currentUser}` : ''}
          </h1>
          {isLoggedIn && activeBio && (
            <div style={styles.bioPill}>✨ {activeBio}</div>
          )}
        </div>
      )}

      {/* 1. LOGIN / REGISTER MODAL */}
      {!isLoggedIn && showAuthModal && (
        <div style={styles.card}>
          <div style={styles.cardTopBar}>
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              style={styles.closeBtn}
              title="Close"
            >
              ✕
            </button>
          </div>

          <div style={styles.tabContainer}>
            <button
              type="button"
              onClick={() => switchAuthMode('login')}
              style={{
                ...styles.tabBtn,
                backgroundColor: authMode === 'login' ? '#ffffff' : 'transparent',
                color: authMode === 'login' ? '#2563eb' : '#475569',
                boxShadow:
                  authMode === 'login' ? '0 2px 6px rgba(0, 0, 0, 0.1)' : 'none',
              }}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => switchAuthMode('register')}
              style={{
                ...styles.tabBtn,
                backgroundColor:
                  authMode === 'register' ? '#ffffff' : 'transparent',
                color: authMode === 'register' ? '#2563eb' : '#475569',
                boxShadow:
                  authMode === 'register'
                    ? '0 2px 6px rgba(0, 0, 0, 0.1)'
                    : 'none',
              }}
            >
              Register
            </button>
          </div>

          <h2 style={styles.heading}>
            {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={styles.subtext}>
            {authMode === 'login'
              ? 'Enter your registered username and password'
              : 'Choose a unique username and password'}
          </p>

          <form onSubmit={authMode === 'login' ? handleLogin : handleRegister}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              required
            />

            <div style={styles.passwordWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ ...styles.input, marginBottom: 0, paddingRight: '42px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                title={showPassword ? 'Hide Password' : 'Show Password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            <button
              type="submit"
              style={{ ...styles.primaryBtn, marginTop: '15px' }}
            >
              {authMode === 'login' ? 'Log In' : 'Register'}
            </button>
          </form>

          <p style={styles.switchHint}>
            {authMode === 'login' ? (
              <>
                New here?{' '}
                <span
                  style={styles.linkText}
                  onClick={() => switchAuthMode('register')}
                >
                  Create an account
                </span>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <span
                  style={styles.linkText}
                  onClick={() => switchAuthMode('login')}
                >
                  Log in
                </span>
              </>
            )}
          </p>
        </div>
      )}

      {/* 2. TOP-RIGHT PROFILE ICON & SETTINGS DROPDOWN */}
      <div style={styles.topRightWrapper}>
        <button
          type="button"
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          style={styles.profileIconBtn}
          title="Profile & Settings"
        >
          {isLoggedIn && activeAvatar ? (
            <img
              src={activeAvatar}
              alt="Profile"
              onError={handleProfileImgError}
              style={styles.avatarImg}
            />
          ) : (
            <span
              style={{
                ...styles.avatarCircle,
                backgroundColor: isLoggedIn ? '#2563eb' : '#64748b',
              }}
            >
              {isLoggedIn ? currentUser.charAt(0).toUpperCase() : '👤'}
            </span>
          )}
        </button>

        {showProfileMenu && (
          <div style={styles.dropdownCard}>
            <div style={styles.profileHeader}>
              {isLoggedIn && activeAvatar ? (
                <img
                  src={activeAvatar}
                  alt="Profile"
                  onError={handleProfileImgError}
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowFullPhoto(true);
                  }}
                  title="Click to view full photo"
                  style={styles.largeAvatarImgClickable}
                />
              ) : (
                <div
                  style={{
                    ...styles.largeAvatar,
                    backgroundColor: isLoggedIn ? '#2563eb' : '#64748b',
                  }}
                >
                  {isLoggedIn ? currentUser.charAt(0).toUpperCase() : '👤'}
                </div>
              )}
              <div>
                <h3 style={styles.profileName}>
                  {isLoggedIn ? currentUser : 'Guest'}
                </h3>
                <span
                  style={{
                    ...styles.statusBadge,
                    color: isLoggedIn ? '#16a34a' : '#64748b',
                  }}
                >
                  {isLoggedIn ? '● Logged In' : '○ Logged Out'}
                </span>
                {isLoggedIn && activeAvatar && (
                  <div
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowFullPhoto(true);
                    }}
                    style={styles.viewPhotoHint}
                  >
                    🔍 Tap photo to view full
                  </div>
                )}
              </div>
            </div>

            {isLoggedIn && (
              <>
                <hr style={styles.divider} />
                <p style={styles.menuLabel}>Status Bio</p>
                <div style={styles.inlineRow}>
                  <input
                    type="text"
                    placeholder={activeBio || 'Set status bio...'}
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    style={{ ...styles.smallInput, marginBottom: 0 }}
                  />
                  <button
                    type="button"
                    onClick={handleSaveBio}
                    style={styles.miniActionBtn}
                  >
                    Save
                  </button>
                </div>

                <hr style={styles.divider} />
                <p style={styles.menuLabel}>Profile Photo URL</p>
                <div style={styles.inlineRow}>
                  <input
                    type="url"
                    placeholder="Paste image URL..."
                    value={profileUrlInput}
                    onChange={(e) => setProfileUrlInput(e.target.value)}
                    style={{ ...styles.smallInput, marginBottom: 0 }}
                  />
                  <button
                    type="button"
                    onClick={handleApplyProfileUrl}
                    style={styles.miniActionBtn}
                  >
                    Set
                  </button>
                </div>

                {activeAvatar && (
                  <button
                    type="button"
                    onClick={handleRemoveProfilePic}
                    style={styles.removePhotoBtn}
                  >
                    Remove Photo
                  </button>
                )}
              </>
            )}

            <hr style={styles.divider} />

            <p style={styles.menuLabel}>Wallpaper Presets</p>
            <div style={styles.presetGrid}>
              {WALLPAPER_PRESETS.map((wp) => (
                <button
                  key={wp.name}
                  type="button"
                  onClick={() => applyWallpaper(wp.url)}
                  title={wp.name}
                  style={{
                    ...styles.presetThumb,
                    backgroundImage: `url('${wp.url}')`,
                    border:
                      activeWallpaper === wp.url
                        ? '2px solid #2563eb'
                        : '2px solid transparent',
                  }}
                />
              ))}
            </div>

            <div style={styles.inlineRow}>
              <input
                type="url"
                placeholder="Custom HD wallpaper URL..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                style={{ ...styles.smallInput, marginBottom: 0 }}
              />
              <button
                type="button"
                onClick={handleApplyWallpaperUrl}
                style={styles.miniActionBtn}
              >
                Apply
              </button>
            </div>

            <div style={styles.sliderGroup}>
              <label style={styles.sliderLabel}>
                <span>Dim: {Math.round(bgDim * 100)}%</span>
                <input
                  type="range"
                  min="0"
                  max="0.75"
                  step="0.05"
                  value={bgDim}
                  onChange={(e) => setBgDim(parseFloat(e.target.value))}
                  style={styles.rangeInput}
                />
              </label>
              <label style={styles.sliderLabel}>
                <span>Blur: {bgBlur}px</span>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="1"
                  value={bgBlur}
                  onChange={(e) => setBgBlur(parseInt(e.target.value, 10))}
                  style={styles.rangeInput}
                />
              </label>
            </div>

            <hr style={styles.divider} />

            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                style={styles.logoutBtn}
              >
                Log Out
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleOpenAuth('login')}
                  style={styles.loginMenuBtn}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAuth('register')}
                  style={styles.registerMenuBtn}
                >
                  Register
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. BOTTOM-LEFT WIDGET: Daily To-Do List */}
      <div style={styles.bottomLeftWidget}>
        {showTodo && (
          <div style={styles.widgetCard}>
            <div style={styles.widgetHeader}>
              <span style={styles.widgetTitle}>
                📝 {isLoggedIn ? `${currentUser}'s Tasks` : 'Quick Tasks'}
              </span>
              <button
                type="button"
                onClick={() => setShowTodo(false)}
                style={styles.widgetClose}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTodo} style={styles.inlineRow}>
              <input
                type="text"
                placeholder="Add a task..."
                value={todoInput}
                onChange={(e) => setTodoInput(e.target.value)}
                style={{ ...styles.smallInput, marginBottom: 0 }}
              />
              <button type="submit" style={styles.miniActionBtn}>
                +
              </button>
            </form>

            <div style={styles.todoList}>
              {activeTodos.length === 0 ? (
                <p style={styles.emptyText}>No tasks yet.</p>
              ) : (
                activeTodos.map((item) => (
                  <div key={item.id} style={styles.todoItem}>
                    <span
                      onClick={() => toggleTodo(item.id)}
                      style={{
                        ...styles.todoText,
                        textDecoration: item.done ? 'line-through' : 'none',
                        color: item.done ? '#94a3b8' : '#1e293b',
                      }}
                    >
                      {item.done ? '☑️' : '⬜'} {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTodo(item.id)}
                      style={styles.deleteTodoBtn}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowTodo(!showTodo)}
          style={styles.glassPillBtn}
        >
          📝 Tasks ({activeTodos.filter((t) => !t.done).length})
        </button>
      </div>

      {/* 4. BOTTOM-CENTER DOCK: Quick Links (Opens in New Tab via window.open) */}
      <div style={styles.bottomDock}>
        {QUICK_LINKS.map((link) => (
          <button
            key={link.name}
            type="button"
            onClick={() => window.open(link.url, '_blank', 'noopener,noreferrer')}
            style={styles.dockItem}
            title={`Open ${link.name} in new tab`}
          >
            <span style={styles.dockIcon}>{link.icon}</span>
            <span style={styles.dockLabel}>{link.name}</span>
          </button>
        ))}
      </div>

      {/* 5. BOTTOM-RIGHT WIDGET: 25-Min Focus Timer */}
      <div style={styles.bottomRightWidget}>
        {showTimer && (
          <div style={styles.widgetCard}>
            <div style={styles.widgetHeader}>
              <span style={styles.widgetTitle}>⏱️ Focus Timer</span>
              <button
                type="button"
                onClick={() => setShowTimer(false)}
                style={styles.widgetClose}
              >
                ✕
              </button>
            </div>
            <div style={styles.timerDisplay}>{formatTimer(secondsLeft)}</div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setTimerRunning(!timerRunning)}
                style={{
                  ...styles.miniActionBtn,
                  flex: 1,
                  backgroundColor: timerRunning ? '#eab308' : '#16a34a',
                }}
              >
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(1500);
                }}
                style={{
                  ...styles.miniActionBtn,
                  flex: 1,
                  backgroundColor: '#64748b',
                }}
              >
                Reset
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowTimer(!showTimer)}
          style={styles.glassPillBtn}
        >
          ⏱️ {formatTimer(secondsLeft)}
        </button>
      </div>
    </div>
  );
}

const styles = {
  root: {
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    margin: 0,
    padding: '16px',
    boxSizing: 'border-box',
  },
  bgLayer: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: '#0f172a',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    transition: 'background-image 0.5s ease-in-out, filter 0.3s ease',
    zIndex: 0,
  },
  dimOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    transition: 'background-color 0.2s ease',
    zIndex: 1,
  },
  centerClockBox: {
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
    color: '#ffffff',
    textShadow: '0 4px 20px rgba(0, 0, 0, 0.55)',
    userSelect: 'none',
    pointerEvents: 'none',
  },
  clockTime: {
    fontSize: '68px',
    fontWeight: '700',
    lineHeight: 1,
    letterSpacing: '-1px',
    fontVariantNumeric: 'tabular-nums',
  },
  clockDate: {
    fontSize: '18px',
    fontWeight: '500',
    opacity: 0.9,
    marginTop: '10px',
  },
  greetingText: {
    fontSize: '30px',
    fontWeight: '600',
    marginTop: '14px',
    marginBottom: '8px',
  },
  bioPill: {
    display: 'inline-block',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    backdropFilter: 'blur(8px)',
    padding: '6px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  card: {
    position: 'relative',
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    backdropFilter: 'blur(12px)',
    padding: '20px 35px 30px 35px',
    borderRadius: '14px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
  },
  cardTopBar: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: '6px',
  },
  closeBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '18px',
    color: '#64748b',
    cursor: 'pointer',
    padding: '4px 8px',
  },
  tabContainer: {
    display: 'flex',
    backgroundColor: '#e2e8f0',
    borderRadius: '8px',
    padding: '4px',
    marginBottom: '20px',
  },
  tabBtn: {
    flex: 1,
    padding: '8px',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  heading: {
    margin: '0 0 8px 0',
    color: '#1e293b',
  },
  subtext: {
    color: '#475569',
    fontSize: '14px',
    marginBottom: '20px',
  },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '15px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  passwordWrapper: {
    position: 'relative',
    width: '100%',
  },
  eyeBtn: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '4px',
  },
  primaryBtn: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  switchHint: {
    marginTop: '16px',
    marginBottom: 0,
    fontSize: '13px',
    color: '#475569',
  },
  linkText: {
    color: '#2563eb',
    fontWeight: '600',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  topRightWrapper: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    zIndex: 999,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  profileIconBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(8px)',
    border: '2px solid rgba(255, 255, 255, 0.9)',
    borderRadius: '50%',
    width: '48px',
    height: '48px',
    padding: 0,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.25)',
    overflow: 'hidden',
  },
  avatarCircle: {
    color: '#ffffff',
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: 'bold',
    fontSize: '18px',
  },
  avatarImg: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  dropdownCard: {
    marginTop: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    backdropFilter: 'blur(12px)',
    padding: '18px',
    borderRadius: '14px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
    width: '275px',
    maxHeight: '82vh',
    overflowY: 'auto',
    textAlign: 'left',
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  largeAvatar: {
    color: '#ffffff',
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: 'bold',
    fontSize: '18px',
    flexShrink: 0,
  },
  largeAvatarImgClickable: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
    cursor: 'pointer',
    border: '2px solid #2563eb',
  },
  profileName: {
    margin: 0,
    fontSize: '16px',
    color: '#1e293b',
  },
  statusBadge: {
    fontSize: '12px',
    fontWeight: '600',
    display: 'block',
  },
  viewPhotoHint: {
    fontSize: '11px',
    color: '#2563eb',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '2px',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #e2e8f0',
    margin: '12px 0',
  },
  menuLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#64748b',
    margin: '0 0 8px 0',
    textTransform: 'uppercase',
  },
  inlineRow: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  smallInput: {
    width: '100%',
    padding: '7px 10px',
    marginBottom: '8px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  miniActionBtn: {
    padding: '7px 12px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  removePhotoBtn: {
    width: '100%',
    marginTop: '6px',
    padding: '5px',
    backgroundColor: 'transparent',
    color: '#dc2626',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  presetGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '6px',
    marginBottom: '10px',
  },
  presetThumb: {
    height: '38px',
    borderRadius: '6px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    cursor: 'pointer',
  },
  sliderGroup: {
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  sliderLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '12px',
    color: '#475569',
    fontWeight: '600',
  },
  rangeInput: {
    width: '130px',
    cursor: 'pointer',
  },
  logoutBtn: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  loginMenuBtn: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  registerMenuBtn: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  bottomLeftWidget: {
    position: 'fixed',
    bottom: '20px',
    left: '20px',
    zIndex: 50,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  bottomRightWidget: {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: 50,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  glassPillBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    backdropFilter: 'blur(10px)',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    padding: '10px 16px',
    borderRadius: '24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
  },
  widgetCard: {
    marginBottom: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    padding: '14px',
    borderRadius: '12px',
    width: '250px',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)',
  },
  widgetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  widgetTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#1e293b',
  },
  widgetClose: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    fontSize: '14px',
  },
  todoList: {
    marginTop: '10px',
    maxHeight: '140px',
    overflowY: 'auto',
  },
  todoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '5px 0',
    borderBottom: '1px solid #f1f5f9',
    fontSize: '13px',
  },
  todoText: {
    cursor: 'pointer',
    flex: 1,
  },
  deleteTodoBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    fontSize: '12px',
  },
  emptyText: {
    fontSize: '12px',
    color: '#94a3b8',
    textAlign: 'center',
    margin: '8px 0 0 0',
  },
  timerDisplay: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    margin: '8px 0 12px 0',
    fontVariantNumeric: 'tabular-nums',
  },
  bottomDock: {
    position: 'fixed',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 40,
    display: 'flex',
    gap: '12px',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    backdropFilter: 'blur(12px)',
    padding: '8px 18px',
    borderRadius: '30px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.35)',
  },
  dockItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#ffffff',
    padding: '4px 8px',
    borderRadius: '10px',
    cursor: 'pointer',
  },
  dockIcon: {
    fontSize: '20px',
  },
  dockLabel: {
    fontSize: '10px',
    marginTop: '2px',
    opacity: 0.9,
  },
  lightboxOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(11, 20, 26, 0.94)',
    zIndex: 2000,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxTopBar: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    padding: '16px 24px',
    boxSizing: 'border-box',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  lightboxUserInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  lightboxMiniAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  lightboxUsername: {
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '600',
  },
  lightboxCloseBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#ffffff',
    fontSize: '22px',
    cursor: 'pointer',
    padding: '4px 10px',
  },
  lightboxFullImg: {
    maxWidth: '88vw',
    maxHeight: '80vh',
    borderRadius: '8px',
    objectFit: 'contain',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
  },
  notification: {
    position: 'fixed',
    left: '20px',
    color: '#ffffff',
    padding: '14px 24px',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '15px',
    transition: 'top 0.4s ease-in-out',
    zIndex: 1000,
  },
};