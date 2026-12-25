import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as THREE from 'three'
import { motionConfig } from '../lib/motion-tokens'

interface SkillObj {
  id: string
  title: string
  subtitle: string
  url: string
}

const ITEMS: SkillObj[] = [
  { id: 'c', title: 'C', subtitle: 'Systems & Core Logic', url: '/images/skills-3d/skill-c.glb' },
  { id: 'python', title: 'Python', subtitle: 'Scripting & Automation', url: '/images/skills-3d/skill-python.glb' },
  { id: 'mysql', title: 'MySQL', subtitle: 'Relational Databases', url: '/images/skills-3d/skill-mysql.glb' },
  { id: 'htmlcss', title: 'HTML & CSS', subtitle: 'Web Interfaces', url: '/images/skills-3d/skill-htmlcss.glb' },
  { id: 'figma', title: 'Figma', subtitle: 'Interface Design', url: '/images/skills-3d/skill-figma.glb' },
  { id: 'ai', title: 'AI Tools & Prompting', subtitle: 'Daily Engineering Workflow', url: '/images/skills-3d/skill-ai.glb' },
]

for (const item of ITEMS) {
  useGLTF.preload(item.url)
}

// Normalizes every Sculta model to one consistent base bounding size so switching never jumps scale.
function SingleSkillModel({
  item,
  reducedMotion,
}: {
  item: SkillObj
  reducedMotion: boolean
}) {
  const gltf = useGLTF(item.url)
  const spinRef = useRef<THREE.Group>(null)

  const { cloned, fixedScale } = useMemo(() => {
    const clone = gltf.scene.clone(true)
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          const mat = mesh.material.clone()
          mat.envMapIntensity = 1.9
          if (mat.name.includes('crimson')) {
            mat.emissive = new THREE.Color('#780d14')
            mat.emissiveIntensity = 0.65
            mat.roughness = 0.16
            mat.metalness = 0.92
          } else if (mat.name.includes('gold')) {
            mat.metalness = 0.97
            mat.roughness = 0.14
          } else if (mat.name.includes('titanium')) {
            mat.metalness = 0.96
            mat.roughness = 0.16
          } else if (mat.name.includes('obsidian')) {
            mat.metalness = 0.92
            mat.roughness = 0.22
          }
          mesh.material = mat
        }
      }
    })
    clone.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    clone.position.sub(center)
    const maxDim = Math.max(size.x, size.y, size.z, 0.001)
    // Large, constant showcase scale — never animates or shrinks!
    return { cloned: clone, fixedScale: 2.95 / maxDim }
  }, [gltf.scene])

  useFrame((_, delta) => {
    const sp = spinRef.current
    if (!sp) return
    const dt = Math.min(delta, 0.05)
    sp.scale.setScalar(fixedScale)
    if (!reducedMotion) {
      sp.rotation.y += dt * 0.55
    }
    sp.rotation.x = 0.28
  })

  return (
    <group ref={spinRef} scale={fixedScale}>
      <primitive object={cloned} />
    </group>
  )
}

export function SkillsPanorama3D() {
  const reducedMotion = useMemo(() => motionConfig.prefersReduced(), [])
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const dragStartXRef = useRef<number | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const goPrev = () => setActive((prev) => (prev - 1 + ITEMS.length) % ITEMS.length)
  const goNext = () => setActive((prev) => (prev + 1) % ITEMS.length)

  // Continuous automatic rotation through all 6 Sculta models
  useEffect(() => {
    if (reducedMotion) return
    const id = window.setInterval(() => {
      if (!paused) {
        setActive((prev) => (prev + 1) % ITEMS.length)
      }
    }, 1800)
    return () => window.clearInterval(id)
  }, [paused, reducedMotion])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        goNext()
        e.preventDefault()
      } else if (e.key === 'ArrowLeft') {
        goPrev()
        e.preventDefault()
      }
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [])

  const current = ITEMS[active] ?? ITEMS[0]

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="3D Sculta skills showcase"
      className="relative w-full h-[450px] sm:h-[490px] cursor-grab active:cursor-grabbing select-none outline-none"
      onPointerDown={(e) => {
        setPaused(true)
        dragStartXRef.current = e.clientX
      }}
      onPointerUp={(e) => {
        setPaused(false)
        if (dragStartXRef.current === null) return
        const dx = e.clientX - dragStartXRef.current
        dragStartXRef.current = null
        if (dx > 40) goPrev()
        else if (dx < -40) goNext()
      }}
    >
      {/* Left / Right arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous skill"
        className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-10 rounded-full border border-[#D9A441]/30 bg-[#08070A]/75 p-2.5 text-[#F4F4F5] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next skill"
        className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-10 rounded-full border border-[#D9A441]/30 bg-[#08070A]/75 p-2.5 text-[#F4F4F5] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 5.4], fov: 38, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.32,
        }}
      >
        <ambientLight intensity={0.34} color="#e2e5ec" />
        <directionalLight position={[4.5, 6.5, 5.2]} intensity={3.1} color="#fff2d6" />
        <directionalLight position={[-5.2, 2.2, -1.5]} intensity={2.6} color="#ff2e3a" />
        <directionalLight position={[0, -3.5, 4.0]} intensity={1.35} color="#ffd080" />
        <pointLight position={[0, 1.8, 3.8]} intensity={1.6} color="#ffffff" distance={10} />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={3.4}
            position={[0, 6, 3]}
            rotation={[Math.PI / 2.2, 0, 0]}
            scale={[10, 4, 1]}
            color="#fff2d6"
          />
          <Lightformer
            form="rect"
            intensity={2.6}
            position={[-6, 1.5, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 3.5, 1]}
            color="#ff2b38"
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[6, 1.5, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[6, 3.5, 1]}
            color="#f0c265"
          />
          <Lightformer
            form="ring"
            intensity={1.5}
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={10}
            color="#4a5060"
          />
        </Environment>

        <Suspense fallback={null}>
          <SingleSkillModel key={current.id} item={current} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>

      {/* Minimal caption + dots */}
      <div className="absolute bottom-3 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none">
        <div className="text-center">
          <div className="text-lg font-medium text-[#F4F4F5]">{current.title}</div>
          <div className="text-xs text-[#988F91]">{current.subtitle}</div>
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          <span className="font-mono-meta text-[11px] text-[#988F91] mr-1">
            {String(active + 1).padStart(2, '0')} / {String(ITEMS.length).padStart(2, '0')}
          </span>
          {ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Show ${item.title}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === active ? 'w-5 bg-[#D9A441]' : 'w-1.5 bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
