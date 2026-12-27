import { RefreshCw, Sparkles } from 'lucide-react'

type AIActionButtonProps = {
  configured: boolean
  busy: boolean
  label: string
  busyLabel: string
  onClick: () => void
}

export function AIActionButton({ configured, busy, label, busyLabel, onClick }: AIActionButtonProps) {
  const text = busy ? busyLabel : configured ? label : '配置 AI'
  return (
    <button
      type="button"
      className={`ai-action${busy ? ' is-busy' : ''}`}
      onClick={onClick}
      disabled={busy}
    >
      {busy ? (
        <RefreshCw size={12} strokeWidth={1.8} className="ai-action__icon is-spinning" aria-hidden="true" />
      ) : (
        <Sparkles size={12} strokeWidth={1.8} aria-hidden="true" />
      )}
      {text}
    </button>
  )
}
