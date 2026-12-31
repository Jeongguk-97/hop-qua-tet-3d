export type BoxSize = 4 | 6
export type CoverId = 'do-son' | 'gam-vang' | 'toi-gian'
export type CardTheme = 'red' | 'gold'
export type ViewMode = 'cover' | 'open' | 'orbit'
export type FlavorTag = 'chua-ngot' | 'cay-man' | 'deo' | 'gion'
export type FilterId = 'all' | FlavorTag

export interface Flavor {
  id: string
  name: string
  tags: FlavorTag[]
  price: number
  color: string
  weight: string
  note: string
  image: string
}

const pack = (id: string) => `/packs/${id}.jpg`

export const FLAVORS: Flavor[] = [
  { id: 'xoai-say-deo', name: 'Xoài sấy dẻo', tags: ['chua-ngot', 'deo'], price: 95000, color: '#F2B21B', weight: '200g', note: 'Xoài cát, ngọt thanh', image: pack('xoai-say-deo') },
  { id: 'chuoi-say-gion', name: 'Chuối sấy giòn', tags: ['gion'], price: 72000, color: '#7A4A2A', weight: '200g', note: 'Giòn tan, ngọt bùi', image: pack('chuoi-say-gion') },
  { id: 'man-say-deo', name: 'Mận sấy dẻo', tags: ['chua-ngot', 'deo'], price: 85000, color: '#9B2A7A', weight: '200g', note: 'Mận hậu Mộc Châu, chua dịu', image: pack('man-say-deo') },
  { id: 'man-muoi-ot', name: 'Mận muối ớt', tags: ['cay-man', 'deo'], price: 89000, color: '#C8282B', weight: '200g', note: 'Cay nồng, mặn mà', image: pack('man-muoi-ot') },
  { id: 'xoai-muoi-ot', name: 'Xoài muối ớt', tags: ['cay-man', 'deo'], price: 99000, color: '#E8572A', weight: '200g', note: 'Chua cay đưa vị', image: pack('xoai-muoi-ot') },
  { id: 'dau-say-deo', name: 'Dâu sấy dẻo', tags: ['chua-ngot', 'deo'], price: 119000, color: '#E0607A', weight: '150g', note: 'Dâu tây Mộc Châu', image: pack('dau-say-deo') },
  { id: 'mit-say-gion', name: 'Mít sấy giòn', tags: ['gion'], price: 89000, color: '#E8C23A', weight: '200g', note: 'Giòn rụm, thơm béo', image: pack('mit-say-gion') },
  { id: 'mo-ma-dao', name: 'Mơ má đào sấy dẻo', tags: ['chua-ngot', 'deo'], price: 109000, color: '#F08A3C', weight: '200g', note: 'Mơ má đào hồng hào', image: pack('mo-ma-dao') },
  { id: 'man-gung-mat-ong', name: 'Mận gừng mật ong', tags: ['chua-ngot', 'deo'], price: 99000, color: '#D99A3A', weight: '200g', note: 'Ấm nồng gừng, ngọt mật', image: pack('man-gung-mat-ong') },
  { id: 'chuoi-say-deo', name: 'Chuối sấy dẻo', tags: ['deo'], price: 75000, color: '#C9893A', weight: '250g', note: 'Chuối tây chín cây', image: pack('chuoi-say-deo') },
]

export const FLAVORS_BY_ID: Record<string, Flavor> = Object.fromEntries(FLAVORS.map((f) => [f.id, f]))

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'chua-ngot', label: 'Chua ngọt' },
  { id: 'cay-man', label: 'Cay mặn' },
  { id: 'deo', label: 'Dẻo' },
  { id: 'gion', label: 'Giòn' },
]

export const BOX_PRICES: Record<BoxSize, number> = { 4: 120000, 6: 150000 }

export interface Cover {
  id: CoverId
  name: string
  description: string
  price: number
  base: string
  trim: string
}

export const COVERS: Cover[] = [
  { id: 'do-son', name: 'Đỏ Son Mộc Châu', description: 'Đỏ đô, hoa mận vàng', price: 0, base: '#790B13', trim: '#D4AF37' },
  { id: 'gam-vang', name: 'Gấm Vàng Sum Vầy', description: 'Hoa văn gấm, viền đỏ', price: 50000, base: '#D4AF37', trim: '#790B13' },
  { id: 'toi-gian', name: 'Tối Giản Hiện Đại', description: 'Đỏ đô phối kem', price: 0, base: '#790B13', trim: '#FFF0DC' },
]

export const COVERS_BY_ID: Record<CoverId, Cover> = Object.fromEntries(COVERS.map((c) => [c.id, c])) as Record<CoverId, Cover>

export interface Preset {
  id: string
  name: string
  size: BoxSize
  flavors: string[]
}

export const PRESETS: Preset[] = [
  { id: 'sum-vay', name: 'Sum Vầy 4 vị', size: 4, flavors: ['man-say-deo', 'xoai-say-deo', 'dau-say-deo', 'mit-say-gion'] },
  { id: 'ngot-ngao', name: 'Ngọt Ngào Xuân 4 vị', size: 4, flavors: ['mo-ma-dao', 'dau-say-deo', 'man-gung-mat-ong', 'chuoi-say-deo'] },
  { id: 'dam-da', name: 'Đậm Đà Tiếp Khách 6 vị', size: 6, flavors: ['man-muoi-ot', 'xoai-muoi-ot', 'man-gung-mat-ong', 'mo-ma-dao', 'chuoi-say-deo', 'mit-say-gion'] },
]

export const DEFAULT_MESSAGE = 'Chúc gia đình năm mới An Khang Thịnh Vượng, vạn sự như ý!'

const vnd = new Intl.NumberFormat('vi-VN')
export const formatVnd = (n: number) => `${vnd.format(n)}₫`
