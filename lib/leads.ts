import { randomUUID } from 'node:crypto'
import { appendFile, mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Lead storage on our own server: one append-only JSONL file per kind under
 * LEADS_DIR (default /data/leads, a Docker named volume in production; see
 * docs/DEPLOY.md). Each line is one JSON record with an id, created_at and
 * lang. Records are never rewritten: a later change to a lead (the contact
 * form's PATCH) is appended as its own record that references the lead id.
 *
 * appendFile with a single write per record is safe enough for the low
 * traffic of a marketing site's forms.
 */
export type LeadKind = 'demo' | 'contact' | 'waitlist'

export interface LeadRecord {
  id: string
  created_at: string
  lang: 'ka' | 'en'
  [field: string]: unknown
}

export function leadsDir(): string {
  return process.env.LEADS_DIR || '/data/leads'
}

export function leadsFile(kind: LeadKind): string {
  return join(leadsDir(), `${kind}.jsonl`)
}

export async function appendLead<T extends { lang: 'ka' | 'en' }>(
  kind: LeadKind,
  fields: T,
): Promise<LeadRecord & T> {
  const record: LeadRecord & T = { id: randomUUID(), created_at: new Date().toISOString(), ...fields }
  await mkdir(leadsDir(), { recursive: true })
  await appendFile(leadsFile(kind), JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 })
  return record
}

/** True when a record with this id was stored for this kind. */
export async function leadExists(kind: LeadKind, id: string): Promise<boolean> {
  let text: string
  try {
    text = await readFile(leadsFile(kind), 'utf8')
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw err
  }
  const needle = `"id":${JSON.stringify(id)}`
  return text.split('\n').some(line => line.startsWith(`{${needle},`))
}
