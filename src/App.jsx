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
  const [copied, setCopied] = useState(false)
  const [showExamples, setShowExamples] = useState(false)
  const textareaRef = useRef(null)

  const examples = mode === 'encode' ? ENCODE_EXAMPLES : DECODE_EXAMPLES

  const handleModeSwitch = useCallback((newMode) => {
    if (newMode === mode) return
    setMode(newMode)
    setInput('')
    setOutput('')
    setError('')
    setShowExamples(false)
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
        if (data.remaining !== undefined) {
          setRemaining(data.remaining)
        }
        return
      }

      setOutput(data.translation)
      if (data.remaining !== undefined) {
        setRemaining(data.remaining)
      }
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
                <button
                  className={`copy-btn ${copied ? 'copied' : ''}`}
                  onClick={handleCopy}
                >
                  {copied ? 'COPIED' : 'COPY'}
                </button>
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
            Translations remaining: <span>{remaining}</span>/15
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
