// Run: node --test tests/leads.test.mjs  (Node >= 22.18 strips the types of lib/leads.ts)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const { appendLead, leadExists, leadsFile } = await import('../lib/leads.ts')

async function freshDir() {
  process.env.LEADS_DIR = join(await mkdtemp(join(tmpdir(), 'leads-')), 'nested', 'leads')
}

test('appendLead creates the dir and appends one JSON line per record', async () => {
  await freshDir()
  const a = await appendLead('demo', { lang: 'ka', full_name: 'A' })
  const b = await appendLead('demo', { lang: 'en', full_name: 'B' })
  const lines = (await readFile(leadsFile('demo'), 'utf8')).trim().split('\n').map(l => JSON.parse(l))
  assert.equal(lines.length, 2)
  assert.deepEqual(lines[0], a)
  assert.deepEqual(lines[1], b)
  assert.match(a.id, /^[0-9a-f-]{36}$/)
  assert.notEqual(a.id, b.id)
  assert.ok(!Number.isNaN(Date.parse(a.created_at)))
  assert.equal(lines[0].lang, 'ka')
  assert.equal((await stat(leadsFile('demo'))).mode & 0o777, 0o600)
})

test('kinds go to separate files', async () => {
  await freshDir()
  await appendLead('waitlist', { lang: 'en', email: 'x@y.z' })
  await assert.rejects(readFile(leadsFile('contact'), 'utf8'), { code: 'ENOENT' })
})

test('leadExists finds stored ids only, not ids referenced by update records', async () => {
  await freshDir()
  assert.equal(await leadExists('contact', 'missing'), false)
  const lead = await appendLead('contact', { lang: 'en', phone: '555' })
  const upd = await appendLead('contact', { type: 'update', ref_id: 'abc', lang: 'en' })
  assert.equal(await leadExists('contact', lead.id), true)
  assert.equal(await leadExists('contact', upd.id), true)
  assert.equal(await leadExists('contact', 'abc'), false)
})
