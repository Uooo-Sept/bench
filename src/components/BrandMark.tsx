export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="14.4" stroke="currentColor" strokeWidth="1.5" opacity="0.72" />
      <path
        d="M7.8 20.8c4.6-6.1 16.2-6.1 20.8 0"
        stroke="var(--lime)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="24.7" cy="11.4" r="2.1" fill="currentColor" />
    </svg>
  )
}
