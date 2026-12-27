import type { GlassOptics } from 'nico-glass-kit'

const base: Partial<GlassOptics> = {
  saturation: 118,
  brightness: 1.02,
  refraction: 0.55,
  depth: 22,
  curvature: 0.42,
  dispersion: 0.14,
}

export const panelOptics: Partial<GlassOptics> = {
  ...base,
  blur: 26,
  tint: 'rgb(249 252 247)',
  tintStrength: 0.27,
}

export const railOptics: Partial<GlassOptics> = {
  ...base,
  blur: 30,
  tint: 'rgb(250 253 249)',
  tintStrength: 0.40,
}

export const topbarOptics: Partial<GlassOptics> = {
  ...base,
  blur: 24,
  tint: 'rgb(249 252 247)',
  tintStrength: 0.34,
}

export const overlayOptics: Partial<GlassOptics> = {
  ...base,
  blur: 36,
  tint: 'rgb(247 252 247)',
  tintStrength: 0.56,
}
