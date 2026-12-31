import Image from 'next/image'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FLAVORS_BY_ID } from '@/lib/gift-data'

interface SlotStripProps {
  slots: (string | null)[]
  selected: number
  highlightEmpty: boolean
  onSelect: (i: number) => void
  onClear: (i: number) => void
}

export function SlotStrip({ slots, selected, highlightEmpty, onSelect, onClear }: SlotStripProps) {
  return (
    <ul className={'grid grid-cols-2 gap-2'}>
      {slots.map((id, i) => {
        const flavor = id ? FLAVORS_BY_ID[id] : null
        const active = i === selected
        return (
          <li key={i} className="relative">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-pressed={active}
              aria-label={flavor ? `Ngăn ${i + 1}: ${flavor.name}` : `Ngăn ${i + 1}: trống`}
              className={cn(
                'flex h-full w-full items-center gap-2.5 rounded-lg border p-2 text-left transition-colors',
                active ? 'border-card bg-foreground/15' : 'border-foreground/15 bg-foreground/5 hover:border-foreground/40',
                !flavor && highlightEmpty && !active && 'border-dashed border-secondary',
              )}
            >
              {flavor ? (
                <Image
                  src={flavor.image}
                  alt=""
                  width={44}
                  height={63}
                  className="h-[63px] w-11 shrink-0 rounded-sm object-cover shadow-md"
                />
              ) : (
                <span className="flex h-[63px] w-11 shrink-0 items-center justify-center rounded-sm border border-dashed border-foreground/40">
                  <Plus className="size-4 text-foreground/60" aria-hidden="true" />
                </span>
              )}
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[10px] font-bold tracking-widest text-foreground/60">NGĂN {i + 1}</span>
                <span className={cn('text-sm font-bold leading-tight', !flavor && (highlightEmpty ? 'text-secondary' : 'text-foreground/70'))}>
                  {flavor ? flavor.name : 'Trống'}
                </span>
              </span>
            </button>
            {flavor && (
              <button
                type="button"
                onClick={() => onClear(i)}
                aria-label={`Bỏ ${flavor.name} khỏi ngăn ${i + 1}`}
                className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-card text-primary shadow hover:bg-secondary"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
