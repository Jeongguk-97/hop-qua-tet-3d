import * as THREE from 'three'
import type { CardTheme, CoverId } from './gift-data'

const CRIMSON = '#790B13'
const DEEP = '#5A0810'
const CREAM = '#FFF0DC'
const GOLD = '#D4AF37'
const FONT = 'Arial, Helvetica, sans-serif'

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  return { canvas, ctx }
}

function toTexture(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount))
  const r = mix((n >> 16) & 255)
  const g = mix((n >> 8) & 255)
  const b = mix(n & 255)
  return `rgb(${r},${g},${b})`
}

function seeded(seed: string) {
  let h = 1779033703
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1)
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61)
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296
  }
}

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawBlossom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, center: string) {
  ctx.fillStyle = color
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    ctx.beginPath()
    ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = center
  ctx.beginPath()
  ctx.arc(x, y, r * 0.26, 0, Math.PI * 2)
  ctx.fill()
}

function drawBranch(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, dir: number, color: string, rand: () => number) {
  ctx.strokeStyle = color
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  const ex = x + dir * len
  const ey = y + len * 0.35
  ctx.quadraticCurveTo(x + dir * len * 0.5, y - len * 0.15, ex, ey)
  ctx.stroke()
  for (let i = 0; i < 6; i++) {
    const t = 0.2 + rand() * 0.8
    const bx = x + dir * len * t
    const by = y + (len * 0.35 * t * t) - len * 0.12 * Math.sin(t * Math.PI)
    drawBlossom(ctx, bx, by + (rand() - 0.5) * 30, 16 + rand() * 12, color, CRIMSON)
  }
}

function centerText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, color: string, spacing = 0) {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  setSpacing(ctx, spacing)
  ctx.fillText(text, x + spacing / 2, y)
  setSpacing(ctx, 0)
}

export function createCoverTexture(cover: CoverId, aspect: number) {
  const w = 1024
  const h = Math.round(w / aspect)
  const { canvas, ctx } = makeCanvas(w, h)
  const cx = w / 2
  const cy = h / 2
  const rand = seeded(cover)

  if (cover === 'do-son') {
    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.7)
    grad.addColorStop(0, shade(CRIMSON, 0.08))
    grad.addColorStop(1, DEEP)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = GOLD
    ctx.lineWidth = 6
    ctx.strokeRect(28, 28, w - 56, h - 56)
    ctx.lineWidth = 2
    ctx.strokeRect(44, 44, w - 88, h - 88)
    drawBranch(ctx, 50, 90, 360, 1, GOLD, rand)
    drawBranch(ctx, w - 50, h - 220, 340, -1, GOLD, rand)
    centerText(ctx, 'TẾT', cx, cy - 70, `bold 170px ${FONT}`, GOLD, 18)
    centerText(ctx, '2027', cx, cy + 70, `bold 110px ${FONT}`, CREAM, 14)
    centerText(ctx, 'QUYẾT THANH · MỘC CHÂU', cx, cy + 170, `bold 30px ${FONT}`, GOLD, 8)
  } else if (cover === 'gam-vang') {
    ctx.fillStyle = GOLD
    ctx.fillRect(0, 0, w, h)
    const step = 64
    ctx.strokeStyle = shade(GOLD, -0.22)
    ctx.lineWidth = 2
    for (let y = 0; y < h + step; y += step) {
      for (let x = 0; x < w + step; x += step) {
        ctx.beginPath()
        ctx.moveTo(x, y - step / 2)
        ctx.lineTo(x + step / 2, y)
        ctx.lineTo(x, y + step / 2)
        ctx.lineTo(x - step / 2, y)
        ctx.closePath()
        ctx.stroke()
        ctx.fillStyle = shade(GOLD, 0.25)
        ctx.beginPath()
        ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.lineWidth = 40
    ctx.strokeStyle = CRIMSON
    ctx.strokeRect(20, 20, w - 40, h - 40)
    ctx.lineWidth = 3
    ctx.strokeStyle = GOLD
    ctx.strokeRect(30, 30, w - 60, h - 60)
    const r = Math.min(w, h) * 0.3
    ctx.fillStyle = CRIMSON
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = GOLD
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.arc(cx, cy, r - 16, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      drawBlossom(ctx, cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), 14, CRIMSON, GOLD)
    }
    centerText(ctx, 'SUM VẦY', cx, cy - 40, `bold 72px ${FONT}`, GOLD, 6)
    centerText(ctx, 'TẾT 2027', cx, cy + 40, `bold 52px ${FONT}`, CREAM, 8)
  } else {
    const split = Math.round(w * 0.42)
    ctx.fillStyle = CRIMSON
    ctx.fillRect(0, 0, split, h)
    ctx.fillStyle = CREAM
    ctx.fillRect(split, 0, w - split, h)
    centerText(ctx, 'TẾT', split / 2, cy - 40, `bold 150px ${FONT}`, CREAM, 10)
    centerText(ctx, '2027', split / 2, cy + 90, `bold 84px ${FONT}`, CREAM, 8)
    const rx = split + (w - split) / 2
    centerText(ctx, 'Quyết Thanh', rx, cy - 80, `bold 64px ${FONT}`, CRIMSON)
    centerText(ctx, 'Mộc Châu', rx, cy, `64px ${FONT}`, CRIMSON)
    ctx.fillStyle = CRIMSON
    ctx.fillRect(rx - 110, cy + 56, 220, 4)
    centerText(ctx, 'HỘP QUÀ TẾT', rx, cy + 108, `bold 30px ${FONT}`, CRIMSON, 8)
  }

  return toTexture(canvas)
}

export function createSideTexture(cover: CoverId, base: string, trim: string) {
  const { canvas, ctx } = makeCanvas(1024, 240)
  ctx.fillStyle = cover === 'gam-vang' ? GOLD : base
  ctx.fillRect(0, 0, 1024, 240)
  ctx.fillStyle = trim
  ctx.fillRect(0, 22, 1024, 6)
  ctx.fillRect(0, 212, 1024, 6)
  centerText(ctx, 'QUYẾT THANH · MỘC CHÂU · TẾT 2027', 512, 120, `bold 54px ${FONT}`, trim, 6)
  return toTexture(canvas)
}

export function createLidInnerTexture(aspect: number) {
  const w = 1024
  const h = Math.round(w / aspect)
  const { canvas, ctx } = makeCanvas(w, h)
  const rand = seeded('lid-inner')
  const grad = ctx.createRadialGradient(w / 2, h * 0.4, 40, w / 2, h / 2, w * 0.75)
  grad.addColorStop(0, shade(CRIMSON, 0.12))
  grad.addColorStop(1, CRIMSON)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 6
  ctx.strokeRect(26, 26, w - 52, h - 52)
  ctx.lineWidth = 2
  ctx.strokeRect(42, 42, w - 84, h - 84)
  drawBranch(ctx, 50, 70, 320, 1, GOLD, rand)
  drawBranch(ctx, w - 50, h - 200, 300, -1, GOLD, rand)
  centerText(ctx, 'QUÀ TẾT SUM VẦY', w / 2, h * 0.42, `bold 84px ${FONT}`, GOLD, 4)
  centerText(ctx, 'QUYẾT THANH MỘC CHÂU', w / 2, h * 0.42 + 104, `bold 64px ${FONT}`, GOLD, 4)
  return toTexture(canvas)
}

export function createCardTexture(theme: CardTheme, message: string, sender: string) {
  const w = 1024
  const h = 700
  const { canvas, ctx } = makeCanvas(w, h)
  const bg = theme === 'red' ? CRIMSON : GOLD
  const ink = theme === 'red' ? CREAM : CRIMSON
  const accent = theme === 'red' ? GOLD : CRIMSON

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = accent
  ctx.lineWidth = 6
  ctx.strokeRect(26, 26, w - 52, h - 52)
  ctx.lineWidth = 2
  ctx.strokeRect(42, 42, w - 84, h - 84)
  drawBlossom(ctx, 90, 90, 26, accent, bg)
  drawBlossom(ctx, w - 90, h - 90, 26, accent, bg)

  centerText(ctx, 'CHÚC MỪNG NĂM MỚI', w / 2, 128, `bold 54px ${FONT}`, accent, 6)
  centerText(ctx, '2027', w / 2, 200, `bold 64px ${FONT}`, ink, 10)

  ctx.font = `40px ${FONT}`
  const text = message.trim() || 'Nhập lời chúc của bạn…'
  const lines = wrapText(ctx, text, w - 200).slice(0, 5)
  const lineH = 54
  const blockTop = 300 + (5 - lines.length) * (lineH / 2) - lineH / 2
  lines.forEach((line, i) => centerText(ctx, line, w / 2, blockTop + i * lineH + lineH / 2, `40px ${FONT}`, ink))

  if (sender.trim()) {
    ctx.font = `italic bold 36px ${FONT}`
    ctx.fillStyle = accent
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillText(`— ${sender.trim()}`, w - 110, h - 90)
  }

  return toTexture(canvas)
}
