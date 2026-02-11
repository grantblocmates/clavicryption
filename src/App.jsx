import { useState, useEffect, useRef, useCallback } from 'react'

const API_URL = 'https://ebqjxujpnwkclmldtpib.supabase.co/functions/v1/translate'
const MAX_CHARS = 500

const ENCODE_EXAMPLES = [
  'I saw a really attractive guy at the gym and felt insecure about my body',
  'My friend is trying too hard to impress girls at the club',
  "He's average looking but has great confidence and personality",
  "She rejected him because he's short and has a weak jawline",
  'I started working out and taking better care of my skin',
]

const DECODE_EXAMPLES = [
  'Clavicular was mid jestergooning when a group of Foids came and spiked his Cortisol levels',
  'This gymcel got BRUTALLY frame mogged by a PSL 8 TERA CHAD at the club while trying to SMV chadfishing',
  "He's a PSL 5 normie but his AURA is DEEPLOCKED and cortisol-stabilized which ORBITMOGS most Chadlites",
  'The fratfraud leader went full UV Dodgemaxxing and Weightcopemaxxing inflating FAKE STATS to protect FRAME after being SKULLMOGGED',
]

const FLOATING_TERMS = [
  'MOGGED', 'LOOKSMAXXING', 'PSL', 'CHAD', 'COPE', 'BLACKPILL',
  'GYMCEL', 'AURA', 'MEWING', 'FRAMECEL', 'CORTISOL', 'ASCEND',
  'HYPERGAMY', 'NORMIE', 'GOONING', 'SKULLMOG', 'BONEPILL',
  'THUGMAXX', 'STACY', 'SIGMA', 'LIFEFUEL', 'SUIFUEL',
  'HUNTER EYES', 'SMV', 'CANTHAL TILT', 'HARDMAXX',
]

function FloatingTerms() {
  const [terms, setTerms] = useState([])

  useEffect(() => {
    const generated = FLOATING_TERMS.map((text, i) => ({
      id: i,
      text,
      left: `${Math.random() * 95}%`,
      duration: `${20 + Math.random() * 30}s`,
      delay: `${Math.random() * 20}s`,
    }))
    setTerms(generated)
  }, [])

  return (
    <div className="floating-terms">
      {terms.map(t => (
        <span
          key={t.id}
          className="floating-term"
          style={{
            left: t.left,
            animationDuration: t.duration,
            animationDelay: t.delay,
          }}
        >
          {t.text}
        </span>
      ))}
    </div>
  )
}

function App() {
  const [mode, setMode] = useState('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [remaining, setRemaining] = useState(null)
  const [limit, setLimit] = useState(15)
  const [boosts, setBoosts] = useState([])
  const [copied, setCopied] = useState(false)
  const [showExamples, setShowExamples] = useState(true)
  const [sessionTranslations, setSessionTranslations] = useState(0)
  const [boostPending, setBoostPending] = useState({})
  const [boostTimers, setBoostTimers] = useState({})
  const textareaRef = useRef(null)

  const examples = mode === 'encode' ? ENCODE_EXAMPLES : DECODE_EXAMPLES

  // Fetch status on page load
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_URL}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (res.ok) {
          const data = await res.json()
          setRemaining(data.remaining)
          setLimit(data.limit)
          setBoosts(data.boosts || [])
        }
      } catch {
        // Silent fail on status check
      }
    }
    fetchStatus()
  }, [])

  const handleModeSwitch = useCallback((newMode) => {
    if (newMode === mode) return
    setMode(newMode)
    setInput('')
    setOutput('')
    setError('')
    setShowExamples(true)
  }, [mode])

  const handleTranslate = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed) return

    setLoading(true)
    setError('')
    setOutput('')

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, mode }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Translation failed. COPE.')
        if (data.remaining !== undefined) setRemaining(data.remaining)
        if (data.limit !== undefined) setLimit(data.limit)
        if (data.boosts) setBoosts(data.boosts)
        return
      }

      setOutput(data.translation)
      setSessionTranslations(prev => prev + 1)
      if (data.remaining !== undefined) setRemaining(data.remaining)
      if (data.limit !== undefined) setLimit(data.limit)
      if (data.boosts) setBoosts(data.boosts)
    } catch {
      setError('Network error. You have been DISCONNECTION-MOGGED.')
    } finally {
      setLoading(false)
    }
  }, [input, mode])

  const handleCopy = useCallback(async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API may not be available
    }
  }, [output])

  const getShareText = useCallback(() => {
    if (mode === 'encode') {
      const snippet = output.length > 100 ? output.slice(0, 100) + '...' : output
      return `🔓 CLAVICRYPTED:\n\n"${snippet}"\n\nTranslate yours 👇\njestermaxxing.xyz`
    } else {
      const inputSnippet = input.length > 100 ? input.slice(0, 100) + '...' : input
      const outputSnippet = output.length > 100 ? output.slice(0, 100) + '...' : output
      return `🔑 DECRYPTED:\n\n"${inputSnippet}" means:\n\n"${outputSnippet}"\n\njestermaxxing.xyz`
    }
  }, [mode, input, output])

  const handleShare = useCallback(() => {
    const text = getShareText()
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }, [getShareText])

  const handleExampleClick = useCallback((text) => {
    setInput(text)
    setError('')
    setOutput('')
    setShowExamples(false)
    textareaRef.current?.focus()
  }, [])

  const handleInputChange = useCallback((e) => {
    const val = e.target.value
    if (val.length <= MAX_CHARS) {
      setInput(val)
    }
  }, [])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleTranslate()
    }
  }, [handleTranslate])

  const handleBoostOpen = useCallback((boostType, url) => {
    window.open(url, '_blank')
    setBoostTimers(prev => ({ ...prev, [boostType]: true }))
    setTimeout(() => {
      setBoostPending(prev => ({ ...prev, [boostType]: true }))
      setBoostTimers(prev => ({ ...prev, [boostType]: false }))
    }, 3000)
  }, [])

  const handleBoostConfirm = useCallback(async (boostType) => {
    try {
      const res = await fetch(`${API_URL}/boost`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ boost_type: boostType }),
      })
      const data = await res.json()
      if (res.ok) {
        setLimit(data.limit)
        setBoosts(data.boosts || [])
        setRemaining(prev => prev !== null ? prev + (data.bonus || 0) : null)
        setBoostPending(prev => ({ ...prev, [boostType]: false }))
      } else {
        setError(data.error || 'Boost failed. COPE.')
      }
    } catch {
      setError('Network error claiming boost.')
    }
  }, [])

  const handleShareBoost = useCallback(() => {
    handleShare()
    handleBoostConfirm('twitter_share')
  }, [handleShare, handleBoostConfirm])

  const isBoostClaimed = (type) => boosts.includes(type)
  const showUnlockSection = sessionTranslations >= 1 && remaining !== null && remaining === 0
  const charWarning = input.length > MAX_CHARS * 0.9

  return (
    <>
      <FloatingTerms />

      <div className="app">
        {/* Header */}
        <header className="header">
          <h1 className="title">CLAVICRYPTION</h1>
          <p className="subtitle">Looksmaxxing Language Translator</p>
          <div className="psl-badge">PSL CERTIFIED DECODER v1.0</div>
        </header>

        {/* Mode Toggle */}
        <div className="mode-toggle">
          <button
            className={`mode-btn ${mode === 'encode' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('encode')}
          >
            ENCODE
          </button>
          <button
            className={`mode-btn ${mode === 'decode' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('decode')}
          >
            DECODE
          </button>
        </div>

        {/* Input */}
        <div className="input-section">
          <div className="textarea-wrapper">
            <textarea
              ref={textareaRef}
              className="textarea"
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={
                mode === 'encode'
                  ? 'Type normal English to encrypt into looksmaxxing slang...'
                  : 'Paste looksmaxxing slang to decode into English...'
              }
              maxLength={MAX_CHARS}
            />
          </div>
          <div className={`char-count ${charWarning ? 'warning' : ''}`}>
            {input.length}/{MAX_CHARS}
          </div>
        </div>

        {/* Examples */}
        <div className="examples-section">
          <button
            className="examples-toggle"
            onClick={() => setShowExamples(prev => !prev)}
          >
            <span className={`arrow ${showExamples ? 'open' : ''}`}>&#9654;</span>
            Try examples
          </button>
          {showExamples && (
            <div className="examples-list">
              {examples.map((ex, i) => (
                <button
                  key={i}
                  className="example-btn"
                  onClick={() => handleExampleClick(ex)}
                >
                  {ex}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Translate Button */}
        <button
          className={`translate-btn ${loading ? 'loading' : ''}`}
          onClick={handleTranslate}
          disabled={loading || !input.trim()}
        >
          {loading
            ? mode === 'encode'
              ? 'ENCRYPTING...'
              : 'DECRYPTING...'
            : mode === 'encode'
              ? 'TRANSLATE'
              : 'DECODE'}
        </button>

        {/* Error */}
        {error && <div className="error-msg">{error}</div>}

        {/* Output */}
        <div className="output-section">
          <div className="output-label">
            {mode === 'encode' ? '// OUTPUT: ENCRYPTED' : '// OUTPUT: DECRYPTED'}
          </div>
          <div className="output-box">
            {output ? (
              <>
                <div className="output-text">{output}</div>
                <div className="output-actions">
                  <button
                    className={`copy-btn ${copied ? 'copied' : ''}`}
                    onClick={handleCopy}
                  >
                    {copied ? 'COPIED' : 'COPY'}
                  </button>
                  <button
                    className="share-btn"
                    onClick={handleShare}
                  >
                    SHARE
                  </button>
                </div>
              </>
            ) : (
              <div className="output-text placeholder">
                {mode === 'encode'
                  ? 'Your encrypted looksmaxxing translation will appear here...'
                  : 'The decoded plain English will appear here...'}
              </div>
            )}
          </div>
        </div>

        {/* Remaining */}
        {remaining !== null && (
          <div className="remaining">
            Translations remaining: <span>{remaining}</span>/{limit}
          </div>
        )}

        {/* Unlock More Section */}
        {showUnlockSection && (
          <div className="unlock-section">
            <div className="unlock-header">
              <span className="unlock-icon">&#9889;</span>
              UNLOCK MORE TRANSLATIONS
            </div>
            <div className="unlock-cards">
              {/* Card 1: Follow @Blocmates */}
              <div className={`unlock-card ${isBoostClaimed('twitter_follow') ? 'claimed' : ''}`}>
                <div className="unlock-card-header">
                  <span className="unlock-card-title">Follow @Blocmates</span>
                  <span className="unlock-card-bonus">+5</span>
                </div>
                {isBoostClaimed('twitter_follow') ? (
                  <div className="unlock-claimed">&#10003; Claimed</div>
                ) : boostPending.twitter_follow ? (
                  <button
                    className="unlock-confirm-btn"
                    onClick={() => handleBoostConfirm('twitter_follow')}
                  >
                    I FOLLOWED
                  </button>
                ) : (
                  <button
                    className="unlock-action-btn"
                    onClick={() => handleBoostOpen('twitter_follow', 'https://x.com/blocmates')}
                    disabled={boostTimers.twitter_follow}
                  >
                    {boostTimers.twitter_follow ? 'OPENING...' : 'FOLLOW'}
                  </button>
                )}
              </div>

              {/* Card 2: Subscribe to Big Machines */}
              <div className={`unlock-card ${isBoostClaimed('newsletter_subscribe') ? 'claimed' : ''}`}>
                <div className="unlock-card-header">
                  <span className="unlock-card-title">Subscribe to Big Machines</span>
                  <span className="unlock-card-bonus">+5</span>
                </div>
                {isBoostClaimed('newsletter_subscribe') ? (
                  <div className="unlock-claimed">&#10003; Claimed</div>
                ) : boostPending.newsletter_subscribe ? (
                  <button
                    className="unlock-confirm-btn"
                    onClick={() => handleBoostConfirm('newsletter_subscribe')}
                  >
                    I SUBSCRIBED
                  </button>
                ) : (
                  <button
                    className="unlock-action-btn"
                    onClick={() => handleBoostOpen('newsletter_subscribe', 'https://bigmachines.beehiiv.com/subscribe')}
                    disabled={boostTimers.newsletter_subscribe}
                  >
                    {boostTimers.newsletter_subscribe ? 'OPENING...' : 'SUBSCRIBE'}
                  </button>
                )}
              </div>

              {/* Card 3: Share a translation (only after successful output) */}
              {output && (
                <div className={`unlock-card ${isBoostClaimed('twitter_share') ? 'claimed' : ''}`}>
                  <div className="unlock-card-header">
                    <span className="unlock-card-title">Share a Translation</span>
                    <span className="unlock-card-bonus">+3</span>
                  </div>
                  {isBoostClaimed('twitter_share') ? (
                    <div className="unlock-claimed">&#10003; Claimed</div>
                  ) : (
                    <button
                      className="unlock-action-btn"
                      onClick={handleShareBoost}
                    >
                      SHARE ON X
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          Built for the culture &mdash; Not financial or facial advice
        </footer>
      </div>
    </>
  )
}

export default App
