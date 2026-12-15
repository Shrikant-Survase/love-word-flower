import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import TypographyFlower from './TypographyFlower'
import ReflectiveFloor from './ReflectiveFloor'
import ParticleSystem from './ParticleSystem'
import CameraController from './CameraController'
import { createGrowthTimeline, DURATION } from '../animations/growthTimeline'
import { STEM } from '../utils/petalCoordinates'
import { pickSentence } from '../utils/flowerPicker'

function Lighting() {
  // lights for the glossy floor; the sentences carry their own pink key / champagne rim in-shader
  return (
    <>
      <ambientLight intensity={1} color="#ffe6ee" />
      <pointLight position={[3, 8, 5]} intensity={40} distance={30} color="#ffb3c8" />
      <spotLight position={[-6, 10, -4]} angle={0.5} penumbra={1} intensity={60} color="#ffe2b8" />
    </>
  )
}

export default function Experience({
  atlas,
  flower,
  playId,
  paused = false,
  seekReq = null,
  freeOrbit = false,
  theme = 0,
  highlightLang = -1,
  highlightIdx = -1,
  onTimeUpdate,
  onPickSentence,
  onTimelineComplete,
}) {
  const [free, setFree] = useState(false)
  const { camera, gl } = useThree()
  const tlRef = useRef(null)
  const lastReportRef = useRef(0)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 }, uGrow: { value: 0 }, uAssemble: { value: 0 }, uBudScale: { value: 0.16 },
      uBloom: { value: 0 }, uLeaf: { value: 0 }, uLeafOpen: { value: 0 }, uSway: { value: 0 }, uDust: { value: 0 },
      uHighlightLang: { value: -1 }, uHighlightIdx: { value: -1 }, uTheme: { value: 0 },
      uB0: { value: STEM.P0 }, uB1: { value: STEM.P1 }, uB2: { value: STEM.P2 }, uB3: { value: STEM.P3 },
      uHeadBase: { value: flower.headBase },
    }),
    [flower]
  )
  const cam = useMemo(() => ({}), [])

  useEffect(() => {
    uniforms.uTheme.value = theme
  }, [uniforms, theme])

  useEffect(() => {
    uniforms.uHighlightLang.value = highlightLang
  }, [uniforms, highlightLang])

  useEffect(() => {
    uniforms.uHighlightIdx.value = highlightIdx
  }, [uniforms, highlightIdx])

  useLayoutEffect(() => {
    setFree(false)
    const tl = createGrowthTimeline(uniforms, cam, {
      onComplete: () => {
        setFree(true)
        onTimelineComplete?.()
      },
    })
    tlRef.current = tl
    // dev helpers: ?seek=12 jumps into the growth, &pause freezes it there
    const q = new URLSearchParams(window.location.search)
    const seek = Number(q.get('seek'))
    if (seek && playId === 0) {
      tl.seek(seek)
      if (q.has('pause')) tl.pause()
      onTimeUpdate?.(tl.time())
    }
    return () => {
      tl.kill()
      tlRef.current = null
    }
  }, [uniforms, cam, playId, onTimelineComplete])

  useEffect(() => {
    const tl = tlRef.current
    if (!tl) return
    if (paused) tl.pause()
    else if (tl.time() < DURATION) tl.play()
  }, [paused])

  useEffect(() => {
    const tl = tlRef.current
    if (!tl || !seekReq) return
    const t = THREE.MathUtils.clamp(seekReq.time, 0, DURATION)
    tl.seek(t)
    if (t < DURATION) {
      setFree(false)
      if (!paused) tl.play()
    }
    if (paused) tl.pause()
  }, [seekReq, paused])

  // Click on any petal/leaf/stem sentence to inspect its script & language
  useEffect(() => {
    const dom = gl.domElement
    let downX = 0, downY = 0
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()

    const onDown = (e) => {
      downX = e.clientX
      downY = e.clientY
    }
    const onUp = (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      const rect = dom.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hit = pickSentence(raycaster.ray, flower, uniforms)
      if (hit) {
        onPickSentence?.({ idx: hit.idx, ...atlas.entries[hit.langId] })
      } else {
        onPickSentence?.(null)
      }
    }
    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointerup', onUp)
    return () => {
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('pointerup', onUp)
    }
  }, [gl, camera, flower, uniforms, atlas, onPickSentence])

  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05)
    const now = performance.now()
    if (tlRef.current && now - lastReportRef.current > 80) {
      lastReportRef.current = now
      onTimeUpdate?.(tlRef.current.time())
    }
  })

  return (
    <>
      <color attach="background" args={['#070306']} />
      <fogExp2 attach="fog" args={['#070306', 0.03]} />
      <Lighting />
      <TypographyFlower atlas={atlas} flower={flower} uniforms={uniforms} />
      <ParticleSystem uniforms={uniforms} />
      <ReflectiveFloor />
      <CameraController cam={cam} uniforms={uniforms} free={free} freeOrbit={freeOrbit} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={0.86} luminanceSmoothing={0.2} intensity={0.35} radius={0.6} />
        <Vignette eskil={false} offset={0.3} darkness={0.6} />
      </EffectComposer>
    </>
  )
}
