'use client'

import { useEffect, useRef } from 'react'
import { CircleCheck, X } from 'lucide-react'
import { COVERS_BY_ID, FLAVORS_BY_ID, formatVnd, type BoxSize, type CardTheme, type CoverId } from '@/lib/gift-data'

interface SummaryDialogProps {
  open: boolean
  onClose: () => void
  size: BoxSize
  slots: (string | null)[]
  cover: CoverId
  cardTheme: CardTheme
  message: string
  sender: string
  total: number
}

export function SummaryDialog({ open, onClose, size, slots, cover, cardTheme, message, sender, total }: SummaryDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const sentRef = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()

      if (!sentRef.current && typeof window !== 'undefined' && window.parent !== window) {
        const itemIds = slots.filter((id): id is string => Boolean(id))
        window.parent.postMessage(
          {
            type: 'HTX_QT_ADD_GIFT_BOX',
            payload: {
              boxType: `${size}-ngan`, // '4-ngan' hoặc '6-ngan'
              designId: cover,
              designName: COVERS_BY_ID[cover]?.name ?? cover,
              itemIds,
              card: {
                template: cardTheme === 'red' ? 'Thiệp đỏ' : 'Thiệp vàng',
                message: message || '',
                signature: sender || '',
              },
            },
          },
          '*'
        )
        sentRef.current = true
      }
    }

    if (!open) {
      sentRef.current = false
      if (dialog.open) dialog.close()
    }
  }, [open, size, slots, cover, cardTheme, message, sender])

  return (
    <dialog
      ref={ref}
      onClose={() => {
        sentRef.current = false
        onClose()
      }}
      aria-labelledby="summary-title"
      className="m-auto w-[min(92vw,480px)] rounded-xl border-2 border-secondary bg-card p-0 text-card-foreground backdrop:bg-deep/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <CircleCheck className="size-7 text-primary" aria-hidden="true" />
            <h2 id="summary-title" className="text-xl font-black text-primary">
              Đã thêm vào giỏ hàng
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng" className="rounded-full p-1 text-primary hover:bg-muted">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-1 text-sm">
          <p className="font-bold text-primary">
            Hộp {size} ngăn · {COVERS_BY_ID[cover].name}
          </p>
          <ol className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {slots.map((id, i) => {
              const f = id ? FLAVORS_BY_ID[id] : null
              return (
                <li key={i} className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: f?.color }} aria-hidden="true" />
                  {f?.name}
                </li>
              )
            })}
          </ol>
        </div>

        <figure className={`rounded-lg border-2 border-secondary p-4 ${cardTheme === 'red' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-deep'}`}>
          <figcaption className="text-xs font-black tracking-widest">THIỆP {cardTheme === 'red' ? 'ĐỎ' : 'VÀNG'}</figcaption>
          <blockquote className="mt-2 text-pretty text-sm leading-relaxed">{message || '—'}</blockquote>
          {sender && <p className="mt-2 text-right text-sm font-bold italic">— {sender}</p>}
        </figure>

        <div className="flex items-baseline justify-between border-t border-border pt-4">
          <span className="font-bold text-primary">Tổng cộng</span>
          <span className="text-2xl font-black tabular-nums text-primary">{formatVnd(total)}</span>
        </div>

        <button type="button" onClick={onClose} className="rounded-lg bg-primary px-5 py-3 font-black text-primary-foreground hover:bg-deep">
          Tiếp tục mua sắm
        </button>
      </div>
    </dialog>
  )
}
