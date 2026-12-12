
import React from 'react'

function Settings({
  responseMode,
  setResponseMode,
  theme,
  setTheme,
  chats,
  setChats,
  setActiveChatId,
}) {
  const clearChatHistory = () => {
    const confirmClear = window.confirm(
      'Are you sure you want to delete all chat history? This cannot be undone.'
    )

    if (!confirmClear) return

    setChats([])
    setActiveChatId(null)
    localStorage.removeItem('surovix-chats')

    alert('All chat history has been cleared.')
  }

  return (
    <section className="settings-page">

      <div className="settings-heading">
        <span className="settings-badge">⚙ PERSONALIZE YOUR WORKSPACE</span>
        <h1>Settings</h1>
        <p>Manage your preferences and customize SUROVIX AI.</p>
      </div>

      {/* PROFILE */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon">👤</span>
          <div>
            <h2>My Profile</h2>
            <p>Your current workspace information.</p>
          </div>
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">S</div>
          <div>
            <h3>SUROVIX AI User</h3>
            <p>Free Plan</p>
            <small>Personal workspace</small>
          </div>
        </div>

        <p className="settings-note">
          Profile editing and account login will be available
          when user accounts are introduced.
        </p>
      </div>

      {/* AI PREFERENCES */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon">🧠</span>
          <div>
            <h2>AI Preferences</h2>
            <p>Choose your default AI response mode.</p>
          </div>
        </div>

        <label className="settings-label">Default Response Mode</label>

        <select
          className="settings-select"
          value={responseMode}
          onChange={(e) => setResponseMode(e.target.value)}
        >
          <option value="Fast">⚡ Fast — Quick responses</option>
          <option value="Balanced">⚖️ Balanced — Quality and speed</option>
          <option value="Deep Think">🧠 Deep Think — Detailed reasoning</option>
        </select>

        <p className="settings-note">
          This preference also updates the AI response mode
          used in your workspace.
        </p>
      </div>

      {/* APPEARANCE */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon">🎨</span>
          <div>
            <h2>Appearance</h2>
            <p>Choose how SUROVIX AI looks.</p>
          </div>
        </div>

        <div className="settings-theme-options">

          <button
            type="button"
            className={`theme-option ${theme === 'dark' ? 'selected' : ''}`}
            onClick={() => setTheme('dark')}
          >
            <span className="theme-preview dark-preview">🌙</span>
            <strong>Dark Mode</strong>
            <small>Dark workspace</small>
            {theme === 'dark' && <span className="theme-check">✓ Selected</span>}
          </button>

          <button
            type="button"
            className={`theme-option ${theme === 'light' ? 'selected' : ''}`}
            onClick={() => setTheme('light')}
          >
            <span className="theme-preview light-preview">☀️</span>
            <strong>Light Mode</strong>
            <small>Bright workspace</small>
            {theme === 'light' && <span className="theme-check">✓ Selected</span>}
          </button>

        </div>
      </div>

      {/* CHAT HISTORY */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon">💬</span>
          <div>
            <h2>Chat Preferences</h2>
            <p>Manage your saved conversations.</p>
          </div>
        </div>

        <div className="settings-info-row">
          <div>
            <strong>Saved Conversations</strong>
            <p>Your chats are saved in this browser.</p>
          </div>
          <span className="settings-count">{chats.length}</span>
        </div>

        <button
          type="button"
          className="settings-danger-btn"
          onClick={clearChatHistory}
          disabled={chats.length === 0}
        >
          🗑️ Clear All Chat History
        </button>

        <p className="settings-note">
          Clearing history permanently removes saved chats
          from this browser.
        </p>
      </div>

      {/* ABOUT */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon">✦</span>
          <div>
            <h2>About SUROVIX AI</h2>
            <p>One Platform. Every Possibility.</p>
          </div>
        </div>

        <div className="settings-info-row">
          <span>Application</span>
          <strong>SUROVIX AI</strong>
        </div>

        <div className="settings-info-row">
          <span>Version</span>
          <strong>1.0.0</strong>
        </div>

        <div className="settings-info-row">
          <span>Plan</span>
          <strong>Free</strong>
        </div>

        <p className="settings-about-text">
          Your intelligent workspace for learning,
          productivity, creativity and business.
        </p>
      </div>

      <p className="settings-footer">
        © 2026 SUROVIX AI · One Platform. Every Possibility.
      </p>

    </section>
  )
}

export default Settings
