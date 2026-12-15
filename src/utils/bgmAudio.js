// Multi-track procedural ambient BGM engine tailored for the 3D typography flower.
// Uses Web Audio API: concert-hall convolution reverb, warm pad chords, and
// distinct synth voices per track whose brightness and shimmer follow bloom progress.

const F = {
  C2: 65.41, D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98,
}

export const TRACKS = [
  {
    id: 'nocturne',
    name: 'Nocturne Bloom',
    mood: 'Warm Piano & Strings',
    stepMs: 455,
    wave: 'triangle',
    overtone: 0.16,
    decay: 2.5,
    rain: false,
    chords: [
      { bass: F.D2, pad: [F.D3, F.Fs3, F.A3, F.Cs4], arp: [F.D4, F.Fs4, F.A4, F.Cs5, F.A4, F.Fs4, F.E4, F.A4] },
      { bass: F.Cs3, pad: [F.Cs3, F.E3, F.A3, F.E4], arp: [F.Cs4, F.E4, F.A4, F.E5, F.Cs5, F.A4, F.E4, F.A4] },
      { bass: F.B2, pad: [F.B2, F.D3, F.Fs3, F.A3], arp: [F.B3, F.D4, F.Fs4, F.A4, F.D5, F.A4, F.Fs4, F.D4] },
      { bass: F.G2, pad: [F.G2, F.B2, F.D3, F.Fs3], arp: [F.G3, F.B3, F.D4, F.Fs4, F.B4, F.Fs4, F.D4, F.B3] },
      { bass: F.E3, pad: [F.E3, F.G3, F.B3, F.D4], arp: [F.E4, F.G4, F.B4, F.D5, F.B4, F.G4, F.Fs4, F.B4] },
      { bass: F.A2, pad: [F.A2, F.D3, F.E3, F.A3], arp: [F.A3, F.D4, F.E4, F.A4, F.D5, F.Cs5, F.A4, F.E4] },
      { bass: F.B2, pad: [F.B2, F.Fs3, F.A3, F.D4], arp: [F.B3, F.Fs4, F.A4, F.D5, F.Fs5, F.D5, F.A4, F.Fs4] },
      { bass: F.G2, pad: [F.G2, F.D3, F.A3, F.B3], arp: [F.G3, F.D4, F.A4, F.B4, F.D5, F.E5, F.Fs5, F.A5] },
    ],
  },
  {
    id: 'harp',
    name: 'Starlight Harp',
    mood: 'Ethereal Plucked Harp',
    stepMs: 390,
    wave: 'sine',
    overtone: 0.28,
    decay: 3.1,
    rain: false,
    chords: [
      { bass: F.Fs3 / 2, pad: [F.Fs3, F.A3, F.Cs4, F.E4], arp: [F.Fs4, F.A4, F.Cs5, F.E5, F.A5, F.E5, F.Cs5, F.A4] },
      { bass: F.D2, pad: [F.D3, F.Fs3, F.A3, F.E4], arp: [F.D4, F.Fs4, F.A4, F.E5, F.Fs5, F.E5, F.A4, F.Fs4] },
      { bass: F.A2, pad: [F.A2, F.E3, F.A3, F.Cs4], arp: [F.A3, F.Cs4, F.E4, F.A4, F.E5, F.Cs5, F.A4, F.E4] },
      { bass: F.E3 / 2, pad: [F.E3, F.G3, F.B3, F.D4], arp: [F.E4, F.Gs4 || F.Ab4, F.B4, F.E5, F.B4, F.Ab4, F.E4, F.B3] },
    ],
  },
  {
    id: 'velvet',
    name: 'Velvet Rain',
    mood: 'Intimate Lo-Fi & Rain',
    stepMs: 530,
    wave: 'sine',
    overtone: 0.08,
    decay: 2.9,
    rain: true,
    chords: [
      { bass: F.Eb2, pad: [F.Eb3, F.G3, F.Bb3, F.D4], arp: [F.Eb4, F.G4, F.Bb4, F.D5, F.Bb4, F.G4, F.F4, F.Bb4] },
      { bass: F.C2, pad: [F.C3, F.Eb3, F.G3, F.Bb3], arp: [F.C4, F.Eb4, F.G4, F.Bb4, F.D5, F.Bb4, F.G4, F.Eb4] },
      { bass: F.Ab2, pad: [F.Ab3, F.C4, F.Eb4, F.G4], arp: [F.Ab3, F.C4, F.Eb4, F.G4, F.C5, F.G4, F.Eb4, F.C4] },
      { bass: F.Bb2, pad: [F.Bb2, F.D3, F.F3, F.Ab3], arp: [F.Bb3, F.D4, F.F4, F.Ab4, F.D5, F.Bb4, F.F4, F.D4] },
    ],
  },
  {
    id: 'musicbox',
    name: 'Celestial Box',
    mood: 'Crystalline Chimes',
    stepMs: 360,
    wave: 'sine',
    overtone: 0.42,
    decay: 1.9,
    rain: false,
    chords: [
      { bass: F.C2, pad: [F.C3, F.G3, F.B3, F.E4], arp: [F.C5, F.E5, F.G5, F.B5, F.D6, F.B5, F.G5, F.E5] },
      { bass: F.G2, pad: [F.G3, F.B3, F.D4, F.Fs4], arp: [F.G5, F.B5, F.D6, F.Fs4 * 2, F.D6, F.B5, F.G5, F.D5] },
      { bass: F.A2, pad: [F.A2, F.E3, F.G3, F.C4], arp: [F.A4, F.C5, F.E5, F.G5, F.C6, F.G5, F.E5, F.C5] },
      { bass: F.F2, pad: [F.F3, F.A3, F.C4, F.E4], arp: [F.F5, F.A5, F.C6, F.E6, F.C6, F.A5, F.G5, F.E5] },
    ],
  },
]

function createImpulse(ctx, seconds = 3.6, decay = 2.6) {
  const rate = ctx.sampleRate
  const len = Math.floor(rate * seconds)
  const buf = ctx.createBuffer(2, len, rate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
    }
  }
  return buf
}

function createRainBuffer(ctx, seconds = 3) {
  const rate = ctx.sampleRate
  const len = Math.floor(rate * seconds)
  const buf = ctx.createBuffer(1, len, rate)
  const data = buf.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.997 * b0 + white * 0.029
    b1 = 0.985 * b1 + white * 0.032
    b2 = 0.950 * b2 + white * 0.048
    data[i] = (b0 + b1 + b2 + white * 0.015) * 0.14
  }
  return buf
}

export class LoveFlowerBGM {
  constructor() {
    this.ctx = null
    this.master = null
    this.dry = null
    this.wet = null
    this.padFilter = null
    this.rainGain = null
    this.rainNode = null
    this.playing = false
    this.muted = false
    this.progress = 0
    this.step = 0
    this.timer = null
    this.padVoices = []
    this.track = TRACKS[0]
  }

  init() {
    if (this.ctx) return
    const AC = window.AudioContext || window.webkitAudioContext
    const ctx = new AC()
    this.ctx = ctx

    const master = ctx.createGain()
    master.gain.value = 0.0001
    master.connect(ctx.destination)
    this.master = master

    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.ratio.value = 3
    comp.connect(master)

    const dry = ctx.createGain()
    dry.gain.value = 0.56
    dry.connect(comp)
    this.dry = dry

    const reverb = ctx.createConvolver()
    reverb.buffer = createImpulse(ctx, 3.8, 2.5)
    const wet = ctx.createGain()
    wet.gain.value = 0.5
    wet.connect(reverb)
    reverb.connect(comp)
    this.wet = wet

    const padFilter = ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 420
    padFilter.Q.value = 0.7
    padFilter.connect(dry)
    padFilter.connect(wet)
    this.padFilter = padFilter

    // Soft filtered rain layer (only audible when a rain track is active)
    const rainSrc = ctx.createBufferSource()
    rainSrc.buffer = createRainBuffer(ctx, 3)
    rainSrc.loop = true
    const rainFilter = ctx.createBiquadFilter()
    rainFilter.type = 'bandpass'
    rainFilter.frequency.value = 1100
    rainFilter.Q.value = 0.6
    const rainGain = ctx.createGain()
    rainGain.gain.value = 0.0001
    rainSrc.connect(rainFilter)
    rainFilter.connect(rainGain)
    rainGain.connect(wet)
    rainSrc.start()
    this.rainNode = rainSrc
    this.rainGain = rainGain
  }

  async start() {
    this.init()
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }
    if (this.playing) {
      if (this.muted) this.setMuted(false)
      return true
    }
    this.playing = true
    this.muted = false
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
    this.master.gain.exponentialRampToValueAtTime(0.42, now + 2.0)

    this.updateRainLevel()
    this.startPad()
    this.scheduleNext()
    return true
  }

  stop() {
    this.playing = false
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    this.stopPad()
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setTargetAtTime(0.0001, now, 0.35)
    }
  }

  setMuted(muted) {
    this.muted = muted
    if (!this.ctx || !this.master) return
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(muted ? 0.0001 : 0.42, now, 0.25)
  }

  async toggle() {
    if (!this.playing) {
      await this.start()
      return true
    }
    this.setMuted(!this.muted)
    return !this.muted
  }

  async setTrack(trackId) {
    const found = TRACKS.find((t) => t.id === trackId)
    if (!found) return
    this.track = found
    this.step = 0
    if (!this.playing) {
      await this.start()
      return
    }
    if (this.muted) this.setMuted(false)
    this.updateRainLevel()
    this.updatePadChord(found.chords[0])
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    this.scheduleNext()
  }

  updateRainLevel() {
    if (!this.ctx || !this.rainGain) return
    const target = this.track.rain ? 0.08 : 0.0001
    this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.8)
  }

  setProgress(p) {
    this.progress = Math.max(0, Math.min(1, p))
    if (this.ctx && this.padFilter) {
      const targetFreq = 320 + this.progress * 780
      this.padFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.5)
    }
  }

  startPad() {
    this.stopPad()
    const ctx = this.ctx
    const now = ctx.currentTime
    for (let i = 0; i < 4; i++) {
      const oscA = ctx.createOscillator()
      const oscB = ctx.createOscillator()
      oscA.type = 'sine'
      oscB.type = 'triangle'
      oscB.detune.value = (i % 2 === 0 ? 1 : -1) * 6

      const g = ctx.createGain()
      g.gain.value = 0.0001
      g.gain.setTargetAtTime(0.06, now, 1.6)

      oscA.connect(g)
      oscB.connect(g)
      g.connect(this.padFilter)
      oscA.start(now)
      oscB.start(now)
      this.padVoices.push({ oscA, oscB, gain: g })
    }
    this.updatePadChord(this.track.chords[0])
  }

  stopPad() {
    const ctx = this.ctx
    if (!ctx) return
    const now = ctx.currentTime
    for (const v of this.padVoices) {
      try {
        v.gain.gain.setTargetAtTime(0.0001, now, 0.25)
        v.oscA.stop(now + 1.0)
        v.oscB.stop(now + 1.0)
      } catch {}
    }
    this.padVoices = []
  }

  updatePadChord(chord) {
    if (!this.ctx) return
    const now = this.ctx.currentTime
    chord.pad.forEach((freq, i) => {
      const v = this.padVoices[i]
      if (!v) return
      v.oscA.frequency.setTargetAtTime(freq, now, 0.45)
      v.oscB.frequency.setTargetAtTime(freq, now, 0.45)
    })
  }

  playNote(freq, vel = 0.14, dur = 2.6, isShimmer = false) {
    if (!this.ctx || !this.playing) return
    const ctx = this.ctx
    const now = ctx.currentTime

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    osc1.type = isShimmer ? 'sine' : this.track.wave
    osc2.type = 'sine'
    osc1.frequency.setValueAtTime(freq, now)
    osc2.frequency.setValueAtTime(freq * (this.track.id === 'musicbox' ? 3 : 2), now)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(isShimmer ? 3400 : 1700 + this.progress * 1500, now)
    filter.frequency.exponentialRampToValueAtTime(420, now + dur * 0.72)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(vel, now + (this.track.id === 'musicbox' ? 0.008 : 0.025))
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur)

    const overtoneGain = ctx.createGain()
    overtoneGain.gain.value = isShimmer ? 0.24 : this.track.overtone

    osc1.connect(filter)
    osc2.connect(overtoneGain)
    overtoneGain.connect(filter)
    filter.connect(env)
    env.connect(this.dry)
    env.connect(this.wet)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + dur + 0.05)
    osc2.stop(now + dur + 0.05)
  }

  playChime(seed = 0) {
    if (!this.ctx || this.muted) return
    const chord = this.track.chords[0]
    const pool = chord.arp
    const freq = pool[Math.abs(Math.floor(seed)) % pool.length] * 2
    this.playNote(freq, 0.08, 2.1, true)
  }

  scheduleNext() {
    if (!this.playing) return
    const chords = this.track.chords
    const bar = Math.floor(this.step / 8) % chords.length
    const beat = this.step % 8
    const chord = chords[bar]

    if (beat === 0) {
      this.updatePadChord(chord)
      this.playNote(chord.bass * 2, 0.12, 3.6, false)
    }

    const note = chord.arp[beat]
    const vel = (0.072 + 0.045 * this.progress) * (beat % 2 === 0 ? 1.0 : 0.75)
    this.playNote(note, vel, this.track.decay, false)

    if (this.progress > 0.35 && (beat === 3 || beat === 6)) {
      this.playNote(note * 2, 0.03 * this.progress, 2.6, true)
    }

    this.step++
    const jitter = Math.sin(this.step * 0.7) * 12
    this.timer = setTimeout(() => this.scheduleNext(), this.track.stepMs + jitter)
  }
}
