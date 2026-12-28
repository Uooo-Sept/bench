export type ThemeMode = 'light' | 'dark'
export type PaletteId = 'aurora' | 'haeckel' | 'blueprint' | 'paper' | 'ember'

export type ThemePreset = {
  id: PaletteId
  label: string
  english: string
  lightName: string
  darkName: string
  description: string
  lightSwatch: string
  darkSwatch: string
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'aurora',
    label: '极光',
    english: 'AURORA',
    lightName: 'Aurora',
    darkName: 'Midnight',
    description: '浅蓝到淡紫的极光，Haeckel 只留一点微光；清透、偏冷。',
    lightSwatch: 'linear-gradient(135deg, #dfeeff 0%, #f0e7ff 52%, #e4f5ff 100%)',
    darkSwatch: 'linear-gradient(135deg, #050816 0%, #0b1228 52%, #2a2155 100%)',
  },
  {
    id: 'haeckel',
    label: '海克尔',
    english: 'HAECKEL',
    lightName: 'Haeckel',
    darkName: 'Deep Forest',
    description: '绿色与暖橙，把生物图谱放回主位；纹理最明显的一套。',
    lightSwatch: 'linear-gradient(135deg, #dce8d8 0%, #f1e4d0 55%, #d7e5dc 100%)',
    darkSwatch: 'linear-gradient(135deg, #07130f 0%, #10261d 55%, #3a2a18 100%)',
  },
  {
    id: 'blueprint',
    label: '蓝图',
    english: 'BLUEPRINT',
    lightName: 'Blueprint',
    darkName: 'Engine Room',
    description: '冷蓝网格与细线，工程感最强；适合读模型、代码和参数。',
    lightSwatch: 'linear-gradient(135deg, #dcecf7 0%, #eef7fb 55%, #cce5f4 100%)',
    darkSwatch: 'linear-gradient(135deg, #061423 0%, #0a1f33 55%, #123a52 100%)',
  },
  {
    id: 'paper',
    label: '纸本',
    english: 'PAPER',
    lightName: 'Paper Lab',
    darkName: 'Ink',
    description: '暖纸、墨色与琥珀；像一本摊开的实验记录本。',
    lightSwatch: 'linear-gradient(135deg, #f3ead3 0%, #f8f0df 55%, #e7d8ba 100%)',
    darkSwatch: 'linear-gradient(135deg, #17120d 0%, #241b12 55%, #3a2b1b 100%)',
  },
  {
    id: 'ember',
    label: '余烬',
    english: 'EMBER',
    lightName: 'Ember',
    darkName: 'Afterglow',
    description: '琥珀、暮紫与微光；更暖，适合晚上长时间工作。',
    lightSwatch: 'linear-gradient(135deg, #ffe8d8 0%, #f7dfeb 55%, #eddcff 100%)',
    darkSwatch: 'linear-gradient(135deg, #100815 0%, #241226 55%, #3a1a25 100%)',
  },
]

export function isPaletteId(value: unknown): value is PaletteId {
  return THEME_PRESETS.some((preset) => preset.id === value)
}

export function paletteName(preset: ThemePreset, mode: ThemeMode) {
  return mode === 'light' ? preset.lightName : preset.darkName
}
