import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import './App.css'
import AdminDashboard from './AdminDashboard'
import Settings from './Settings'
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://surovix-ai-backend.onrender.com'
// =====================================
// SUROVIX AI - STUDENT TOOLS WORKSPACE
// =====================================

function StudentToolsWorkspace({ responseMode, setResponseMode }) {
  const [selectedTool, setSelectedTool] = useState('PDF Summarizer')
  const [input, setInput] = useState('')
  const [language, setLanguage] = useState('Hindi')
  const [extraInstructions, setExtraInstructions] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pdfFile, setPdfFile] = useState(null)
  const [provider, setProvider] = useState('')

  const studentTools = [
    { name: 'PDF Summarizer', icon: '📄', description: 'Summarize PDF documents' },
    { name: 'Notes Maker', icon: '📝', description: 'Create organized study notes' },
    { name: 'Quiz Generator', icon: '❓', description: 'Generate practice quizzes' },
    { name: 'Homework Helper', icon: '📚', description: 'Get step-by-step homework help' },
    { name: 'Math Solver', icon: '🔢', description: 'Solve mathematical problems' },
    { name: 'Language Translator', icon: '🌐', description: 'Translate text into another language' },
    { name: 'Grammar Checker', icon: '✍️', description: 'Improve grammar and writing' },
    { name: 'Flashcard Maker', icon: '🗂️', description: 'Create revision flashcards' },
    { name: 'Study Planner', icon: '📅', description: 'Build a study timetable' },
    { name: 'Presentation Maker', icon: '📊', description: 'Prepare presentation content' },
  ]

  const handleToolChange = (tool) => {
    setSelectedTool(tool)
    setResult('')
    setError('')
    setInput('')
    setPdfFile(null)
    setProvider('')
  }

  const handleGenerate = async (e) => {
    e.preventDefault()

    setError('')
    setResult('')
    setProvider('')

    if (selectedTool === 'PDF Summarizer' && !pdfFile) {
      setError('Please select a PDF file first.')
      return
    }

    if (selectedTool !== 'PDF Summarizer' && !input.trim()) {
      setError('Please enter your topic or content.')
      return
    }

    setLoading(true)

    try {
      let response

      if (selectedTool === 'PDF Summarizer') {
        const formData = new FormData()
        formData.append('pdf', pdfFile)

        response = await fetch(
          `${API_BASE_URL}/api/student-tools/pdf`,
          {
            method: 'POST',
            body: formData,
          }
        )
      } else {
        response = await fetch(
          `${API_BASE_URL}/api/student-tools`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              tool: selectedTool,
              input,
              options: {
                language,
                extraInstructions,
              },
            }),
          }
        )
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.')
      }

      setResult(data.result || '')
      setProvider(data.provider || '')
    } catch (err) {
      setError(err.message || 'Unable to connect to SUROVIX AI.')
    } finally {
      setLoading(false)
    }
  }

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(result)
    } catch {
      setError('Unable to copy. Please select and copy the text manually.')
    }
  }

  return (
    <section className="student-workspace">

      <div className="student-heading">
        <div>
          <span className="student-badge">✦ SUROVIX LEARNING STUDIO</span>
          <h1>Student Tools</h1>
          <p>Everything you need to learn, practice and prepare smarter.</p>
        </div>
      </div>

      <div className="student-tools-grid">
        {studentTools.map((tool) => (
          <button
            type="button"
            key={tool.name}
            className={`student-tool-card ${
              selectedTool === tool.name ? 'selected' : ''
            }`}
            onClick={() => handleToolChange(tool.name)}
          >
            <span className="student-tool-icon">{tool.icon}</span>
            <strong>{tool.name}</strong>
            <small>{tool.description}</small>
          </button>
        ))}
      </div>

      <div className="student-tool-panel">

        <div className="student-panel-heading">
          <div>
            <span>SELECTED TOOL</span>
            <h2>{selectedTool}</h2>
          </div>
          <span className="student-panel-symbol">✧</span>
        </div>

        <form onSubmit={handleGenerate}>

          {selectedTool === 'PDF Summarizer' ? (
            <div className="student-form-group">
              <label>Upload your PDF</label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
              <small>Maximum file size: 10 MB</small>
              {pdfFile && <p>Selected: {pdfFile.name}</p>}
            </div>
          ) : (
            <div className="student-form-group">
              <label>
                {selectedTool === 'Study Planner'
                  ? 'Enter your subjects, exam date and available study time'
                  : selectedTool === 'Math Solver'
                  ? 'Enter your mathematics problem'
                  : selectedTool === 'Presentation Maker'
                  ? 'Enter your presentation topic'
                  : 'Enter your topic or content'}
              </label>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Enter details for ${selectedTool}...`}
                rows="7"
              />
            </div>
          )}

          {selectedTool === 'Language Translator' && (
            <div className="student-form-group">
              <label>Translate into</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option>Hindi</option>
                <option>English</option>
                <option>Gujarati</option>
                <option>French</option>
                <option>Spanish</option>
                <option>German</option>
                <option>Japanese</option>
                <option>Arabic</option>
              </select>
            </div>
          )}

          <div className="student-form-group">
            <div className="student-form-group">
  <label>AI Response Mode</label>

  <select
    value={responseMode}
    onChange={(e) => setResponseMode(e.target.value)}
  >
    <option value="Fast">⚡ Fast Mode</option>
    <option value="Balanced">⚖️ Balanced Mode</option>
    <option value="Deep Think">🧠 Deep Think Mode</option>
  </select>
</div>
            <label>Additional instructions (optional)</label>
            <input
              type="text"
              value={extraInstructions}
              onChange={(e) => setExtraInstructions(e.target.value)}
              placeholder="Example: Explain in simple language..."
            />
          </div>

          <button
            type="submit"
            className="student-generate-btn"
            disabled={loading}
          >
            {loading ? 'Generating...' : '✦ Generate with SUROVIX AI'}
          </button>

        </form>

        {error && (
          <div className="student-error">
            {error}
          </div>
        )}

        {result && (
          <div className="student-result">
            <div className="student-result-heading">
              <h3>✦ Your Result</h3>
              <button type="button" onClick={copyResult}>
                Copy Result
              </button>
            </div>

            <div className="student-result-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {result}
              </ReactMarkdown>
            </div>

            
          </div>
        )}

      </div>

    </section>
  )
}
function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)
const [isInstalled, setIsInstalled] = useState(false)
const [showInstallHelp, setShowInstallHelp] = useState(false)

useEffect(() => {
  const handleBeforeInstall = (event) => {
    event.preventDefault()
    setInstallPrompt(event)
  }

  const handleInstalled = () => {
    setIsInstalled(true)
    setInstallPrompt(null)
  }

  window.addEventListener('beforeinstallprompt', handleBeforeInstall)
  window.addEventListener('appinstalled', handleInstalled)

  return () => {
    window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
    window.removeEventListener('appinstalled', handleInstalled)
  }
}, [])

const handleInstallApp = async () => {
  if (!installPrompt) {
    setShowInstallHelp(true)
    return
  }

  installPrompt.prompt()

  const { outcome } = await installPrompt.userChoice

  if (outcome === 'accepted') {
    setIsInstalled(true)
  }

  setInstallPrompt(null)
}

  // SUROVIX AI VISITOR TRACKING
  useEffect(() => {
    let sessionId = localStorage.getItem('surovix-session-id')

    if (!sessionId) {
      sessionId = crypto.randomUUID()
      localStorage.setItem('surovix-session-id', sessionId)
    }

    if (sessionStorage.getItem('surovix-visit-tracked')) return

    sessionStorage.setItem('surovix-visit-tracked', 'yes')

    const params = new URLSearchParams(window.location.search)
    const source =
      params.get('utm_source') || document.referrer || 'Direct'

    fetch(`${API_BASE_URL}/api/analytics/visit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sessionId, source })
    })
      .then(response => {
        if (!response.ok) throw new Error('Tracking failed')
      })
      .catch(error => {
        sessionStorage.removeItem('surovix-visit-tracked')
        console.error('Visitor tracking error:', error)
      })
  }, [])

  const [globalResponseMode, setGlobalResponseMode] = useState('Fast')
  const [theme, setTheme] = useState(() => {
  return localStorage.getItem('surovix-theme') || 'dark'
})

useEffect(() => {
  localStorage.setItem('surovix-theme', theme)
}, [theme])
  const [activePage, setActivePage] = useState('Home')
  const [prompt, setPrompt] = useState('')
  const [selectedToolName, setSelectedToolName] = useState('AI Chat')
const [isLoading, setIsLoading] = useState(false)
const [abortController, setAbortController] = useState(null)
  // Load saved chats from browser
  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('surovix-chats')) || []
    } catch {
      return []
    }
  })

  const [activeChatId, setActiveChatId] = useState(null)
const [historySearch, setHistorySearch] = useState('')
  // Save chats automatically
  useEffect(() => {
    localStorage.setItem('surovix-chats', JSON.stringify(chats))
  }, [chats])

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  )

  const menuItems = [
    { name: 'Home', icon: '⌂' },
    { name: 'AI Chat', icon: '✧' },
    { name: 'Student Tools', icon: '🎓' },
    { name: 'Professional Tools', icon: '💼' },
    { name: 'Creative Studio', icon: '🎨' },
    { name: 'Business Tools', icon: '📊' },
  ]

  const tools = [
    {
      icon: '✧',
      name: 'AI Chat',
      description: 'Ask anything and get intelligent answers.',
      category: 'AI ASSISTANT',
    },
    {
      icon: '📄',
      name: 'PDF Summarizer',
      description: 'Understand long documents in less time.',
      category: 'STUDENT TOOLS',
    },
    {
      icon: '📝',
      name: 'Notes Maker',
      description: 'Turn your topics into organized notes.',
      category: 'STUDENT TOOLS',
    },
    {
      icon: '💼',
      name: 'Resume Builder',
      description: 'Create a professional resume with AI.',
      category: 'PROFESSIONAL',
    },
    {
      icon: '🎨',
      name: 'Image Generator',
      description: 'Bring your creative ideas to life.',
      category: 'CREATIVE STUDIO',
    },
    {
      icon: '📊',
      name: 'Excel Assistant',
      description: 'Get help with formulas and data.',
      category: 'BUSINESS TOOLS',
    },
  ]

  // Create a new chat
  const createNewChat = () => {
    const newChat = {
  id: Date.now().toString(),
  title: 'New Chat',
  createdAt: new Date().toISOString(),
  messages: [],
}

    setChats((previous) => [newChat, ...previous])
    setActiveChatId(newChat.id)
    setActivePage('AI Chat')
    setPrompt('')
  }

  // Open an old chat
  const openChat = (id) => {
    setActiveChatId(id)
    setActivePage('AI Chat')
    setPrompt('')
  }
const deleteChat = (id) => {
  setChats((previous) =>
    previous.filter((chat) => chat.id !== id)
  )

  if (activeChatId === id) {
    setActiveChatId(null)
  }
}

  // Send message
  const handleSubmit = async (e) => {
  e.preventDefault()

  if (!prompt.trim() || isLoading) return

  const userMessage = prompt.trim()
  let chatId = activeChatId

  if (!chatId) {
    chatId = Date.now().toString()
    setActiveChatId(chatId)
  }

  setPrompt('')
  setActivePage('AI Chat')
setIsLoading(true)
  // Add user message
  setChats((previous) => {
    const existingChat = previous.find(
      (chat) => chat.id === chatId
    )

    if (existingChat) {
      return previous.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title:
                chat.title === 'New Chat'
                  ? userMessage.slice(0, 30)
                  : chat.title,
              messages: [
                ...chat.messages,
                { role: 'user', text: userMessage },
              ],
            }
          : chat
      )
    }

    return [
      {
        id: chatId,
        title: userMessage.slice(0, 30),
        messages: [
          { role: 'user', text: userMessage },
        ],
      },
      ...previous,
    ]
  })

  // Connect with Gemini
  try {
    const controller = new AbortController()
setAbortController(controller)
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
  message: userMessage,
  mode: globalResponseMode,
  toolName: selectedToolName,
  history: [
    ...(activeChat?.messages || []),
    { role: 'user', text: userMessage },
  ],
}),
  signal: controller.signal,
})

if (!response.ok) {
  const errorData = await response.json()
  throw new Error(errorData.error || 'AI request failed')
}

let data

if (response.headers.get('content-type')?.includes('text/plain')) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let reply = ''

setChats((previous) =>
  previous.map((chat) =>
    chat.id === chatId
      ? {
          ...chat,
          messages: [
            ...chat.messages,
            { role: 'assistant', text: '' },
          ],
        }
      : chat
  )
)

while (true) {
  const { value, done } = await reader.read()
  if (done) break

  reply += decoder.decode(value, { stream: true })

  setChats((previous) =>
    previous.map((chat) =>
      chat.id === chatId
        ? {
            ...chat,
            messages: chat.messages.map((message, index) =>
              index === chat.messages.length - 1
                ? { ...message, text: reply }
                : message
            ),
          }
        : chat
    )
  )
}

reply += decoder.decode()
data = { reply }
} else {
  data = await response.json()
}
    
    if (!response.headers.get('content-type')?.includes('text/plain')) {
  setChats((previous) =>
    previous.map((chat) =>
      chat.id === chatId
        ? {
            ...chat,
            messages: [
              ...chat.messages,
              {
                role: 'assistant',
                text: data.reply,
              },
            ],
          }
        : chat
    )
  )
}

  } catch (error) {
  if (error.name === 'AbortError') {
    console.log('Generation stopped by user.')
  } else {
    console.error('Chat Error:', error)

    setChats((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  role: 'assistant',
                  text: 'Sorry, something went wrong. Please try again.',
                },
              ],
            }
          : chat
      )
    )
  }
} finally {
  setIsLoading(false)
  setAbortController(null)
}
  }
  // Stop AI generation
const handleStop = () => {
  if (abortController) {
    abortController.abort()
  }
}
// PRIVATE ADMIN DASHBOARD
if (window.location.pathname === '/admin') {
  return <AdminDashboard />
}
  return (
    <div className={`dashboard ${theme === 'light' ? 'light-theme' : ''}`}>

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>

        <div className="brand">
          SUROVIX <span>AI</span>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => {
  setActivePage(item.name)
  setMobileMenuOpen(false)
}}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        {/* CHAT HISTORY */}
        <div className="chat-history">

          <div className="sidebar-label">CHAT HISTORY</div>

          <button
            className="new-chat-sidebar"
            onClick={createNewChat}
          >
            + New Chat
          </button>
<input
  type="text"
  className="history-search"
  placeholder="Search chats..."
  value={historySearch}
  onChange={(e) => setHistorySearch(e.target.value)}
/>
          <div className="history-list">
            {historySearch.trim() &&
  chats.filter((chat) =>
    chat.title.toLowerCase().includes(historySearch.toLowerCase())
  ).length === 0 && (
    <p className="no-chats-found">No chats found.</p>
  )}
  {chats
  .filter((chat) =>
    chat.title.toLowerCase().includes(historySearch.toLowerCase())
  )
  .map((chat) => (
    <div className="history-row" key={chat.id}>

      <button
        className={`history-item ${
          activeChatId === chat.id ? 'selected' : ''
        }`}
        onClick={() => openChat(chat.id)}
      >
        <span>✧</span>
        {chat.title}
{chat.createdAt && (
  <small className="chat-date">
    {new Date(chat.createdAt).toLocaleString('en-IN', {
  dateStyle: 'short',
  timeStyle: 'short',
})}
  </small>
)}
      </button>

      <button
  className="rename-chat-btn"
  onClick={() => {
    const newTitle = window.prompt('Enter new chat name:', chat.title)

    if (newTitle && newTitle.trim()) {
      setChats((previous) =>
        previous.map((item) =>
          item.id === chat.id
            ? { ...item, title: newTitle.trim() }
            : item
        )
      )
    }
  }}
  title="Rename Chat"
>
  ✏️
</button>

<button
  className="delete-chat-btn"
  onClick={() => deleteChat(chat.id)}
  title="Delete Chat"
>
  🗑️
</button>

    </div>
  ))}
</div>

        </div>

        {/* SETTINGS AND PROFILE */}
        <div className="sidebar-bottom">

          <button
            className={`menu-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={() => {
  setActivePage('Settings')
  setMobileMenuOpen(false)
}}
          >
            <span>⚙</span>
            Settings
          </button>

          <div className="profile">
            <div className="profile-avatar">S</div>
            <div>
              <h4>My Account</h4>
              <p>Free Plan</p>
            </div>
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <button
  className="mobile-menu-toggle"
  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
  aria-label="Toggle menu"
>
  ☰
</button>
          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="topbar-right">
  <select
    value={globalResponseMode}
    onChange={(e) => setGlobalResponseMode(e.target.value)}
    className="global-mode-select"
    aria-label="AI Response Mode"
  >
    <option value="Fast">⚡ Fast</option>
    <option value="Balanced">⚖️ Balanced</option>
    <option value="Deep Think">🧠 Deep Think</option>
  </select>

  <span className="status-dot"></span>
  <span>AI Workspace</span>
  <div className="top-avatar">S</div>
</div>
        </header>

        {/* HOME PAGE */}
        {activePage === 'Home' && (
          <section className="home-content">

            <div className="welcome-section">
              <div className="welcome-badge">
                ✦ YOUR INTELLIGENT WORKSPACE
              </div>

              <h1>
                Welcome to <span>SUROVIX AI</span>
              </h1>

              <p>
                One platform. Every possibility.
                <br />
                What would you like to create today?
              </p>
            </div>

<div className="install-app-section">
  {isInstalled ? (
    <p className="install-success">
      ✓ SUROVIX AI is installed on this device.
    </p>
  ) : (
    <button
      type="button"
      className="install-app-btn"
      onClick={handleInstallApp}
    >
      ↓ Install SUROVIX AI
    </button>
  )}

  {showInstallHelp && (
    <div className="install-help">
      <p><strong>Install SUROVIX AI</strong></p>
      <p>
        Android / Desktop: Open your browser menu and select
        "Install app" or "Add to Home Screen".
      </p>
      <p>
        iPhone: Open this website in Safari, tap the Share icon,
        then select "Add to Home Screen".
      </p>
      <button
        type="button"
        onClick={() => setShowInstallHelp(false)}
      >
        Got it
      </button>
    </div>
  )}
</div>

<form className="ai-search" onSubmit={handleSubmit}>
              <span className="search-icon">✧</span>

              <input
                type="text"
                placeholder="Ask anything or describe what you want to do..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />

              <button
  type="submit"
  className={isLoading ? 'loading-send' : ''}
  disabled={isLoading || !prompt.trim()}
>
  {isLoading ? '...' : '↑'}
</button>
            </form>

            <div className="section-heading">
              <div>
                <h2>Explore AI Tools</h2>
                <p>Everything you need, all in one place.</p>
              </div>
              <span className="view-label">6 TOOLS</span>
            </div>

            <div className="tools-grid">
              {tools.map((tool) => (
                <button
                  className="tool-card"
                  key={tool.name}
                  onClick={() => setActivePage(tool.name)}
                >
                  <div className="tool-icon">{tool.icon}</div>
                  <span className="tool-category">{tool.category}</span>
                  <h3>{tool.name}</h3>
                  <p>{tool.description}</p>
                  <span className="tool-arrow">↗</span>
                </button>
              ))}
            </div>

            <div className="bottom-banner">
              <div>
                <span>✦ THE FUTURE STARTS HERE</span>
                <h2>Think bigger. Create smarter.</h2>
                <p>Your ideas deserve powerful tools.</p>
              </div>
              <div className="banner-symbol">✧</div>
            </div>

          </section>
        )}

        {/* AI CHAT PAGE */}
        {activePage === 'AI Chat' && (
          <section className="chat-page">

            <div className="chat-heading">
              <div>
                <h1>SUROVIX AI Chat ✦</h1>
                <p>Your intelligent workspace starts here.</p>
              </div>

              <button
                className="new-chat-btn"
                onClick={createNewChat}
              >
                + New Chat
              </button>
            </div>

            <div className="chat-messages">

              {!activeChat?.messages.length && (
                <div className="chat-welcome">
                  <div className="chat-welcome-icon">✧</div>
                  <h2>How can I help you today?</h2>
                  <p>
                    Ask a question, explore an idea or start something new.
                  </p>
                </div>
              )}

              {activeChat?.messages.map((message, index) => (
                <div
                  key={index}
                  className={`chat-message ${message.role}`}
                >
                  <div className="message-avatar">
                    {message.role === 'user' ? 'S' : '✧'}
                  </div>

                  <div className="message-content">
                    <strong>
                      {message.role === 'user' ? 'You' : 'SUROVIX AI'}
                    </strong>
                    {message.role === 'assistant' ? (
  <div className="markdown-content">
    <ReactMarkdown
  remarkPlugins={[remarkGfm, remarkMath]}
  rehypePlugins={[rehypeKatex]}
>
  {message.text}
</ReactMarkdown>
  </div>
) : (
  <p>{message.text}</p>
)}
                  </div>
                </div>
              ))}
{isLoading && (
  <div className="chat-message assistant">
    <div className="message-avatar">✧</div>
    <div className="message-content">
      <strong>SUROVIX AI</strong>
      <p>SUROVIX AI is thinking...</p>
    </div>
  </div>
)}

            </div>

            <form className="chat-input-box" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Message SUROVIX AI..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />

              {isLoading ? (
  <button type="button" className="loading-send" onClick={handleStop}>
    ■
  </button>
) : (
  <button type="submit">↑</button>
)}
            </form>

            <p className="chat-disclaimer">
  AI-powered by SUROVIX AI.
</p>

          </section>
        )}
{/* STUDENT TOOLS PAGE */}
{activePage === 'Student Tools' && (
  <>
    <StudentToolsWorkspace
      responseMode={globalResponseMode}
      setResponseMode={setGlobalResponseMode}
    />

    <button
      className="back-home"   
      onClick={() => setActivePage('Home')}
    >
      ← Back to Home
    </button>
  </>
)}
        {/* PROFESSIONAL TOOLS PAGE */}
{activePage === 'Professional Tools' && (
  <section className="home-content">
    <div className="welcome-section">
      <div className="welcome-badge">
        💼 PROFESSIONAL WORKSPACE
      </div>

      <h1>Professional <span>Tools</span></h1>

      <p>
        Smart AI tools to build your career and improve
        your professional skills.
      </p>
    </div>

    <div className="section-heading">
      <div>
        <h2>Explore Professional Tools</h2>
        <p>Choose a tool to get started.</p>
      </div>
      <span className="view-label">6 TOOLS</span>
    </div>

    <div className="tools-grid">

      {[
        {
          icon: '📄',
          name: 'Resume Builder',
          description: 'Create a professional resume.',
          prompt: 'Help me create a professional resume. Ask me for my education, skills, experience and achievements one by one.'
        },
        {
          icon: '✉️',
          name: 'Cover Letter Generator',
          description: 'Create job-specific cover letters.',
          prompt: 'Help me write a professional job cover letter. Ask me for the job role and company details.'
        },
        {
          icon: '🎤',
          name: 'Interview Preparation',
          description: 'Practice interview questions and answers.',
          prompt: 'Act as an interviewer and help me prepare for a professional job interview. Ask one question at a time.'
        },
        {
          icon: '🔗',
          name: 'LinkedIn Profile Optimizer',
          description: 'Improve your LinkedIn profile.',
          prompt: 'Help me improve my LinkedIn profile headline, About section and professional experience.'
        },
        {
          icon: '📧',
          name: 'Professional Email Writer',
          description: 'Write clear and professional emails.',
          prompt: 'Help me write a professional email. Ask me about the recipient, purpose and tone.'
        },
        {
          icon: '🔍',
          name: 'Job Description Analyzer',
          description: 'Understand job requirements and skills.',
          prompt: 'Help me analyze a job description. Identify required skills, qualifications and responsibilities.'
        }
      ].map((tool) => (
        <button
          className="tool-card"
          key={tool.name}
          onClick={() => {
  setSelectedToolName(tool.name)
  setPrompt(tool.prompt)
  setActivePage('AI Chat')
}}
        >
          <div className="tool-icon">{tool.icon}</div>
          <span className="tool-category">PROFESSIONAL</span>
          <h3>{tool.name}</h3>
          <p>{tool.description}</p>
          <span className="tool-arrow">↗</span>
        </button>
      ))}

    </div>

    <button
      className="back-home"
      onClick={() => setActivePage('Home')}
    >
      ← Back to Home
    </button>
  </section>
)}

{/* CREATIVE STUDIO PAGE */}
{activePage === 'Creative Studio' && (
  <section className="home-content">
    <div className="welcome-section">
      <div className="welcome-badge">
        🎨 CREATIVE WORKSPACE
      </div>

      <h1>Creative <span>Studio</span></h1>

      <p>
        Create engaging content, explore ideas and
        bring your creativity to life with AI.
      </p>
    </div>

    <div className="section-heading">
      <div>
        <h2>Explore Creative Tools</h2>
        <p>Choose a tool and start creating.</p>
      </div>
      <span className="view-label">6 TOOLS</span>
    </div>

    <div className="tools-grid">
      {[
        {
          icon: '🖼️',
          name: 'Image Prompt Generator',
          description: 'Create detailed prompts for AI images.',
          prompt: 'Help me create a detailed and creative AI image generation prompt. Ask me what image I want to create.'
        },
        {
          icon: '✨',
          name: 'Logo Idea Generator',
          description: 'Generate unique logo concepts.',
          prompt: 'Help me develop creative logo concepts. Ask me about my brand name, industry and preferred style.'
        },
        {
          icon: '📱',
          name: 'Social Media Post Creator',
          description: 'Create engaging social media posts.',
          prompt: 'Help me create an engaging social media post. Ask me about the platform, topic and target audience.'
        },
        {
          icon: '#️⃣',
          name: 'Caption & Hashtag Generator',
          description: 'Generate catchy captions and hashtags.',
          prompt: 'Generate creative captions and relevant hashtags for my social media content. Ask me about the topic and platform.'
        },
        {
          icon: '🎬',
          name: 'Script & Story Writer',
          description: 'Create stories and video scripts.',
          prompt: 'Help me write an interesting story or video script. Ask me about the topic, format and desired length.'
        },
        {
          icon: '📢',
          name: 'Ad Copy Generator',
          description: 'Write creative advertising content.',
          prompt: 'Help me create persuasive advertising copy for a product or service. Ask me about the product and target audience.'
        }
      ].map((tool) => (
        <button
          className="tool-card"
          key={tool.name}
          onClick={() => {
  setSelectedToolName(tool.name)
  setPrompt(tool.prompt)
  setActivePage('AI Chat')
}}
        >
          <div className="tool-icon">{tool.icon}</div>
          <span className="tool-category">CREATIVE</span>
          <h3>{tool.name}</h3>
          <p>{tool.description}</p>
          <span className="tool-arrow">↗</span>
        </button>
      ))}
    </div>

    <button
      className="back-home"
      onClick={() => setActivePage('Home')}
    >
      ← Back to Home
    </button>
  </section>
)}

{/* BUSINESS TOOLS PAGE */}
{activePage === 'Business Tools' && (
  <section className="home-content">
    <div className="welcome-section">
      <div className="welcome-badge">
        📊 BUSINESS WORKSPACE
      </div>

      <h1>Business <span>Tools</span></h1>

      <p>
        Smart AI tools to plan, analyze and grow your business.
      </p>
    </div>

    <div className="section-heading">
      <div>
        <h2>Explore Business Tools</h2>
        <p>Choose a tool to grow your business.</p>
      </div>
      <span className="view-label">6 TOOLS</span>
    </div>

    <div className="tools-grid">
      {[
        {
          icon: '📋',
          name: 'Business Plan Generator',
          description: 'Create a structured business plan.',
          prompt: 'Help me create a detailed business plan. Ask me about my business idea, target market, products, investment and goals one by one.'
        },
        {
          icon: '⚖️',
          name: 'SWOT Analysis',
          description: 'Analyze strengths, weaknesses and opportunities.',
          prompt: 'Help me prepare a detailed SWOT analysis for my business. Ask me about my business and industry first.'
        },
        {
          icon: '📢',
          name: 'Marketing Strategy Generator',
          description: 'Build an effective marketing strategy.',
          prompt: 'Help me create a practical marketing strategy. Ask me about my product, target customers, budget and business goals.'
        },
        {
          icon: '💡',
          name: 'Business Name Generator',
          description: 'Discover creative business names.',
          prompt: 'Suggest unique and memorable business names. Ask me about my business category, audience and preferred naming style.'
        },
        {
          icon: '📈',
          name: 'Financial Report Assistant',
          description: 'Understand and prepare financial reports.',
          prompt: 'Act as a financial report assistant. Help me understand and prepare financial reports. Ask me what report or financial data I want to work with.'
        },
        {
          icon: '🧾',
          name: 'Invoice Description Generator',
          description: 'Write clear invoice item descriptions.',
          prompt: 'Help me write professional invoice descriptions for products or services. Ask me about the item, quantity and purpose. Do not invent prices or tax rates.'
        }
      ].map((tool) => (
        <button
          className="tool-card"
          key={tool.name}
          onClick={() => {
  setSelectedToolName(tool.name)
  setPrompt(tool.prompt)
  setActivePage('AI Chat')
}}
        >
          <div className="tool-icon">{tool.icon}</div>
          <span className="tool-category">BUSINESS</span>
          <h3>{tool.name}</h3>
          <p>{tool.description}</p>
          <span className="tool-arrow">↗</span>
        </button>
      ))}
    </div>

    <button
      className="back-home"
      onClick={() => setActivePage('Home')}
    >
      ← Back to Home
    </button>
  </section>
)}

{/* SETTINGS PAGE */}
{activePage === 'Settings' && (
  <Settings
    responseMode={globalResponseMode}
    setResponseMode={setGlobalResponseMode}
    theme={theme}
    setTheme={setTheme}
    chats={chats}
    setChats={setChats}
    setActiveChatId={setActiveChatId}
  />
)}

{/* OTHER PAGES */}
{activePage !== 'Home' &&
 activePage !== 'AI Chat' &&
 activePage !== 'Professional Tools' &&
 activePage !== 'Creative Studio' &&
 activePage !== 'Business Tools' &&
 activePage !== 'Student Tools' &&
 activePage !== 'Settings' && (
  <section className="page-placeholder">
    <div className="placeholder-icon">✧</div>
    <h1>{activePage}</h1>
    <p>Your {activePage} workspace is coming soon.</p>
    <button
      className="back-home"
      onClick={() => setActivePage('Home')}
    >
      ← Back to Home
    </button>
  </section>
)}
      </main>
    </div>
  )
}

export default App