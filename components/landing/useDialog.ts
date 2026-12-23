'use client'
import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Modal dialog behaviour shared by the landing modals: Escape closes, Tab /
 * Shift+Tab stay inside the panel, body scroll is locked, the panel gets
 * focus on open and focus returns to the opener on close. `onUnmount` runs
 * on close too (e.g. to abort an in-flight request).
 */
export function useDialog(
  panelRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  onUnmount?: () => void,
) {
  // Keep the latest callbacks without re-running the mount effect: parents
  // pass inline arrows, and re-running would steal focus on every render.
  const onCloseRef = useRef(onClose)
  const onUnmountRef = useRef(onUnmount)
  useEffect(() => { onCloseRef.current = onClose; onUnmountRef.current = onUnmount }, [onClose, onUnmount])

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onCloseRef.current(); return }
      if (e.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0)
      if (focusable.length === 0) { e.preventDefault(); panel.focus(); return }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (e.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          e.preventDefault(); last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault(); first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      onUnmountRef.current?.()
      if (opener?.isConnected) opener.focus()
    }
  }, [panelRef])
}
