import * as THREE from 'three'
import { STEM } from './petalCoordinates'

const clamp = THREE.MathUtils.clamp
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

const _bez = new THREE.Vector3()
const _d0 = new THREE.Vector3()
const _d1 = new THREE.Vector3()
const _target = new THREE.Vector3()
const _hinge = new THREE.Vector3()
const _p0 = new THREE.Vector3()
const _p1 = new THREE.Vector3()

function evalBez(t, out) {
  const s = 1 - t
  const s2 = s * s, t2 = t * t
  out.set(0, 0, 0)
    .addScaledVector(STEM.P0, s2 * s)
    .addScaledVector(STEM.P1, 3 * s2 * t)
    .addScaledVector(STEM.P2, 3 * s * t2)
    .addScaledVector(STEM.P3, t2 * t)
  return out
}

/**
 * Finds the sentence instance closest to the given 3D ray using the current shader uniforms.
 * Evaluates in ~1-2 ms for ~22k instances, only invoked on pointer click.
 */
export function pickSentence(ray, flower, uniforms) {
  const { count, attributes, headBase } = flower
  const { iPos0, iPos1, iHinge, iFrom, iMeta, iExtra } = attributes
  const uGrow = uniforms.uGrow.value
  const uAssemble = uniforms.uAssemble.value
  const uBudScale = uniforms.uBudScale.value
  const uBloom = uniforms.uBloom.value
  const uLeaf = uniforms.uLeaf.value
  const uLeafOpen = uniforms.uLeafOpen.value
  const uSway = uniforms.uSway.value
  const uTime = uniforms.uTime.value

  const tip = evalBez(uGrow, _bez)
  let bestIdx = -1
  let bestScore = Infinity
  let bestPoint = null

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const i4 = i * 4
    const comp = iMeta[i4]
    const open = iMeta[i4 + 1]
    const swMeta = iMeta[i4 + 2]
    const delay = iFrom[i4 + 3]

    let raw, uo
    if (comp < 0.5) {
      raw = (uGrow * 1.07 - delay) / 0.07
      uo = 1
    } else if (comp < 1.5) {
      raw = (uLeaf - delay * 0.72) / 0.28
      uo = smoothstep(0, 1, clamp((uLeafOpen - open * 0.6) / 0.4, 0, 1))
    } else {
      raw = (uAssemble - delay * 0.94) / 0.06
      uo = comp < 2.5 ? 1 : smoothstep(0, 1, clamp((uBloom - open) / 0.26, 0, 1))
    }
    if (raw < 0.35) continue

    _p0.fromArray(iPos0, i3)
    _p1.fromArray(iPos1, i3)
    _hinge.fromArray(iHinge, i3)
    _d0.subVectors(_p0, _hinge)
    _d1.subVectors(_p1, _hinge)
    const len = _d0.length() * (1 - uo) + _d1.length() * uo
    _target.copy(_d0).lerp(_d1, uo)
    if (_target.lengthSq() > 1e-12) _target.normalize().multiplyScalar(len)
    _target.add(_hinge)

    if (comp > 1.5) {
      _target.sub(headBase).multiplyScalar(uBudScale).add(tip)
    }

    // Approximate small sway for hit-testing
    const sw = swMeta * uSway
    if (sw > 1e-4) {
      const az = sw * 0.028 * Math.sin(uTime * 0.5)
      const ax = sw * 0.02 * Math.sin(uTime * 0.37 + 1.3)
      const x = _target.x, y = _target.y, z = _target.z
      const y1 = y * Math.cos(ax) + z * Math.sin(ax)
      const z1 = -y * Math.sin(ax) + z * Math.cos(ax)
      _target.x = x * Math.cos(az) + y1 * Math.sin(az)
      _target.y = -x * Math.sin(az) + y1 * Math.cos(az)
      _target.z = z1
    }

    const dSq = ray.distanceSqToPoint(_target)
    if (dSq < 0.09) {
      const camDist = ray.origin.distanceTo(_target)
      // Favor sentences both close to the ray and closer to the camera
      const score = dSq + camDist * 0.0012
      if (score < bestScore) {
        bestScore = score
        bestIdx = i
        bestPoint = _target.clone()
      }
    }
  }

  if (bestIdx === -1) return null
  return {
    idx: bestIdx,
    langId: iExtra[bestIdx * 2],
    point: bestPoint,
  }
}
