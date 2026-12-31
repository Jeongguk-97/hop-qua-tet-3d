'use client'

import Image from 'next/image'
import { useState, type ReactNode } from 'react'
import { Check, ShoppingBag, Sparkles, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  COVERS,
  FILTERS,
  FLAVORS,
  PRESETS,
  formatVnd,
  type BoxSize,
  type CardTheme,
  type CoverId,
  type FilterId,
  type Preset,
} from '@/lib/gift-data'
import { SlotStrip } from './slot-strip'

interface ControlPanelProps {
  size: BoxSize
  onSizeChange: (s: BoxSize) => void
  selectedSlot: number
  onSelectSlot: (i: number) => void
  onClearSlot: (i: number) => void
  slots: (string | null)[]
  onPickFlavor: (id: string) => void
  onPreset: (p: Preset) => void
  cover: CoverId
  onCoverChange: (c: CoverId) => void
  cardTheme: CardTheme
  onCardThemeChange: (t: CardTheme) => void
  message: string
  onMessageChange: (m: string) => void
  sender: string
  onSenderChange: (s: string) => void
  price: { box: number; cover: number; flavors: number; total: number }
  emptyCount: number
  showWarning: boolean
  onAddToCart: () => void
}

function Section({ step, title, aside, children }: { step: number; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-foreground/15 px-5 py-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xs font-black tracking-[0.2em] text-foreground">
          {step}. {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

const COVER_SWATCH: Record<CoverId, string> = {
  'do-son': 'bg-[linear-gradient(115deg,var(--primary)_62%,var(--secondary)_62%)]',
  'gam-vang': 'bg-[linear-gradient(115deg,var(--secondary)_62%,var(--primary)_62%)]',
  'toi-gian': 'bg-[linear-gradient(115deg,var(--card)_62%,var(--primary)_62%)]',
}

const fieldClass =
  'rounded-lg border border-foreground/20 bg-foreground/5 px-3 py-2 text-sm text-foreground outline-none placeholder:text-foreground/40 focus:border-secondary'

export function ControlPanel(props: ControlPanelProps) {
  const [filter, setFilter] = useState<FilterId>('all')
  const visible = filter === 'all' ? FLAVORS : FLAVORS.filter((f) => f.tags.includes(filter as never))
  const currentId = props.slots[props.selectedSlot]
  const filled = props.slots.length - props.emptyCount

  return (
    <aside
      aria-label="Tùy chỉnh hộp quà"
      className="flex w-full flex-col bg-deep text-foreground md:h-full md:w-[340px] md:shrink-0 md:border-l md:border-foreground/15 lg:w-[420px]"
    >
      <div className="flex-1 md:overflow-y-auto">
        <Section step={1} title="QUY CÁCH HỘP">
          <div className="grid grid-cols-2 gap-2">
            {([4, 6] as BoxSize[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={props.size === s}
                onClick={() => props.onSizeChange(s)}
                className={cn(
                  'flex flex-col items-start rounded-lg border px-4 py-3 text-left transition-colors',
                  props.size === s ? 'border-card bg-card text-primary' : 'border-foreground/20 hover:border-foreground/50',
                )}
              >
                <span className="text-lg font-black">Hộp {s} ngăn</span>
                <span className="text-xs opacity-75">{s === 4 ? 'Khay 2×2' : 'Khay 3×2'}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => props.onPreset(p)}
                className="flex items-center gap-1.5 rounded-full border border-secondary/70 px-3 py-1.5 text-xs font-bold text-secondary transition-colors hover:bg-secondary hover:text-deep"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                {p.name}
              </button>
            ))}
          </div>
        </Section>

        <Section step={2} title="NGĂN HỘP" aside={<span className="text-xs text-foreground/70">Đã xếp {filled}/{props.slots.length}</span>}>
          <SlotStrip
            slots={props.slots}
            selected={props.selectedSlot}
            highlightEmpty={props.showWarning}
            onSelect={props.onSelectSlot}
            onClear={props.onClearSlot}
          />
        </Section>

        <Section
          step={3}
          title="CHỌN VỊ"
          aside={
            <span className="text-xs text-foreground/70">
              cho <strong className="text-secondary">Ngăn {props.selectedSlot + 1}</strong>
            </span>
          }
        >
          <div role="radiogroup" aria-label="Lọc theo vị" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors',
                  filter === f.id ? 'bg-secondary text-deep' : 'bg-foreground/10 text-foreground/80 hover:text-foreground',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {visible.map((f) => {
              const active = f.id === currentId
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => props.onPickFlavor(f.id)}
                    aria-label={`Đặt ${f.name} vào ngăn ${props.selectedSlot + 1}, ${f.weight}, ${formatVnd(f.price)}`}
                    className={cn(
                      'relative flex h-full w-full items-center gap-2.5 rounded-lg border p-2 text-left transition-colors',
                      active ? 'border-card bg-foreground/15' : 'border-foreground/15 bg-foreground/5 hover:border-foreground/40',
                    )}
                  >
                    <Image src={f.image} alt="" width={44} height={63} className="h-[63px] w-11 shrink-0 rounded-sm object-cover shadow-md" />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-sm font-bold leading-tight">{f.name}</span>
                      <span className="text-xs text-foreground/70">
                        {f.weight} · <strong className="text-foreground">{formatVnd(f.price)}</strong>
                      </span>
                    </span>
                    {active && <Check className="absolute right-1.5 top-1.5 size-3.5 text-secondary" aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </Section>

        <Section step={4} title="MẪU BÌA HỘP">
          <div className="grid grid-cols-3 gap-2">
            {COVERS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={props.cover === c.id}
                onClick={() => props.onCoverChange(c.id)}
                className={cn(
                  'flex flex-col gap-2 rounded-lg border p-2 text-left transition-colors',
                  props.cover === c.id ? 'border-card bg-foreground/10' : 'border-foreground/15 hover:border-foreground/40',
                )}
              >
                <span className={cn('aspect-[4/3] w-full rounded border border-foreground/20', COVER_SWATCH[c.id])} aria-hidden="true" />
                <span className="text-xs font-bold leading-tight">{c.name}</span>
                <span className="text-[11px] text-foreground/70">{c.price ? `+${formatVnd(c.price)}` : 'Miễn phí'}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section step={5} title="THIỆP CHÚC TẾT 2027">
          <div className="grid grid-cols-2 gap-2">
            {(['red', 'gold'] as CardTheme[]).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={props.cardTheme === t}
                onClick={() => props.onCardThemeChange(t)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold transition-colors',
                  props.cardTheme === t ? 'border-card bg-foreground/10' : 'border-foreground/15 text-foreground/80 hover:border-foreground/40',
                )}
              >
                <span className={cn('size-5 rounded border border-secondary', t === 'red' ? 'bg-primary' : 'bg-secondary')} aria-hidden="true" />
                {t === 'red' ? 'Thiệp Đỏ' : 'Thiệp Vàng'}
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between text-xs font-bold">
              Lời chúc <span className="font-normal text-foreground/60">{props.message.length}/120</span>
            </span>
            <textarea
              value={props.message}
              maxLength={120}
              rows={3}
              onChange={(e) => props.onMessageChange(e.target.value)}
              className={cn(fieldClass, 'resize-none leading-relaxed')}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold">Người gửi</span>
            <input value={props.sender} maxLength={40} onChange={(e) => props.onSenderChange(e.target.value)} className={fieldClass} />
          </label>
        </Section>
      </div>

      <div className="sticky bottom-0 flex flex-col gap-2 border-t border-foreground/15 bg-deep px-5 py-4">
        <dl className="flex flex-col gap-1 text-xs text-foreground/75">
          <div className="flex justify-between">
            <dt>Vỏ hộp {props.size} ngăn</dt>
            <dd className="tabular-nums">{formatVnd(props.price.box)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Mứt sấy ({filled} gói)</dt>
            <dd className="tabular-nums">{formatVnd(props.price.flavors)}</dd>
          </div>
          {props.price.cover > 0 && (
            <div className="flex justify-between">
              <dt>Bìa hộp</dt>
              <dd className="tabular-nums">{formatVnd(props.price.cover)}</dd>
            </div>
          )}
          <div className="mt-1 flex items-baseline justify-between text-foreground">
            <dt className="text-sm font-bold">Tổng cộng</dt>
            <dd className="text-2xl font-black tabular-nums">{formatVnd(props.price.total)}</dd>
          </div>
        </dl>

        {props.showWarning && props.emptyCount > 0 && (
          <p role="alert" className="flex items-start gap-2 rounded-lg border border-secondary bg-secondary/15 px-3 py-2 text-xs text-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
            Hộp còn {props.emptyCount} ngăn trống. Bạn chọn thêm vị để đủ {props.slots.length}/{props.slots.length} ngăn nhé.
          </p>
        )}

        <button
          type="button"
          onClick={props.onAddToCart}
          className="flex items-center justify-center gap-2 rounded-lg bg-card px-5 py-3.5 text-base font-black text-primary transition-colors hover:bg-secondary"
        >
          <ShoppingBag className="size-5" aria-hidden="true" />
          Thêm cả combo vào giỏ hàng
        </button>
      </div>
    </aside>
  )
}
