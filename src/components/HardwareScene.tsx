import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { motionConfig } from '../lib/motion-tokens'

const MODEL_URL = '/models/arc-reactor.glb'

// Normalize Three.js GLTFLoader names (spaces vs underscores vs casing)
const normName = (name: string) => name.toLowerCase().replace(/[\s_]+/g, '_').trim()

// Exact 1-to-1 pairing between `arc reactor unassembled` and `arc reactor assembled` nodes.
// Ordered bottom-to-top so the reactor assembles mechanically from the base upward and seals with the screws.
const PART_PAIRS: { un: string; as: string; start: number; end: number }[] = [
  { un: 'base', as: 'base_1', start: 0.04, end: 0.24 },
  { un: 'motor_1', as: 'motor_3', start: 0.10, end: 0.30 },
  { un: 'radiator', as: 'radiator_1', start: 0.16, end: 0.36 },
  { un: 'motor', as: 'motor_2', start: 0.22, end: 0.42 },
  { un: 'capacitors_1', as: 'capacitors_2', start: 0.28, end: 0.48 },
  { un: 'base_support_1', as: 'base_support_2', start: 0.34, end: 0.54 },
  { un: 'amplifier_1', as: 'amplifier_2', start: 0.40, end: 0.60 },
  { un: 'arc_reactor', as: 'arc_reactor_1', start: 0.46, end: 0.68 },
  { un: 'regulator', as: 'regulator_1', start: 0.52, end: 0.72 },
  { un: 'regulator_shield', as: 'regulator_shield_1', start: 0.58, end: 0.78 },
  { un: 'base_support_top', as: 'base_support_top_1', start: 0.64, end: 0.84 },
]

function easeOutQuart(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1)
  return 1 - Math.pow(1 - c, 4)
}

interface MorphEntry {
  object: THREE.Object3D
  openPos: THREE.Vector3
  closedPos: THREE.Vector3
  openQuat: THREE.Quaternion
  closedQuat: THREE.Quaternion
  openScale: THREE.Vector3
  closedScale: THREE.Vector3
  start: number
  end: number
}

function ArcReactorRig({
  scrollRef,
  reducedMotion,
}: {
  scrollRef: MutableRefObject<number>
  reducedMotion: boolean
}) {
  const gltf = useGLTF(MODEL_URL)
  const pivotRef = useRef<THREE.Group>(null)
  const axisGroupRef = useRef<THREE.Group>(null)
  const coreLightRef = useRef<THREE.PointLight>(null)
  const identityQuat = useMemo(() => new THREE.Quaternion(), [])
  const pointerRef = useRef({ x: 0, y: 0 })
  const smoothScrollRef = useRef(0)
  const smoothXRef = useRef(1.95)
  const idleSpinRef = useRef(0)
  const { size } = useThree()

  const { assembledRoot, morphEntries, normalizedScale, verticalAlignQuat } = useMemo(() => {
    const clone = gltf.scene.clone(true)

    let assembled: THREE.Object3D | null = null
    let unassembled: THREE.Object3D | null = null

    for (const child of clone.children) {
      const n = normName(child.name)
      if (n.includes('assembled') && !n.includes('unassembled')) {
        assembled = child
        child.visible = true
      } else if (n.includes('unassembled')) {
        unassembled = child
        child.visible = false
      } else {
        // Hide stray top-level loose `Box` nodes
        child.visible = false
      }
    }

    // Safety fallback: never hide the whole scene if node names ever differ
    if (!assembled) {
      assembled = clone
      clone.traverse((c) => {
        c.visible = true
      })
    }

    // Light up the Arc Reactor beam core in Stark Crimson Red
    assembled.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true
        const lower = normName(mesh.name)

        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          const mat = mesh.material.clone()
          mat.envMapIntensity = 1.45
          if (lower.includes('beam')) {
            mat.color = new THREE.Color('#ff3d47')
            mat.emissive = new THREE.Color('#ff1422')
            mat.emissiveIntensity = 4.2
          } else if (lower.includes('glass')) {
            mat.color = new THREE.Color('#ff6e76')
            mat.transparent = true
            mat.opacity = 0.34
            mat.roughness = 0.08
          } else if (lower.includes('light') || lower.includes('wire') || lower.includes('tube')) {
            // Shift any subtle baked teal/cyan accents on inner wiring to warm crimson/gold
            mat.emissive = new THREE.Color('#661015')
            mat.emissiveIntensity = 0.45
          }
          mesh.material = mat
        }
      }
    })

    const findNormalizedChild = (parent: THREE.Object3D | null, target: string) => {
      if (!parent) return undefined
      return parent.children.find((c) => normName(c.name) === target)
    }

    // Center reference around the closed assembled reactor bounds
    assembled.updateMatrixWorld(true)
    const closedBox = new THREE.Box3().setFromObject(assembled)
    const closedSize = new THREE.Vector3()
    const closedCenter = new THREE.Vector3()
    closedBox.getSize(closedSize)
    closedBox.getCenter(closedCenter)

    const maxDim = Math.max(closedSize.x, closedSize.y, closedSize.z, 0.001)
    const normalizedScaleValue = 2.35 / maxDim

    assembled.position.sub(closedCenter)

    const entries: MorphEntry[] = []

    for (const pair of PART_PAIRS) {
      const asNode = findNormalizedChild(assembled, pair.as)
      const unNode = findNormalizedChild(unassembled, pair.un)
      if (!asNode) continue

      const closedPos = asNode.position.clone()
      const closedQuat = asNode.quaternion.clone()
      const closedScale = asNode.scale.clone()

      let openPos: THREE.Vector3
      let openQuat: THREE.Quaternion
      let openScale: THREE.Vector3

      if (unNode) {
        // Use the GLB's exact designer-authored unassembled vertical stack aligned over the reactor axis
        openPos = new THREE.Vector3(closedPos.x, unNode.position.y, closedPos.z)
        openQuat = unNode.quaternion.clone()
        openScale = unNode.scale.clone()
      } else {
        openPos = closedPos.clone()
        openQuat = closedQuat.clone()
        openScale = closedScale.clone()
      }

      entries.push({
        object: asNode,
        openPos,
        closedPos,
        openQuat,
        closedQuat,
        openScale,
        closedScale,
        start: pair.start,
        end: pair.end,
      })
    }

    // Final locking bolts (`screws 1`) drop straight down from above to seal the reactor
    const screwsNode = findNormalizedChild(assembled, 'screws_1')
    const topSupportUn = findNormalizedChild(unassembled, 'base_support_top')
    if (screwsNode) {
      const closedPos = screwsNode.position.clone()
      const closedQuat = screwsNode.quaternion.clone()
      const closedScale = screwsNode.scale.clone()
      const topY = topSupportUn ? topSupportUn.position.y + 0.45 : closedPos.y + 2.2
      entries.push({
        object: screwsNode,
        openPos: new THREE.Vector3(closedPos.x, topY, closedPos.z),
        closedPos,
        openQuat: closedQuat.clone().multiply(
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5),
        ),
        closedQuat,
        openScale: closedScale.clone(),
        closedScale,
        start: 0.72,
        end: 0.90,
      })
    }

    // Compute exact quaternion that aligns the GLB's explosion axis (base -> screws) to world +Y (vertical)
    const alignQuat = new THREE.Quaternion()
    if (entries.length >= 2) {
      const firstOpen = entries[0].openPos.clone().applyQuaternion(assembled.quaternion)
      const lastOpen = entries[entries.length - 1].openPos.clone().applyQuaternion(assembled.quaternion)
      const axisVec = lastOpen.sub(firstOpen)
      if (axisVec.lengthSq() > 1e-6) {
        axisVec.normalize()
        alignQuat.setFromUnitVectors(axisVec, new THREE.Vector3(0, 1, 0))
      }
    }

    return {
      assembledRoot: assembled,
      morphEntries: entries,
      normalizedScale: normalizedScaleValue,
      verticalAlignQuat: alignQuat,
    }
  }, [gltf.scene])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    const pivot = pivotRef.current
    if (!pivot) return

    const dt = Math.min(delta, 0.05)
    smoothScrollRef.current = THREE.MathUtils.lerp(
      smoothScrollRef.current,
      scrollRef.current,
      reducedMotion ? 1 : 1 - Math.exp(-dt * 26),
    )

    const p = smoothScrollRef.current
    const t = state.clock.getElapsedTime()
    const isNarrow = size.width < 900

    // Measure real DOM positions of each section relative to viewport center for exact choreography:
    //   1. Hero + About        : disassemble bottom->top, stay RIGHT (+1.95)
    //   2. Skills              : stay exploded, softly faded behind translucent card, RIGHT (+1.95)
    //   3. #reactor-showcase   : glide DEAD CENTER (0), perform ONE full 360° turn (2*PI)
    //   4. #projects (RIGHT)   : glide LEFT (-1.95), reassemble cleanly ~80% -> 100% by end
    //   5. #learning (LEFT)    : glide RIGHT (+1.95), finish 100% locked closed
    //   6. #contact (Footer)   : sink smoothly behind solid footer
    const vh = window.innerHeight
    const clamp01 = (v: number) => THREE.MathUtils.clamp(v, 0, 1)

    const aboutEl = document.getElementById('about')
    const skillsEl = document.getElementById('skills')
    const showcaseEl = document.getElementById('reactor-showcase')
    const projectsEl = document.getElementById('projects')
    const learningEl = document.getElementById('learning')
    const footerEl = document.getElementById('contact')

    // Disassemble progress: 0 as Hero sits in view -> 1.0 completely right after #about finishes
    let openProgress = clamp01(p / 0.22)
    if (aboutEl) {
      const aRect = aboutEl.getBoundingClientRect()
      const startTop = vh * 0.9
      const dist = Math.max(1, aRect.height + vh * 0.25)
      openProgress = clamp01((startTop - aRect.top) / dist)
    }

    // Track #skills visibility so the centered reactor expands fully right after #about
    let inSkills = 0
    if (skillsEl) {
      const skRect = skillsEl.getBoundingClientRect()
      const vis = Math.min(skRect.bottom, vh) - Math.max(skRect.top, 0)
      inSkills = clamp01(vis / (vh * 0.45))
    }

    // Center 360° turn progress across #reactor-showcase
    let spin360 = 0
    let inShowcase = 0
    if (showcaseEl) {
      const sRect = showcaseEl.getBoundingClientRect()
      spin360 = clamp01((vh * 0.65 - sRect.top) / Math.max(1, sRect.height))
      const vis = Math.min(sRect.bottom, vh) - Math.max(sRect.top, 0)
      inShowcase = clamp01(vis / (vh * 0.55))
    }

    // Reassemble progress: hold 100% open & vertical beside #projects for a clear beat,
    // then begin closing smoothly once #projects passes the top of the viewport, finishing 100% by #learning end
    let closeProgress = 0
    if (projectsEl && learningEl) {
      const pRect = projectsEl.getBoundingClientRect()
      const lRect = learningEl.getBoundingClientRect()
      const startTop = vh * 0.08
      const totalDist = Math.max(1, lRect.bottom - pRect.top - vh * 0.45)
      closeProgress = clamp01((startTop - pRect.top) / totalDist)
    }

    // Smooth horizontal target X
    let targetX = isNarrow ? 0 : 1.95
    if (!isNarrow) {
      const center = vh * 0.52
      if (skillsEl) {
        const skRect = skillsEl.getBoundingClientRect()
        if (skRect.top < center + vh * 0.1 && skRect.bottom > center - vh * 0.1) {
          targetX = 0
        }
      }
      if (showcaseEl) {
        const sRect = showcaseEl.getBoundingClientRect()
        if (sRect.top < center + vh * 0.1 && sRect.bottom > center - vh * 0.1) {
          targetX = 0
        }
      }
      if (projectsEl) {
        const pRect = projectsEl.getBoundingClientRect()
        if (pRect.top < center + vh * 0.1 && pRect.bottom > center - vh * 0.1) {
          targetX = -1.95
        }
      }
      if (learningEl) {
        const lRect = learningEl.getBoundingClientRect()
        if (lRect.top < center + vh * 0.1) {
          targetX = 1.95
        }
      }
    }

    smoothXRef.current = THREE.MathUtils.lerp(
      smoothXRef.current,
      targetX,
      reducedMotion ? 1 : 1 - Math.exp(-dt * 5.0),
    )

    // Continuous slow idle rotation both when stopped and while scrolling
    if (!reducedMotion) {
      idleSpinRef.current += dt * 0.24
    }

    // Space-aware expansion:
    //   After #about (center #skills + #reactor-showcase) -> full 1.0x disassembly
    //   In narrower side columns -> gently tucked to 0.82x so no layer clips
    const spreadFactor = 0.82 + 0.18 * Math.max(inSkills, inShowcase)

    // Apply staggered mechanical transform for every GLB layer
    const total = Math.max(1, morphEntries.length - 1)
    let closedSum = 0
    for (let i = 0; i < morphEntries.length; i++) {
      const entry = morphEntries[i]
      // Outer layers lift off first when opening and lock down last when reassembling
      const phase = ((total - i) / total) * 0.16
      const o = easeOutQuart(clamp01((openProgress - phase) / (1 - 0.16)))
      const c = easeOutQuart(clamp01((closeProgress - (0.16 - phase)) / (1 - 0.16)))
      const localClosed = reducedMotion ? 1 : clamp01(1 - o + c)
      closedSum += localClosed

      // Pull openPos closer to closedPos when space is tighter so no layer clips out of its column
      const openX = THREE.MathUtils.lerp(entry.closedPos.x, entry.openPos.x, spreadFactor)
      const openY = THREE.MathUtils.lerp(entry.closedPos.y, entry.openPos.y, spreadFactor)
      const openZ = THREE.MathUtils.lerp(entry.closedPos.z, entry.openPos.z, spreadFactor)

      entry.object.position.set(
        THREE.MathUtils.lerp(openX, entry.closedPos.x, localClosed),
        THREE.MathUtils.lerp(openY, entry.closedPos.y, localClosed),
        THREE.MathUtils.lerp(openZ, entry.closedPos.z, localClosed),
      )
      entry.object.quaternion.slerpQuaternions(entry.openQuat, entry.closedQuat, localClosed)
      entry.object.scale.lerpVectors(entry.openScale, entry.closedScale, localClosed)
    }

    const overallClosed = morphEntries.length ? closedSum / morphEntries.length : 1

    if (coreLightRef.current) {
      const subtlePulse = reducedMotion ? 1 : 0.95 + Math.sin(t * 2.2) * 0.08
      coreLightRef.current.intensity = (2.6 + overallClosed * 4.2 + inShowcase * 1.4) * subtlePulse
    }

    const ptrX = reducedMotion ? 0 : pointerRef.current.x * 0.06
    const ptrY = reducedMotion ? 0 : pointerRef.current.y * 0.05

    const showcaseBoost = 1 + inShowcase * 0.16
    // Smoothly sink the reactor completely behind the solid footer as #contact enters view
    let footerOffsetY = 0
    let footerHide = false
    if (footerEl) {
      const fRect = footerEl.getBoundingClientRect()
      const overlap = clamp01((vh - fRect.top) / 420)
      footerOffsetY = -overlap * 2.4
      footerHide = overlap > 0.78
    }

    // When open and only half the screen is available (side columns), align explosion axis straight vertical (+Y)
    const inCenter = Math.max(inSkills, inShowcase)
    const openAmount = 1 - overallClosed
    const halfSpace = isNarrow ? 1 : clamp01(1 - inCenter)
    const verticalFactor = openAmount * halfSpace
    const baseTiltX = 0.34 + 0.24 * overallClosed
    const verticalFit = THREE.MathUtils.lerp(1, 0.78, verticalFactor)

    const responsiveScale =
      (isNarrow ? 0.60 : 0.94) *
      normalizedScale *
      (0.86 + 0.14 * overallClosed) *
      showcaseBoost *
      verticalFit

    if (axisGroupRef.current) {
      axisGroupRef.current.quaternion.slerpQuaternions(identityQuat, verticalAlignQuat, verticalFactor)
    }

    pivot.visible = !footerHide
    pivot.position.x = smoothXRef.current
    pivot.position.y = (isNarrow ? 0.15 : 0.06) + footerOffsetY
    pivot.scale.setScalar(responsiveScale)
    pivot.rotation.x = THREE.MathUtils.lerp(baseTiltX, 0, verticalFactor) + ptrY
    // Continuous scroll-linked spin + full 360° showcase turn + steady idle rotation
    pivot.rotation.y =
      -0.35 +
      p * Math.PI * 2.0 +
      spin360 * Math.PI * 2 +
      closeProgress * Math.PI * 0.65 +
      idleSpinRef.current +
      ptrX
    pivot.rotation.z = 0
  })

  return (
    <group ref={pivotRef}>
      <pointLight ref={coreLightRef} position={[0, 0, 0]} color="#ff2432" intensity={3.6} distance={10} />
      <group ref={axisGroupRef}>
        <primitive object={assembledRoot} />
      </group>
    </group>
  )
}

useGLTF.preload(MODEL_URL)

export function HardwareScene({ scrollRef }: { scrollRef: MutableRefObject<number> }) {
  const reducedMotion = useMemo(() => motionConfig.prefersReduced(), [])

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.1, 6.2], fov: 36, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.28,
        }}
      >
        <ambientLight intensity={0.36} color="#d4d8e2" />
        <directionalLight
          position={[5.5, 6.8, 4.8]}
          intensity={2.7}
          color="#f7ebd2"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-5.4, 2.2, -3.4]} intensity={2.25} color="#d93b41" />
        <pointLight position={[0, -2.6, 2.8]} intensity={2.1} color="#ff2a38" distance={14} />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.8}
            position={[0, 6, 3]}
            rotation={[Math.PI / 2.2, 0, 0]}
            scale={[10, 4, 1]}
            color="#f5e3be"
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[-6, 2, -2]}
            rotation={[0, Math.PI / 2.4, 0]}
            scale={[6, 3, 1]}
            color="#d93b41"
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            position={[6, 1.5, 1]}
            rotation={[0, -Math.PI / 2.2, 0]}
            scale={[5, 4, 1]}
            color="#ff3b47"
          />
          <Lightformer
            form="ring"
            intensity={1.35}
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={10}
            color="#354659"
          />
        </Environment>

        <Suspense fallback={null}>
          <ArcReactorRig scrollRef={scrollRef} reducedMotion={reducedMotion} />
          <ContactShadows
            position={[0, -2.15, 0]}
            opacity={0.4}
            scale={12}
            blur={2.8}
            far={6}
            color="#000000"
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
