import { GiftConfigurator } from '@/components/gift/gift-configurator'

export default function Page() {
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-foreground/15 bg-primary px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full border-2 border-secondary text-sm font-black text-secondary" aria-hidden="true">
            QT
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-black tracking-wide">HTX Quyết Thanh</span>
            <span className="text-xs text-foreground/70">Đặc sản Mộc Châu</span>
          </div>
        </div>
        <span className="rounded-full border border-secondary px-3 py-1 text-xs font-bold tracking-widest text-secondary">TẾT 2027</span>
      </header>
      <main>
        <GiftConfigurator />
      </main>
    </>
  )
}
