import { NextRequest, NextResponse } from 'next/server'
import { appendLead } from '@/lib/leads'
import { rateLimit } from '@/lib/rate-limit'
import { parseDemoLead } from '@/lib/demo-lead'

/** "Book a demo" lead capture. Stored in demo.jsonl (see lib/leads.ts). */
export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (!rateLimit(`demo:${ip}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests', code: 'rate_limited' }, { status: 429 })
  }

  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  const parsed = parseDemoLead(body)
  if (!parsed.ok) {
    return NextResponse.json({ error: 'Invalid request', code: parsed.code }, { status: 400 })
  }

  try {
    await appendLead('demo', parsed.lead)
  } catch (error) {
    console.error('demo insert:', error)
    return NextResponse.json({ error: 'Server error', code: 'server_error' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
