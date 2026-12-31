'use client'

import dynamic from 'next/dynamic'
import { useMemo, useRef, useState } from 'react'
import { BOX_PRICES, COVERS_BY_ID, DEFAULT_MESSAGE, FLAVORS_BY_ID, type BoxSize, type CardTheme, type CoverId, type Preset, type ViewMode } from '@/lib/gift-data'
import { ViewModeBar } from './view-mode-bar'
import { ControlPanel } from './control-panel'
import { SummaryDialog } from './summary-dialog'

const GiftBoxScene = dynamic(() => import('./gift-box-scene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <p className="text-sm font-bold tracking-widest text-foreground/70">ĐANG MỞ HỘP QUÀ…</p>
    </div>
  ),
})

export function GiftConfigurator() {
  const [size, setSize] = useState<BoxSize>(6)
  const [slots, setSlots] = useState<(string | null)[]>(['xoai-say-deo', 'chuoi-say-gion', 'man-say-deo', null, null, null])
  const [selectedSlot, setSelectedSlot] = useState(3)
  const [cover, setCover] = useState<CoverId>('do-son')
  const [cardTheme, setCardTheme] = useState<CardTheme>('red')
  const [message, setMessage] = useState(DEFAULT_MESSAGE)
  const [sender, setSender] = useState('Gia đình Quyết Thanh')
  const [mode, setMode] = useState<ViewMode>('open')
  const [showWarning, setShowWarning] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const angleRef = useRef<HTMLSpanElement>(null)

  const price = useMemo(() => {
    const flavors = slots.reduce((sum, id) => sum + (id ? FLAVORS_BY_ID[id].price : 0), 0)
    const box = BOX_PRICES[size]
    const coverPrice = COVERS_BY_ID[cover].price
    return { box, cover: coverPrice, flavors, total: box + coverPrice + flavors }
  }, [slots, size, cover])

  const emptyCount = slots.filter((s) => !s).length

  const changeSize = (next: BoxSize) => {
    if (next === size) return
    setSize(next)
    setSlots((prev) => Array.from({ length: next }, (_, i) => prev[i] ?? null))
    setSelectedSlot((s) => Math.min(s, next - 1))
    setShowWarning(false)
  }

  const selectSlot = (i: number) => {
    setSelectedSlot(i)
    setMode('open')
  }

  const pickFlavor = (flavorId: string) => {
    const next = slots.map((s, i) => (i === selectedSlot ? flavorId : s))
    setSlots(next)
    setMode('open')
    const nextEmpty = next.findIndex((s, i) => !s && i > selectedSlot)
    const anyEmpty = next.findIndex((s) => !s)
    if (nextEmpty !== -1) setSelectedSlot(nextEmpty)
    else if (anyEmpty !== -1) setSelectedSlot(anyEmpty)
    if (next.every(Boolean)) setShowWarning(false)
  }

  const clearSlot = (i: number) => {
    setSlots((prev) => prev.map((s, idx) => (idx === i ? null : s)))
    setSelectedSlot(i)
  }

  const applyPreset = (preset: Preset) => {
    setSize(preset.size)
    setSlots([...preset.flavors])
    setSelectedSlot(0)
    setMode('open')
    setShowWarning(false)
  }

  const addToCart = () => {
    if (emptyCount > 0) {
      setShowWarning(true)
      setMode('open')
      setSelectedSlot(slots.findIndex((s) => !s))
      return
    }
    setShowWarning(false)
    setSummaryOpen(true)
  }

  return (
    <div className="flex flex-col md:h-[calc(100dvh-3.5rem)] md:flex-row md:overflow-hidden">
      <section aria-label="Mô hình hộp quà 3D" className="relative h-[72dvh] min-h-[420px] flex-1 overflow-hidden md:h-full md:min-h-0">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex select-none flex-col items-center justify-center overflow-hidden">
          <span className="text-[30vw] font-black leading-[0.8] tracking-tighter text-deep md:text-[22vw] lg:text-[18vw]">TẾT</span>
          <span className="text-[30vw] font-black leading-[0.8] tracking-tighter text-deep md:text-[22vw] lg:text-[18vw]">2027</span>
        </div>

        <div className="absolute inset-0">
          <GiftBoxScene
            size={size}
            slots={slots}
            selectedSlot={selectedSlot}
            onSelectSlot={selectSlot}
            cover={cover}
            cardTheme={cardTheme}
            message={message}
            sender={sender}
            mode={mode}
            angleRef={angleRef}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4 lg:p-6">
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold tracking-[0.3em] text-secondary">HTX QUYẾT THANH · MỘC CHÂU</p>
            <h1 className="text-balance text-2xl font-black tracking-tight lg:text-4xl">Hộp quà của bạn</h1>
            <p className="text-xs text-foreground/70">
              Hộp {size} ngăn · đã xếp {size - emptyCount}/{size}
            </p>
          </div>
          <div className="flex flex-col items-end">
            <span ref={angleRef} aria-live="off" className="text-2xl font-black tabular-nums text-foreground">
              0°
            </span>
            <span className="text-[10px] font-bold tracking-[0.25em] text-foreground/60">GÓC XOAY</span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 p-4">
          <p className="text-[10px] font-bold tracking-[0.25em] text-foreground/60">KÉO ĐỂ XOAY · CHẠM VÀO NGĂN ĐỂ CHỌN</p>
          <ViewModeBar mode={mode} onChange={setMode} />
        </div>
      </section>

      <ControlPanel
        size={size}
        onSizeChange={changeSize}
        selectedSlot={selectedSlot}
        onSelectSlot={selectSlot}
        onClearSlot={clearSlot}
        slots={slots}
        onPickFlavor={pickFlavor}
        onPreset={applyPreset}
        cover={cover}
        onCoverChange={setCover}
        cardTheme={cardTheme}
        onCardThemeChange={setCardTheme}
        message={message}
        onMessageChange={setMessage}
        sender={sender}
        onSenderChange={setSender}
        price={price}
        emptyCount={emptyCount}
        showWarning={showWarning}
        onAddToCart={addToCart}
      />

      <SummaryDialog
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        size={size}
        slots={slots}
        cover={cover}
        cardTheme={cardTheme}
        message={message}
        sender={sender}
        total={price.total}
      />
    </div>
  )
}
