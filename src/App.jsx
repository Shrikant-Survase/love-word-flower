import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import { LoveFlowerBGM, TRACKS } from './utils/bgmAudio'
import { DURATION } from './animations/growthTimeline'
import Experience from './components/Experience'
import HUD from './components/HUD'

export default function App() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [paused, setPaused] = useState(() => new URLSearchParams(window.location.search).has('pause'))
  const [time, setTime] = useState(0)
  const [seekReq, setSeekReq] = useState(null)
  const [freeOrbit, setFreeOrbit] = useState(false)
  const [theme, setTheme] = useState(0)
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [highlightLang, setHighlightLang] = useState(-1)
  const [highlightIdx, setHighlightIdx] = useState(-1)

  const bgmRef = useRef(null)
  const [bgmActive, setBgmActive] = useState(false)
  const [bgmStarted, setBgmStarted] = useState(false)
  const [trackId, setTrackId] = useState(TRACKS[0].id)
  const userMutedRef = useRef(false)

  useEffect(() => {
    const bgm = new LoveFlowerBGM()
    bgmRef.current = bgm

    // Browsers require a user gesture before Web Audio starts; auto-start on first interaction
    const unlockAudio = () => {
      if (userMutedRef.current || bgm.playing) return
      bgm.start().then((ok) => {
        if (ok) {
          setBgmStarted(true)
          setBgmActive(true)
        }
      }).catch(() => {})
    }
    window.addEventListener('pointerdown', unlockAudio, { passive: true })
    window.addEventListener('keydown', unlockAudio, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
      bgm.stop()
    }
  }, [])

  const handleToggleBgm = useCallback(async () => {
    const bgm = bgmRef.current
    if (!bgm) return
    const active = await bgm.toggle()
    userMutedRef.current = !active
    setBgmStarted(true)
    setBgmActive(active)
  }, [])

  const handleSelectTrack = useCallback(async (id) => {
    setTrackId(id)
    const bgm = bgmRef.current
    if (!bgm) return
    userMutedRef.current = false
    await bgm.setTrack(id)
    setBgmStarted(true)
    setBgmActive(true)
  }, [])

  const handleReplay = useCallback(() => {
    setPaused(false)
    setFreeOrbit(false)
    setTime(0)
    setPlayId((n) => n + 1)
  }, [])

  useEffect(() => {
    loadFonts().then((stacks) => {
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const t0 = performance.now()
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      console.info(`[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`)
      setData({ atlas, flower })
    })
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'r' || e.key === 'R') handleReplay()
      else if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p) }
      else if (e.key === 'm' || e.key === 'M') handleToggleBgm()
      else if (e.key === 'Escape') {
        setSelectedEntry(null)
        setHighlightLang(-1)
        setHighlightIdx(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleReplay, handleToggleBgm])

  const handleTimeUpdate = useCallback((t) => {
    setTime(t)
    bgmRef.current?.setProgress(t / DURATION)
  }, [])

  const handleSeek = useCallback((t) => {
    setTime(t)
    if (t < DURATION) setFreeOrbit(false)
    setSeekReq({ time: t, seq: Date.now() })
    bgmRef.current?.setProgress(t / DURATION)
  }, [])

  const handlePickSentence = useCallback((entry) => {
    if (!entry) {
      setSelectedEntry(null)
      setHighlightIdx(-1)
      setHighlightLang(-1)
      return
    }
    setSelectedEntry(entry)
    setHighlightIdx(entry.idx)
    setHighlightLang(-1)
    bgmRef.current?.playChime(entry.id)
  }, [])

  const handleSelectLang = useCallback((entry) => {
    setSelectedEntry(entry)
    setHighlightLang(entry.id)
    setHighlightIdx(-1)
    bgmRef.current?.playChime(entry.id)
  }, [])

  const handleRandomLang = useCallback(() => {
    if (!data) return
    const list = data.atlas.entries
    const pick = list[Math.floor(Math.random() * list.length)]
    handleSelectLang(pick)
  }, [data, handleSelectLang])

  const handleClearSelection = useCallback(() => {
    setSelectedEntry(null)
    setHighlightLang(-1)
    setHighlightIdx(-1)
  }, [])

  const handleTimelineComplete = useCallback(() => {
    setFreeOrbit(true)
  }, [])

  return (
    <>
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
      >
        {data && (
          <Experience
            key={playId}
            atlas={data.atlas}
            flower={data.flower}
            playId={playId}
            paused={paused}
            seekReq={seekReq}
            freeOrbit={freeOrbit}
            theme={theme}
            highlightLang={highlightLang}
            highlightIdx={highlightIdx}
            onTimeUpdate={handleTimeUpdate}
            onPickSentence={handlePickSentence}
            onTimelineComplete={handleTimelineComplete}
          />
        )}
      </Canvas>
      {data && (
        <HUD
          entries={data.atlas.entries}
          sentenceCount={data.flower.count}
          time={time}
          paused={paused}
          onTogglePause={() => setPaused((p) => !p)}
          onSeek={handleSeek}
          onReplay={handleReplay}
          freeOrbit={freeOrbit}
          onToggleOrbit={() => setFreeOrbit((f) => !f)}
          bgmActive={bgmActive}
          bgmStarted={bgmStarted}
          trackId={trackId}
          onToggleBgm={handleToggleBgm}
          onSelectTrack={handleSelectTrack}
          theme={theme}
          onChangeTheme={setTheme}
          selectedEntry={selectedEntry}
          highlightLang={highlightLang}
          onSelectLang={handleSelectLang}
          onClearSelection={handleClearSelection}
          onRandomLang={handleRandomLang}
        />
      )}
    </>
  )
}
