/** The brand mark (decorative; the visible name next to it is the accessible label). */
export function LogoMark({ className, size }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#0D9488" />
      <circle cx="7" cy="25" r="3.5" fill="white" />
      <circle cx="25" cy="7" r="3.5" fill="white" />
      <circle cx="25" cy="25" r="3.5" fill="white" />
      <circle cx="7" cy="7" r="3.5" fill="white" />
      <line x1="7" y1="25" x2="7" y2="7" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="7" y1="7" x2="25" y2="25" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="25" y1="7" x2="25" y2="25" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
