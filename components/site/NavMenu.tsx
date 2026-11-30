'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import type { NavItem } from '@/lib/nav'

/**
 * Mobile (≤820px) menu: a toggle button and a panel with the landing-section
 * links. Closes on link click, Escape (focus returns to the button) and a
 * pointer down outside. Hidden by CSS on wider screens, where `.nav-links` shows.
 */
export function NavMenu({ items, label }: { items: NavItem[]; label: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panelRef.current?.contains(target) && !btnRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="nav-menu-btn"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <div ref={panelRef} id={id} className="nav-menu" hidden={!open}>
        <ul className="wrap">
          {items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} className="nav-menu-link" onClick={() => setOpen(false)}>{it.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
