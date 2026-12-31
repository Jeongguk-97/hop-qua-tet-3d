'use client'

import { Suspense, useEffect, useMemo, useRef, type ComponentRef, type RefObject } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls, useTexture } from '@react-three/drei'
import { COVERS_BY_ID, FLAVORS, FLAVORS_BY_ID, type BoxSize, type CardTheme, type CoverId, type ViewMode } from '@/lib/gift-data'
import { createCardTexture, createCoverTexture, createLidInnerTexture, createSideTexture } from '@/lib/gift-textures'

const PACK_W = 1
const PACK_D = PACK_W / 0.693
const PACK_H = 0.34
const FIT = 0.025
const T = 0.07
const DIV = 0.045
const FLOOR_Y = 0.08
const H = FLOOR_Y + PACK_H + 0.1
const LID_H = 0.24
const LID_OVERLAP = 0.12
const GOLD = '#D4AF37'
const CREAM = '#FFF0DC'
const FOV = 32

FLAVORS.forEach((f) => useTexture.preload(f.image))

type Controls = ComponentRef<typeof OrbitControls>

function boxDims(size: BoxSize) {
  const cols = size === 4 ? 2 : 3
  const cw = PACK_W + FIT * 2
  const cd = PACK_D + FIT * 2
  const iw = cols * cw + (cols - 1) * DIV
  const id = 2 * cd + DIV
  return { cols, cw, cd, iw, id, W: iw + 2 * T, D: id + 2 * T }
}

function useCanvasTexture(factory: () => THREE.Texture, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tex = useMemo(factory, deps)
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

function setCursor(value: string) {
  document.body.style.cursor = value
}

function Pack({ flavorId, selected }: { flavorId: string; selected: boolean }) {
  const flavor = FLAVORS_BY_ID[flavorId]
  const front = useTexture(flavor.image)
  useMemo(() => {
    front.colorSpace = THREE.SRGBColorSpace
    front.anisotropy = 8
    front.needsUpdate = true
  }, [front])
  const group = useRef<THREE.Group>(null)
  const progress = useRef(0)

  useEffect(() => {
    progress.current = 0
  }, [flavorId])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    progress.current = Math.min(1, progress.current + dt * 2.4)
    const e = 1 - Math.pow(1 - progress.current, 3)
    const target = (selected ? 0.08 : 0) + (1 - e) * 0.9
    g.position.y = THREE.MathUtils.damp(g.position.y, target, 12, dt)
  })

  return (
    <group ref={group} position={[0, 0.9, 0]}>
      <mesh castShadow receiveShadow position={[0, PACK_H / 2, 0]}>
        <boxGeometry args={[PACK_W, PACK_H, PACK_D]} />
        {[0, 1, 3, 4, 5].map((i) => (
          <meshStandardMaterial key={i} attach={`material-${i}`} color={i === 4 ? flavor.color : CREAM} roughness={0.45} />
        ))}
        <meshPhysicalMaterial
          attach="material-2"
          map={front}
          roughness={0.35}
          clearcoat={0.6}
          clearcoatRoughness={0.3}
          emissive={GOLD}
          emissiveIntensity={selected ? 0.1 : 0}
        />
      </mesh>
    </group>
  )
}

function Slot({
  index,
  flavorId,
  position,
  w,
  d,
  selected,
  onSelect,
}: {
  index: number
  flavorId: string | null
  position: [number, number, number]
  w: number
  d: number
  selected: boolean
  onSelect: (i: number) => void
}) {
  return (
    <group
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onSelect(index)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor('pointer')
      }}
      onPointerOut={() => setCursor('auto')}
    >
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color={selected ? '#9A1420' : '#B8922A'} metalness={selected ? 0.1 : 0.5} roughness={0.4} />
      </mesh>
      {flavorId && (
        <Suspense fallback={null}>
          <Pack flavorId={flavorId} selected={selected} />
        </Suspense>
      )}
    </group>
  )
}

function GoldTray({ size }: { size: BoxSize }) {
  const { cols, iw, id, cw } = boxDims(size)
  const dividerH = PACK_H * 0.72
  const gold = <meshStandardMaterial color={GOLD} metalness={0.65} roughness={0.3} />
  const verticals = Array.from({ length: cols - 1 }, (_, i) => -iw / 2 + (i + 1) * (cw + DIV) - DIV / 2)
  const lining = 0.012
  const liningH = H - FLOOR_Y

  return (
    <group>
      <mesh receiveShadow position={[0, FLOOR_Y - 0.015, 0]}>
        <boxGeometry args={[iw, 0.03, id]} />
        {gold}
      </mesh>
      <mesh castShadow receiveShadow position={[0, FLOOR_Y + dividerH / 2, 0]}>
        <boxGeometry args={[iw, dividerH, DIV]} />
        {gold}
      </mesh>
      {verticals.map((x) => (
        <mesh key={x} castShadow receiveShadow position={[x, FLOOR_Y + dividerH / 2, 0]}>
          <boxGeometry args={[DIV, dividerH, id]} />
          {gold}
        </mesh>
      ))}
      {[
        { p: [0, FLOOR_Y + liningH / 2, id / 2 - lining / 2], s: [iw, liningH, lining] },
        { p: [0, FLOOR_Y + liningH / 2, -id / 2 + lining / 2], s: [iw, liningH, lining] },
        { p: [iw / 2 - lining / 2, FLOOR_Y + liningH / 2, 0], s: [lining, liningH, id] },
        { p: [-iw / 2 + lining / 2, FLOOR_Y + liningH / 2, 0], s: [lining, liningH, id] },
      ].map(({ p, s }, i) => (
        <mesh key={i} receiveShadow position={p as [number, number, number]}>
          <boxGeometry args={s as [number, number, number]} />
          {gold}
        </mesh>
      ))}
    </group>
  )
}

function BoxBase({ size, cover }: { size: BoxSize; cover: CoverId }) {
  const { W, D } = boxDims(size)
  const c = COVERS_BY_ID[cover]
  const sideTex = useCanvasTexture(() => createSideTexture(cover, c.base, c.trim), [cover])
  const walls: { p: [number, number, number]; s: [number, number, number] }[] = [
    { p: [0, H / 2, D / 2 - T / 2], s: [W, H, T] },
    { p: [0, H / 2, -D / 2 + T / 2], s: [W, H, T] },
    { p: [W / 2 - T / 2, H / 2, 0], s: [T, H, D - 2 * T] },
    { p: [-W / 2 + T / 2, H / 2, 0], s: [T, H, D - 2 * T] },
  ]
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.025, 0]}>
        <boxGeometry args={[W, 0.05, D]} />
        <meshStandardMaterial color={c.base === CREAM ? '#790B13' : c.base} roughness={0.6} />
      </mesh>
      {walls.map((w, i) => (
        <mesh key={i} castShadow receiveShadow position={w.p}>
          <boxGeometry args={w.s} />
          <meshStandardMaterial map={sideTex} roughness={0.55} metalness={0.05} />
        </mesh>
      ))}
    </group>
  )
}

function Lid({ size, cover, open }: { size: BoxSize; cover: CoverId; open: boolean }) {
  const { W, D } = boxDims(size)
  const LW = W + 0.05
  const LD = D + 0.05
  const c = COVERS_BY_ID[cover]
  const topTex = useCanvasTexture(() => createCoverTexture(cover, LW / LD), [cover, size])
  const innerTex = useCanvasTexture(() => createLidInnerTexture(LW / LD), [size])
  const pivot = useRef<THREE.Group>(null)

  useFrame((_, dt) => {
    const g = pivot.current
    if (!g) return
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, open ? -1.92 : 0, 4, dt)
    g.position.y = THREE.MathUtils.damp(g.position.y, open ? H + 0.1 : H, 4, dt)
  })

  const sideColor = cover === 'gam-vang' ? '#790B13' : c.base

  return (
    <group ref={pivot} position={[0, H, -LD / 2]}>
      <mesh castShadow receiveShadow position={[0, LID_H / 2 - LID_OVERLAP, LD / 2]}>
        <boxGeometry args={[LW, LID_H, LD]} />
        <meshStandardMaterial attach="material-0" color={sideColor} roughness={0.5} />
        <meshStandardMaterial attach="material-1" color={sideColor} roughness={0.5} />
        <meshPhysicalMaterial attach="material-2" map={topTex} roughness={0.42} clearcoat={0.4} clearcoatRoughness={0.4} />
        <meshStandardMaterial attach="material-3" map={innerTex} roughness={0.5} />
        <meshStandardMaterial attach="material-4" color={sideColor} roughness={0.5} />
        <meshStandardMaterial attach="material-5" color={sideColor} roughness={0.5} />
      </mesh>
    </group>
  )
}

function GreetingCard({ x, z, theme, message, sender }: { x: number; z: number; theme: CardTheme; message: string; sender: string }) {
  const tex = useCanvasTexture(() => createCardTexture(theme, message, sender), [theme, message, sender])
  const edge = theme === 'red' ? '#790B13' : GOLD
  const groupRef = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (groupRef.current) groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, x, 6, dt)
  })
  return (
    <group ref={groupRef} position={[x, 0, z]} rotation={[0, -0.38, 0]}>
      <group rotation={[-0.22, 0, 0]}>
        <mesh castShadow position={[0, 0.5, 0]}>
          <boxGeometry args={[1.4, 0.96, 0.025]} />
          {[0, 1, 2, 3, 5].map((i) => (
            <meshStandardMaterial key={i} attach={`material-${i}`} color={edge} />
          ))}
          <meshStandardMaterial attach="material-4" map={tex} roughness={0.55} />
        </mesh>
      </group>
    </group>
  )
}

const VIEW_DIRS: Record<ViewMode, [number, number, number]> = {
  cover: [0.05, 0.42, 1],
  open: [0.06, 1.05, 0.78],
  orbit: [1, 0.62, 1],
}

function CameraRig({
  mode,
  size: boxSize,
  controlsRef,
  angleRef,
}: {
  mode: ViewMode
  size: BoxSize
  controlsRef: RefObject<Controls | null>
  angleRef: RefObject<HTMLSpanElement | null>
}) {
  const { camera, size } = useThree()
  const animating = useRef(true)
  const targetPos = useMemo(() => new THREE.Vector3(), [])
  const targetLook = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    animating.current = true
  }, [mode, boxSize, size.width, size.height])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const stop = () => {
      animating.current = false
    }
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controlsRef])

  useFrame((_, dt) => {
    const controls = controlsRef.current
    if (!controls) return
    if (animating.current) {
      const { W, D } = boxDims(boxSize)
      const minX = -W / 2
      const maxX = W / 2 + 1.55
      const halfW = (maxX - minX) / 2
      const open = mode === 'open'
      const top = open ? H + D * 1.0 : H + 0.2
      const halfH = open ? (top + D * 0.5) / 2 : Math.max(top, D * 0.45)
      const centerY = open ? top * 0.48 : H * 0.55
      const centerZ = open ? -D * 0.12 : 0
      targetLook.set((minX + maxX) / 2, centerY, centerZ)

      const aspect = size.width / Math.max(size.height, 1)
      const vHalf = THREE.MathUtils.degToRad(FOV / 2)
      const hHalf = Math.atan(Math.tan(vHalf) * aspect)
      const radiusW = mode === 'orbit' ? Math.hypot(halfW, D / 2) : halfW
      const dist = Math.max(radiusW / Math.tan(hHalf), halfH / Math.tan(vHalf)) * 1.18 + D * 0.45

      targetPos.set(...VIEW_DIRS[mode]).normalize().multiplyScalar(dist).add(targetLook)
      const k = 1 - Math.exp(-dt * 3.2)
      camera.position.lerp(targetPos, k)
      controls.target.lerp(targetLook, k)
      if (camera.position.distanceTo(targetPos) < 0.01) animating.current = false
    }
    if (angleRef.current) {
      const deg = (THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()) + 360) % 360
      angleRef.current.textContent = `${Math.round(deg)}°`
    }
  })

  return null
}

export interface GiftBoxSceneProps {
  size: BoxSize
  slots: (string | null)[]
  selectedSlot: number
  onSelectSlot: (i: number) => void
  cover: CoverId
  cardTheme: CardTheme
  message: string
  sender: string
  mode: ViewMode
  angleRef: RefObject<HTMLSpanElement | null>
}

export default function GiftBoxScene(props: GiftBoxSceneProps) {
  const { size, slots, selectedSlot, onSelectSlot, cover, cardTheme, message, sender, mode, angleRef } = props
  const controlsRef = useRef<Controls>(null)
  const webgl2 = useMemo(() => !!document.createElement('canvas').getContext('webgl2'), [])
  const { cols, W, D, iw, id, cw, cd } = boxDims(size)

  if (!webgl2) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <p className="max-w-sm rounded-lg border border-foreground/20 bg-deep/70 px-4 py-3 text-center text-sm leading-relaxed">
          Trình duyệt của bạn chưa hỗ trợ WebGL2 nên không hiển thị được mô hình 3D. Bạn vẫn có thể chọn vị và đặt hàng ở bảng bên cạnh.
        </p>
      </div>
    )
  }

  const slotPositions = slots.map((_, i) => {
    const c = i % cols
    const r = Math.floor(i / cols)
    const x = -iw / 2 + cw / 2 + c * (cw + DIV)
    const z = -id / 2 + cd / 2 + r * (cd + DIV)
    return [x, FLOOR_Y, z] as [number, number, number]
  })

  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0.6, 4, 9], fov: FOV }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight
        castShadow
        position={[3, 9, 6]}
        intensity={1.7}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 3, -5]} intensity={0.8} color="#FFD98A" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, 2]} scale={[10, 3, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} position={[-5, 2, 1]} scale={[3, 6, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#FFE2A8" position={[5, 2, -1]} scale={[3, 6, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>

      <group>
        <BoxBase size={size} cover={cover} />
        <GoldTray size={size} />
        {slots.map((flavorId, i) => (
          <Slot
            key={`${size}-${i}`}
            index={i}
            flavorId={flavorId}
            position={slotPositions[i]}
            w={cw}
            d={cd}
            selected={i === selectedSlot}
            onSelect={onSelectSlot}
          />
        ))}
        <Lid size={size} cover={cover} open={mode === 'open'} />
        <GreetingCard x={W / 2 + 0.85} z={D * 0.18} theme={cardTheme} message={message} sender={sender} />
      </group>

      <ContactShadows position={[0, 0, 0]} scale={16} blur={2.4} opacity={0.55} far={4} color="#2A0306" />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        minDistance={3.5}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.1}
        autoRotate={mode === 'orbit'}
        autoRotateSpeed={1.6}
      />
      <CameraRig mode={mode} size={size} controlsRef={controlsRef} angleRef={angleRef} />
    </Canvas>
  )
}
