import { useEffect, useMemo, useState } from 'react'
import { DURATION } from '../animations/growthTimeline'
import { TRACKS } from '../utils/bgmAudio'

const THEMES = [
  { id: 0, name: 'Peony Rose', dot: '#e4517f' },
  { id: 1, name: 'Sapphire', dot: '#4d92ff' },
  { id: 2, name: 'Champagne', dot: '#f3be68' },
  { id: 3, name: 'Sakura', dot: '#e9c6eb' },
]

function phaseLabel(t) {
  if (t < 5) return 'Gathering Bud'
  if (t < 10) return 'Rising Stem & Leaves'
  if (t < 16) return 'Outer Petals Unfold'
  if (t < 23) return 'Inner Bloom & Spiral'
  if (t < 27) return 'Full Bloom'
  if (t < 30) return 'Mirror Reveal'
  return 'Free Orbit'
}

const pillStyle = {
  background: 'rgba(14, 7, 13, 0.68)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  border: '1px solid rgba(245, 148, 177, 0.22)',
  borderRadius: '999px',
  color: '#f8e9ef',
}

const btnStyle = {
  background: 'transparent',
  border: 'none',
  color: '#f8e9ef',
  cursor: 'pointer',
  fontSize: '12px',
  fontWeight: 500,
  padding: '6px 10px',
  borderRadius: '999px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  transition: 'background 0.15s ease',
}

export default function HUD({
  entries,
  sentenceCount,
  time,
  paused,
  onTogglePause,
  onSeek,
  onReplay,
  freeOrbit,
  onToggleOrbit,
  bgmActive,
  bgmStarted,
  trackId,
  onToggleBgm,
  onSelectTrack,
  theme,
  onChangeTheme,
  selectedEntry,
  highlightLang,
  onSelectLang,
  onClearSelection,
  onRandomLang,
}) {
  const [hidden, setHidden] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [audioOpen, setAudioOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'h' || e.key === 'H') setHidden((h) => !h)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    return entries.filter((e) => e.lang.toLowerCase().includes(q) || e.text.toLowerCase().includes(q))
  }, [entries, query])

  if (hidden) {
    return (
      <button
        onClick={() => setHidden(false)}
        title="Show controls"
        style={{
          ...pillStyle,
          position: 'fixed',
          top: 16,
          right: 16,
          padding: '7px 13px',
          fontSize: '12px',
          cursor: 'pointer',
          opacity: 0.45,
          zIndex: 20,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.45')}
      >
        Show UI
      </button>
    )
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px',
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ ...pillStyle, pointerEvents: 'auto', padding: '7px 14px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: THEMES[theme]?.dot || '#e4517f', boxShadow: `0 0 10px ${THEMES[theme]?.dot || '#e4517f'}` }} />
          <span style={{ fontWeight: 600, letterSpacing: '0.02em' }}>The Language of Love</span>
          <span style={{ opacity: 0.55 }}>·</span>
          <span style={{ opacity: 0.78 }}>{entries.length} languages · {sentenceCount.toLocaleString()} sentences</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', pointerEvents: 'auto' }}>
          {/* BGM Toggle & Track Selector */}
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ ...pillStyle, padding: '3px 5px', display: 'inline-flex', alignItems: 'center', gap: '2px', borderColor: bgmActive ? 'rgba(245, 148, 177, 0.55)' : 'rgba(245, 148, 177, 0.22)' }}>
              <button
                onClick={onToggleBgm}
                style={{ ...btnStyle, padding: '4px 10px' }}
                title="Toggle ambient BGM (M)"
              >
                {bgmActive ? (
                  <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: 12 }}>
                    <span className="bgm-bar" style={{ animationDelay: '0s' }} />
                    <span className="bgm-bar" style={{ animationDelay: '0.25s' }} />
                    <span className="bgm-bar" style={{ animationDelay: '0.5s' }} />
                  </span>
                ) : (
                  <span style={{ fontSize: '13px', opacity: 0.8 }}>♪</span>
                )}
                <span>{bgmActive ? (TRACKS.find((t) => t.id === trackId)?.name || 'BGM On') : bgmStarted ? 'Muted' : 'Play BGM'}</span>
              </button>
              <button
                onClick={() => setAudioOpen((o) => !o)}
                style={{ ...btnStyle, padding: '4px 8px', opacity: 0.8 }}
                title="Choose BGM track"
              >
                ▾
              </button>
            </div>

            {audioOpen && (
              <div
                style={{
                  ...pillStyle,
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  borderRadius: '14px',
                  padding: '8px',
                  width: '230px',
                  boxShadow: '0 14px 36px rgba(0, 0, 0, 0.75)',
                  zIndex: 30,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                {TRACKS.map((t) => {
                  const active = t.id === trackId
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        onSelectTrack(t.id)
                        setAudioOpen(false)
                      }}
                      style={{
                        ...btnStyle,
                        width: '100%',
                        justifyContent: 'space-between',
                        borderRadius: '9px',
                        padding: '7px 10px',
                        textAlign: 'left',
                        background: active ? 'rgba(245, 148, 177, 0.2)' : 'transparent',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: active ? '#fff' : '#f8e9ef' }}>{t.name}</div>
                        <div style={{ fontSize: '10px', opacity: 0.65 }}>{t.mood}</div>
                      </div>
                      {active && <span style={{ color: '#f594b1', fontSize: '12px' }}>♪</span>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Theme Switcher */}
          <div style={{ ...pillStyle, padding: '4px 6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => onChangeTheme(t.id)}
                title={t.name}
                style={{
                  ...btnStyle,
                  padding: '4px 9px',
                  fontSize: '11px',
                  background: theme === t.id ? 'rgba(245, 148, 177, 0.18)' : 'transparent',
                  color: theme === t.id ? '#fff' : 'rgba(248, 233, 239, 0.72)',
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: t.dot }} />
                <span>{t.name}</span>
              </button>
            ))}
          </div>

          {/* Orbit / Hide UI */}
          <div style={{ ...pillStyle, padding: '4px 6px', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
            <button
              onClick={onToggleOrbit}
              style={{
                ...btnStyle,
                padding: '4px 10px',
                background: freeOrbit ? 'rgba(245, 148, 177, 0.22)' : 'transparent',
              }}
              title="Toggle free camera orbit"
            >
              {freeOrbit ? 'Free Orbit' : 'Cinema Cam'}
            </button>
            <button onClick={() => setHidden(true)} style={{ ...btnStyle, padding: '4px 9px', opacity: 0.75 }} title="Hide UI">
              Hide
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Stack: Inspector Card + Control Dock */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
        {/* Selected Sentence / Language Card */}
        {selectedEntry && (
          <div
            style={{
              ...pillStyle,
              borderRadius: '18px',
              pointerEvents: 'auto',
              padding: '12px 18px',
              minWidth: '240px',
              maxWidth: '460px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              boxShadow: '0 10px 35px rgba(0, 0, 0, 0.65)',
            }}
          >
            <div>
              <div
                dir={selectedEntry.rtl ? 'rtl' : 'ltr'}
                style={{ fontSize: '20px', fontWeight: 600, color: '#ffe5ee', lineHeight: 1.3 }}
              >
                {selectedEntry.text}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(245, 180, 200, 0.85)', marginTop: '3px' }}>
                {selectedEntry.lang} · “I love you”
                {highlightLang >= 0 && ' · Highlighted across flower'}
              </div>
            </div>
            <button
              onClick={onClearSelection}
              style={{ ...btnStyle, padding: '4px 8px', fontSize: '15px', opacity: 0.7 }}
              title="Clear selection (Esc)"
            >
              ✕
            </button>
          </div>
        )}

        {/* Language Picker Popover */}
        {pickerOpen && (
          <div
            style={{
              ...pillStyle,
              borderRadius: '16px',
              pointerEvents: 'auto',
              width: 'min(360px, 90vw)',
              padding: '10px',
              boxShadow: '0 14px 40px rgba(0, 0, 0, 0.75)',
            }}
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 117 languages or scripts..."
              autoFocus
              style={{
                width: '100%',
                boxSizing: 'border-box',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(245, 148, 177, 0.25)',
                borderRadius: '10px',
                padding: '7px 10px',
                color: '#fff',
                fontSize: '12px',
                outline: 'none',
                marginBottom: '8px',
              }}
            />
            <div className="hud-scroll" style={{ maxHeight: '210px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {filtered.map((entry) => {
                const active = highlightLang === entry.id
                return (
                  <button
                    key={entry.id}
                    onClick={() => {
                      onSelectLang(entry)
                      setPickerOpen(false)
                    }}
                    style={{
                      ...btnStyle,
                      width: '100%',
                      justifyContent: 'space-between',
                      borderRadius: '8px',
                      padding: '6px 9px',
                      background: active ? 'rgba(245, 148, 177, 0.22)' : 'transparent',
                    }}
                  >
                    <span style={{ opacity: 0.85 }}>{entry.lang}</span>
                    <span dir={entry.rtl ? 'rtl' : 'ltr'} style={{ color: '#ffd5e3', fontSize: '13px' }}>{entry.text}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Main Bottom Dock */}
        <div
          style={{
            ...pillStyle,
            pointerEvents: 'auto',
            padding: '7px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '94vw',
          }}
        >
          <button onClick={onTogglePause} style={{ ...btnStyle, background: 'rgba(245, 148, 177, 0.16)' }} title="Play / Pause (Space)">
            {paused ? '▶ Play' : '❚❚ Pause'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '170px' }}>
            <input
              type="range"
              min={0}
              max={DURATION}
              step={0.05}
              value={Math.min(DURATION, time)}
              onChange={(e) => onSeek(Number(e.target.value))}
              style={{ width: '120px', accentColor: '#f594b1', cursor: 'pointer' }}
              title="Scrub bloom timeline"
            />
            <span style={{ fontSize: '11px', opacity: 0.8, minWidth: '118px' }}>
              {Math.floor(time)}s · {phaseLabel(time)}
            </span>
          </div>

          <button onClick={onReplay} style={btnStyle} title="Replay animation (R)">
            ↺ Replay
          </button>

          <span style={{ width: 1, height: 16, background: 'rgba(245, 148, 177, 0.2)' }} />

          <button
            onClick={() => setPickerOpen((o) => !o)}
            style={{
              ...btnStyle,
              background: pickerOpen || highlightLang >= 0 ? 'rgba(245, 148, 177, 0.2)' : 'transparent',
            }}
            title="Highlight a language across the flower"
          >
            ✦ Spotlight
          </button>

          <button onClick={onRandomLang} style={btnStyle} title="Pick a random language">
            Random
          </button>

          <span style={{ fontSize: '11px', opacity: 0.55, paddingRight: '4px' }}>
            Click flower to read
          </span>
        </div>
      </div>
    </div>
  )
}
