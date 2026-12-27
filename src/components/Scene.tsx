import bg from '../assets/haeckel-discomedusae.webp'

export function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__art" style={{ backgroundImage: `url(${bg})` }} />
      <div className="scene__wash" />
      <div className="scene__light" />
      <div className="scene__vignette" />
    </div>
  )
}
