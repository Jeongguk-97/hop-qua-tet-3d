import { Gift, PackageOpen, Rotate3d } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ViewMode } from '@/lib/gift-data'

const MODES: { id: ViewMode; label: string; Icon: typeof Gift }[] = [
  { id: 'cover', label: 'Xem bìa hộp', Icon: Gift },
  { id: 'open', label: 'Mở nắp 3D', Icon: PackageOpen },
  { id: 'orbit', label: 'Xoay 360°', Icon: Rotate3d },
]

export function ViewModeBar({ mode, onChange }: { mode: ViewMode; onChange: (m: ViewMode) => void }) {
  return (
    <div role="radiogroup" aria-label="Chế độ góc nhìn" className="flex w-fit gap-1 self-center rounded-full border border-foreground/20 bg-deep/70 p-1 backdrop-blur">
      {MODES.map(({ id, label, Icon }) => {
        const active = id === mode
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cn(
              'flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold transition-colors sm:px-4 sm:text-sm',
              active ? 'bg-card text-primary' : 'text-foreground/80 hover:text-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        )
      })}
    </div>
  )
}
