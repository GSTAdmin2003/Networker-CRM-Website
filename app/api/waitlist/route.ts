import { NextRequest, NextResponse } from 'next/server'
import { appendLead } from '@/lib/leads'
import { rateLimit } from '@/lib/rate-limit'

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (!rateLimit(ip, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  const email = String(body?.email ?? '').trim().toLowerCase()
  const role = String(body?.role ?? '')
  const lang = String(body?.lang ?? 'en')

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  }
  if (!role) {
    return NextResponse.json({ error: 'Role required' }, { status: 400 })
  }

  const VALID_ROLES = new Set(['founder', 'sales-manager', 'rep', 'ops', 'investor', 'other'])
  if (!VALID_ROLES.has(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  }

  const safeLang = lang === 'ka' ? 'ka' : 'en'

  try {
    await appendLead('waitlist', { email, role, lang: safeLang })
  } catch (error) {
    console.error('waitlist insert:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
