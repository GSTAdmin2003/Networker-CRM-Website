/** First focusable element on every page: jumps keyboard and screen-reader users past the navigation. */
export function SkipLink({ label }: { label: string }) {
  return (
    <a href="#main" className="skip-link">
      {label}
    </a>
  )
}
