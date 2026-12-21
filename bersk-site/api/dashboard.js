/* global process, Buffer */
// Data for bersk.tech/admindashboard. Every request must carry a passcode, checked here on the server.
//
// Set these in Vercel > Project > Settings > Environment Variables:
//   DASHBOARD_PASSCODE       can view, add, edit and remove
//   DASHBOARD_VIEW_PASSCODE  optional, can only view
// The database is Upstash Redis (Vercel > Storage). Adding it sets the URL and token variables itself.
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'

const SOURCES = ['Email marketing', 'Ads', 'Cold call']
const STAGES = ['Replied', 'Call booked', 'Proposal sent', 'Won', 'Lost']
const DEALS = 'bersk:deals'
const SPEND = 'bersk:spend'
const OUTREACH = 'bersk:outreach'
// a deal at one of these stages has had a sales call; it keeps that mark even if later lost
const CALLED = ['Call booked', 'Proposal sent', 'Won']

const env = () => ({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
  edit: process.env.DASHBOARD_PASSCODE,
  view: process.env.DASHBOARD_VIEW_PASSCODE,
})

async function redis(...command) {
  const { url, token } = env()
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
  })
  const data = await res.json()
  if (!res.ok || data.error) throw new Error(data.error || `database said ${res.status}`)
  return data.result
}

// one record per field, so two people saving at once never overwrite each other's work
async function readAll(key) {
  const flat = (await redis('HGETALL', key)) || []
  const rows = []
  for (let i = 1; i < flat.length; i += 2) rows.push(JSON.parse(flat[i]))
  return rows
}

const same = (a, b) => {
  const hash = (s) => createHash('sha256').update(String(s)).digest()
  return timingSafeEqual(hash(a), hash(b))
}

class Bad extends Error {}
const text = (v, name) => {
  const s = String(v ?? '').trim()
  if (!s || s.length > 80) throw new Bad(`${name} must be 1 to 80 characters.`)
  return s
}
const money = (v) => {
  const n = Number(v)
  if (v === '' || v == null || !Number.isFinite(n) || n < 0 || n > 1e9) throw new Bad('Enter an amount of 0 or more.')
  return Math.round(n * 100) / 100
}
const oneOf = (v, list, name) => {
  if (!list.includes(v)) throw new Bad(`Choose a ${name}.`)
  return v
}
const newId = (v) => (typeof v === 'string' && /^[a-z0-9-]{8,40}$/i.test(v) ? v : randomUUID())

async function change(body) {
  switch (body.action) {
    case 'addDeal': {
      const deal = {
        id: newId(body.id),
        company: text(body.company, 'Company'),
        source: oneOf(body.source, SOURCES, 'lead source'),
        stage: oneOf(body.stage, STAGES, 'stage'),
        build: money(body.build),
        retainer: money(body.retainer),
        added: new Date().toISOString(),
      }
      deal.called = CALLED.includes(deal.stage)
      await redis('HSET', DEALS, deal.id, JSON.stringify(deal))
      return
    }
    case 'moveDeal': {
      const stage = oneOf(body.stage, STAGES, 'stage')
      const saved = await redis('HGET', DEALS, String(body.id))
      if (!saved) throw new Bad('That deal was already removed.')
      const deal = JSON.parse(saved)
      const called = deal.called || CALLED.includes(deal.stage) || CALLED.includes(stage)
      await redis('HSET', DEALS, String(body.id), JSON.stringify({ ...deal, stage, called }))
      return
    }
    case 'removeDeal':
      await redis('HDEL', DEALS, String(body.id))
      return
    case 'addSpend': {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(body.month)) throw new Bad('Choose a month.')
      const row = {
        id: newId(body.id),
        month: body.month,
        source: oneOf(body.source, SOURCES, 'lead source'),
        amount: money(body.amount),
      }
      await redis('HSET', SPEND, row.id, JSON.stringify(row))
      return
    }
    case 'removeSpend':
      await redis('HDEL', SPEND, String(body.id))
      return
    case 'addOutreach': {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(body.month)) throw new Bad('Choose a month.')
      const count = Number(body.count)
      if (!Number.isInteger(count) || count < 1 || count > 1e7) throw new Bad('Enter how many people, as a whole number.')
      const row = { id: newId(body.id), month: body.month, source: oneOf(body.source, SOURCES, 'lead source'), count }
      await redis('HSET', OUTREACH, row.id, JSON.stringify(row))
      return
    }
    case 'removeOutreach':
      await redis('HDEL', OUTREACH, String(body.id))
      return
    default:
      throw new Bad('Unknown request.')
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const reply = (status, data) => res.status(status).json(data)
  const { url, token, edit, view } = env()
  if (!url || !token || !edit) return reply(503, { error: 'The dashboard is not set up yet: the database or passcode is missing.' })
  if (req.method !== 'GET' && req.method !== 'POST') return reply(405, { error: 'Not allowed.' })

  try {
    // slow down anyone guessing: ten wrong passcodes locks that address out for 15 minutes
    const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0].trim()
    const failKey = `bersk:fail:${ip}`
    if (Number(await redis('GET', failKey)) >= 10) return reply(429, { error: 'Too many wrong tries. Wait 15 minutes.' })

    const given = Buffer.from(String(req.headers['x-passcode'] || ''), 'base64').toString('utf8')
    const role = given && same(given, edit) ? 'edit' : given && view && same(given, view) ? 'view' : null
    if (!role) {
      if (given) {
        await redis('INCR', failKey)
        await redis('EXPIRE', failKey, 900)
      }
      return reply(401, { error: given ? 'That passcode is not right.' : 'Enter the passcode.' })
    }

    if (req.method === 'POST') {
      if (role !== 'edit') return reply(403, { error: 'You can view, but not change anything.' })
      await change(typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {})
    }
    const [deals, spend, outreach] = await Promise.all([readAll(DEALS), readAll(SPEND), readAll(OUTREACH)])
    return reply(200, { role, deals, spend, outreach })
  } catch (err) {
    if (err instanceof Bad) return reply(400, { error: err.message })
    console.error(err)
    return reply(500, { error: 'Something went wrong on our side. Try again.' })
  }
}
