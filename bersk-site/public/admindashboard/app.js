const SOURCES = ['Email marketing', 'Ads', 'Cold call']
const STAGES = ['Replied', 'Call booked', 'Proposal sent', 'Won', 'Lost']
const OPEN = ['Replied', 'Call booked', 'Proposal sent']
const CALLED = ['Call booked', 'Proposal sent', 'Won']
const KEY = 'bersk-passcode'

const $ = (s) => document.querySelector(s)
let data = { deals: [], spend: [], outreach: [] }
let shown = ''
let pending = 0

// ---------- calculations ----------
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US')
const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0)
const firstYear = (d) => d.build + 12 * d.retainer
const costPerClient = (spend, won) => (won ? spend / won : null)
const orDash = (n, format) => (n === null ? '–' : format(n))
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const rate = (part, whole) => (whole ? part / whole : null)
// small rates keep one decimal, so 1.5% doesn't read as 2%
const percent = (n) => (n > 0 && n < 0.1 ? (n * 100).toFixed(1) : Math.round(n * 100)) + '%'

function totals({ deals, spend, outreach }) {
  const open = deals.filter((d) => OPEN.includes(d.stage))
  const won = deals.filter((d) => d.stage === 'Won')
  const called = deals.filter((d) => d.called || CALLED.includes(d.stage))
  const callsLost = called.filter((d) => d.stage === 'Lost').length
  const reached = sum(outreach, (o) => o.count)
  return {
    open: open.length,
    pipeline: sum(open, firstYear),
    clients: won.length,
    mrr: sum(won, (d) => d.retainer),
    calls: called.length,
    callsLost,
    reached,
    winRate: rate(won.length, won.length + callsLost), // of sales calls that have been decided
    overall: rate(won.length, reached),
    booking: rate(called.length, reached),
    cost: costPerClient(sum(spend, (s) => s.amount), won.length),
  }
}

function bySource({ deals, spend }) {
  const rows = SOURCES.map((source) => {
    const mine = deals.filter((d) => d.source === source)
    const won = mine.filter((d) => d.stage === 'Won')
    const spent = sum(spend.filter((s) => s.source === source), (s) => s.amount)
    return { source, deals: mine.length, won: won.length, mrr: sum(won, (d) => d.retainer), spent, cost: costPerClient(spent, won.length) }
  })
  const best = Math.min(...rows.filter((r) => r.cost !== null).map((r) => r.cost))
  return rows.map((r) => ({ ...r, best: r.cost === best }))
}

// ---------- drawing ----------
// builds elements with text only, so nothing typed into a form is ever read as HTML
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}
const options = (select, list, chosen) =>
  select.replaceChildren(...list.map((v) => el('option', { value: v, textContent: v, selected: v === chosen })))
const pair = (label, value) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value }))

function removeButton(action, id, name) {
  const button = el('button', { type: 'button', className: 'remove edit-only', textContent: 'Remove' })
  button.setAttribute('aria-label', `Remove ${name}`)
  let timer
  button.onclick = () => {
    if (!button.classList.contains('sure')) {
      button.classList.add('sure')
      button.textContent = 'Sure?'
      timer = setTimeout(() => { button.classList.remove('sure'); button.textContent = 'Remove' }, 3000)
      return
    }
    clearTimeout(timer)
    const without = (rows) => rows.filter((x) => x.id !== id)
    save({ action, id }, (d) => ({ deals: without(d.deals), spend: without(d.spend), outreach: without(d.outreach) }))
  }
  return button
}

// the summary under each add card: three headline figures, then a few rows
function drawInfo(t) {
  const now = new Date()
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const thisMonth = (rows) => rows.filter((r) => r.month === month)
  const fill = (id, stats, rows) => $(id).replaceChildren(
    el('dl', { className: 'stats' }, ...stats.map(([label, value]) => pair(label, value))),
    el('dl', { className: 'rows' }, ...rows.map(([label, value, share]) => {
      const row = pair(label, value)
      if (share !== undefined) {
        const bar = el('i')
        bar.style.width = share * 100 + '%'
        row.append(el('span', { className: 'share' }, bar))
      }
      return row
    })))
  // one row per source, with a thin bar for its share of the total
  const split = (rows, pick, format) => {
    const total = sum(rows, pick)
    return SOURCES.map((source) => {
      const mine = sum(rows.filter((r) => r.source === source), pick)
      return [source, format(mine), total ? mine / total : 0]
    })
  }
  const average = (pick) => (data.deals.length ? usd(sum(data.deals, pick) / data.deals.length) : '–')
  const count = (n) => n.toLocaleString('en-US')

  fill('#dealInfo',
    [['All deals', count(data.deals.length)], ['Open', count(t.open)], ['Won', count(t.clients)]],
    [['Open pipeline value', usd(t.pipeline)], ['Average build price', average((d) => d.build)], ['Average retainer a month', average((d) => d.retainer)]])
  fill('#outreachInfo',
    [['Contacted', count(t.reached)], ['This month', count(sum(thisMonth(data.outreach), (o) => o.count))], ['Booking rate', orDash(t.booking, percent)]],
    split(data.outreach, (o) => o.count, count))
  fill('#spendInfo',
    [['Total spent', usd(sum(data.spend, (x) => x.amount))], ['This month', usd(sum(thisMonth(data.spend), (x) => x.amount))], ['Per client', orDash(t.cost, usd)]],
    split(data.spend, (x) => x.amount, usd))
}

function render() {
  const t = totals(data)
  const parts = []
  if (t.open) parts.push(`${plural(t.open, 'open deal')} worth ${usd(t.pipeline)}.`)
  if (t.clients) parts.push(`${plural(t.clients, 'paying client')} bringing in ${usd(t.mrr)} a month.`)
  $('#openCount').textContent = String(t.open)
  $('#openCount').hidden = !t.open
  $('#summary').textContent = !data.deals.length ? '' : parts.join(' ') || 'No open deals right now.'
  drawVisuals(t)
  addIcons('#glance h3', ['target', 'phone', 'calendar', 'revenue'])

  $('#numbers').replaceChildren(
    pair('Paying clients', String(t.clients)),
    pair('Open deals', String(t.open)),
    pair('Pipeline value', usd(t.pipeline)),
    pair('Cost per client', orDash(t.cost, usd)),
  )
  addIcons('#numbers dt', ['clients', 'open', 'value', 'cost'])

  $('#sources').replaceChildren(...bySource(data).map((r) =>
    el('article', { className: 'card source' + (r.best ? ' best' : '') },
      el('h3', {}, r.source, ...(r.best ? [el('small', { textContent: 'Best source' })] : [])),
      el('dl', {},
        pair('Deals', String(r.deals)),
        pair('Won', String(r.won)),
        pair('Monthly revenue', usd(r.mrr)),
        pair('Spend', usd(r.spent)),
        pair('Cost per client', orDash(r.cost, usd))))))

  drawInfo(t)

  const counts = STAGES.map((stage) => data.deals.filter((d) => d.stage === stage))
  const most = Math.max(1, ...counts.map((c) => c.length))
  $('#stages').replaceChildren(...STAGES.map((stage, i) => {
    const n = counts[i].length
    const node = el('div', { className: 'stage' + (stage === 'Lost' ? ' lost' : '') + (n ? '' : ' none') },
      el('p', {}, el('b', { textContent: stage }), el('span', { textContent: usd(sum(counts[i], firstYear)) })),
      el('strong', { textContent: String(n), title: plural(n, 'deal') }),
      el('div', { className: 'bar' }, el('i')))
    node.style.setProperty('--fill', (n / most) * 100 + '%')
    return node
  }))

  const deals = [...data.deals].sort((a, b) => b.added.localeCompare(a.added))
  const viewer = document.body.classList.contains('viewer')
  $('#deals').replaceChildren(...(deals.length ? deals.map((d) => {
    let stage
    if (viewer) stage = el('span', { className: 'stage-text', textContent: d.stage })
    else {
      stage = el('select')
      options(stage, STAGES, d.stage)
      stage.setAttribute('aria-label', `Stage for ${d.company}`)
      stage.onchange = () => {
        const next = stage.value
        stage.blur()
        save({ action: 'moveDeal', id: d.id, stage: next }, (s) => ({ ...s, deals: s.deals.map((x) => (x.id === d.id ? { ...x, stage: next, called: x.called || CALLED.includes(x.stage) || CALLED.includes(next) } : x)) }))
      }
    }
    return el('li', {},
      el('div', { className: 'who' }, el('b', { textContent: d.company }), el('span', { textContent: d.source })),
      el('div', { className: 'money' },
        el('span', {}, 'Build ', el('b', { textContent: usd(d.build) })),
        el('span', {}, 'Per month ', el('b', { textContent: usd(d.retainer) }))),
      stage,
      removeButton('removeDeal', d.id, d.company))
  }) : []))
  $('#dealsSection').hidden = !deals.length

  const monthName = (m) => new Date(m + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  $('#outreach').replaceChildren(...[...data.outreach].sort((a, b) => b.month.localeCompare(a.month)).map((o) =>
    el('li', {},
      el('div', { className: 'who' }, el('b', { textContent: monthName(o.month) }), el('span', { textContent: o.source })),
      el('div', { className: 'money' }, el('b', { textContent: o.count.toLocaleString('en-US') }), ' contacted'),
      removeButton('removeOutreach', o.id, `${o.source} outreach for ${monthName(o.month)}`))))

  const spend = [...data.spend].sort((a, b) => b.month.localeCompare(a.month))
  $('#spend').replaceChildren(...(spend.length ? spend.map((s) => {
    const month = new Date(s.month + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    return el('li', {},
      el('div', { className: 'who' }, el('b', { textContent: month }), el('span', { textContent: s.source })),
      el('div', { className: 'money' }, el('b', { textContent: usd(s.amount) })),
      removeButton('removeSpend', s.id, `${s.source} spend for ${month}`))
  }) : []))
  document.querySelectorAll('.list select').forEach(dress)
}

// ---------- charts ----------
const SHADES = ['#0c249a', '#4a6bff', '#a9b1c6'] // one per lead source, always in this order

function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value)
  node.append(...children)
  return node
}

// a ring split into parts; each part has a name, a value and a colour
function ring(title, centre, parts, format, legend = parts) {
  const total = sum(parts, (p) => p.value)
  const circle = (colour, length, start, kind) => svg('circle', {
    class: kind,
    cx: 60, cy: 60, r: 48, pathLength: 100, fill: 'none', stroke: colour, 'stroke-width': 13,
    'stroke-dasharray': `${length} ${100 - length}`, 'stroke-dashoffset': -start,
  })
  const drawing = svg('svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }, circle('#efefec', 100, 0, 'ring-track'))
  const gaps = parts.filter((p) => p.value).length > 1 ? 1 : 0
  let start = 0
  parts.forEach((p, i) => {
    if (!p.value) return
    const length = (p.value / total) * 100
    const arc = circle(p.colour, length - gaps, start + 0.08, 'arc' + i) // nudged off the quarter points, where Chrome draws a spike
    arc.append(svg('title', {}, `${p.name}: ${format(p.value)}`))
    drawing.append(arc)
    start += length
  })
  return el('article', { className: 'card' },
    el('h3', { textContent: title }),
    el('div', { className: 'ring' }, drawing, el('b', { textContent: centre })),
    el('ul', { className: 'legend' }, ...legend.map((p) => {
      const dot = el('i', { className: p.colour === '#173DED' ? 'main-dot' : p.colour === '#a9b1c6' ? 'other-dot' : '' })
      dot.style.background = p.colour || 'transparent'
      return el('li', {}, dot, el('span', { textContent: p.name }), el('b', { textContent: format(p.value) }))
    })))
}

// three upright bars, one per source, each labelled with its number
function columns(title, rows, pick, format) {
  const top = Math.max(1, ...rows.map((r) => pick(r) || 0))
  return el('article', { className: 'card' },
    el('h3', { textContent: title }),
    el('div', { className: 'cols' }, ...rows.map((r) => {
      const value = pick(r)
      const fill = el('i')
      fill.style.height = ((value || 0) / top) * 100 + '%'
      return el('div', { className: 'col', title: `${r.source}: ${orDash(value, format)}` },
        el('b', { textContent: orDash(value, format) }),
        el('div', { className: 'track' }, fill),
        el('span', { textContent: r.source }))
    })))
}

function drawVisuals(t) {
  const rows = bySource(data)
  const count = (v) => String(v)
  const parts = (pick) => rows.map((r, i) => ({ name: r.source, value: pick(r), colour: SHADES[i] }))
  const won = t.clients
  const part = (name, value, colour) => ({ name, value, colour })
  const rest = (name, value) => part(name, Math.max(0, value), '#a9b1c6')
  $('#glance').replaceChildren(
    ring('Overall pipeline win rate', orDash(t.overall, percent),
      t.reached ? [part('Won', won, '#173DED'), rest('Not won', t.reached - won)] : [], count,
      [part('Total outreach', t.reached), part('Won', won, '#173DED')]),
    ring('Sales call win rate', orDash(t.winRate, percent),
      [part('Won', won, '#173DED'), rest('Lost after a call', t.callsLost)], count),
    ring('Appointment booking rate', orDash(t.booking, percent),
      t.reached ? [part('Calls booked', t.calls, '#173DED'), rest('No call', t.reached - t.calls)] : [], count,
      [part('Total outreach', t.reached), part('Calls booked', t.calls, '#173DED')]),
    ring('Monthly revenue', usd(t.mrr), parts((r) => r.mrr), usd))
  $('#compare').replaceChildren(
    columns('Spend', rows, (r) => r.spent, usd),
    columns('Monthly revenue', rows, (r) => r.mrr, usd),
    columns('Cost per client', rows, (r) => r.cost, usd))
}

// ---------- icons ----------
const ICONS = {
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  phone: '<path d="M5 3h3.500l1.800 4.700-2.300 1.600a12 12 0 0 0 6.700 6.700l1.600-2.3L21 15.500V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8.500 15l2.5 2.5 4.500-4.500"/>',
  revenue: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  open: '<path d="M3 13h5l1.500 3h5L16 13h5M3 13l3-8h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  value: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  clients: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4.500a4 4 0 0 1 0 7M18 14.500a7 7 0 0 1 4 6.500"/>',
  cost: '<path d="M5 3h14v18l-2.300-1.5-2.400 1.500-2.300-1.500-2.300 1.500-2.400-1.500L5 21zM9 8h6M9 12h6M9 16h3"/>',
}
function icon(name) {
  const tile = el('i', { className: 'ico' })
  const drawing = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' })
  drawing.innerHTML = ICONS[name] // fixed artwork from the list above, never anything typed in
  tile.append(drawing)
  return tile
}
const addIcons = (selector, names) => document.querySelectorAll(selector).forEach((title, i) => title.prepend(icon(names[i])))

// ---------- dropdowns that match the page ----------
// the real <select> stays hidden and holds the value; this draws the button and the list
function dress(select) {
  const name = select.getAttribute('aria-label') || select.closest('label')?.firstChild.textContent || 'Choose'
  const button = el('button', { type: 'button', className: 'dd-button' })
  const list = el('div', { className: 'dd-list', hidden: true })
  const box = el('div', { className: 'dd' })
  select.before(box)
  box.append(select, button, list)
  button.setAttribute('aria-haspopup', 'listbox')
  list.setAttribute('role', 'listbox')

  const label = () => {
    const text = select.options[select.selectedIndex]?.textContent || ''
    button.textContent = text
    button.setAttribute('aria-label', `${name}: ${text}`)
  }
  const close = () => { list.hidden = true; box.classList.remove('open'); button.setAttribute('aria-expanded', 'false') }
  const open = () => {
    list.replaceChildren(...[...select.options].map((o) => {
      const item = el('button', { type: 'button', textContent: o.textContent, tabIndex: -1 })
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', String(o.selected))
      item.onclick = () => {
        close()
        if (select.value !== o.value) {
          select.value = o.value
          label()
          button.blur()
          select.dispatchEvent(new Event('change'))
        }
      }
      return item
    }))
    list.hidden = false
    box.classList.add('open')
    button.setAttribute('aria-expanded', 'true')
    list.querySelector('[aria-selected="true"]')?.focus()
  }
  button.onclick = () => (list.hidden ? open() : close())
  box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) close() })
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); button.focus() }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (list.hidden) return open()
    const items = [...list.children]
    const at = items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
    items[(at + items.length) % items.length].focus()
  })
  // Safari doesn't focus buttons on tap, so also close when tapping elsewhere
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) close() })
  label()
}

// ---------- talking to the server ----------
async function call(body) {
  const passcode = btoa(String.fromCharCode(...new TextEncoder().encode(localStorage.getItem(KEY) || '')))
  const res = await fetch('/api/dashboard', {
    method: body ? 'POST' : 'GET',
    headers: { 'x-passcode': passcode, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    cache: 'no-store',
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(json.error || 'The server could not be reached.'), { status: res.status })
  return json
}

let alertTimer
function warn(message) {
  clearTimeout(alertTimer)
  $('#alert').textContent = message
  $('#alert').hidden = false
  alertTimer = setTimeout(() => { $('#alert').hidden = true }, 6000)
}

function show(next) {
  data = { deals: next.deals, spend: next.spend, outreach: next.outreach || [] }
  if (next.role) document.body.classList.toggle('viewer', next.role !== 'edit')
  const snapshot = JSON.stringify([next.role, data])
  if (snapshot !== shown) { shown = snapshot; render() }
  $('#gate').hidden = true
  $('#app').hidden = false
}

function gate(message) {
  $('#app').hidden = true
  $('#gate').hidden = false
  $('#gateMsg').textContent = message || ''
  shown = ''
  $('#code').value = ''
  paint()
  $('#code').focus()
}

async function refresh() {
  // don't redraw under someone's finger
  if (pending || document.activeElement?.closest('.list') || document.querySelector('.remove.sure')) return
  try {
    const next = await call()
    if (!pending) show(next)
  } catch (err) {
    if (err.status === 401) { localStorage.removeItem(KEY); gate() }
    else if ($('#app').hidden) gate(err.message)
    else warn('Could not get the latest numbers. ' + err.message)
  }
}

// shows the change at once, then saves it; if saving fails, it says so and puts things back
let queue = Promise.resolve()
function save(body, apply) {
  const before = data
  data = apply(data)
  shown = ''
  render()
  pending++
  const job = queue.then(() => call(body)).then((next) => {
    pending--
    if (!pending) show(next)
    return true
  }).catch(async (err) => {
    pending--
    data = before
    shown = ''
    render()
    warn('Not saved. ' + err.message)
    if (err.status === 401) { localStorage.removeItem(KEY); gate(err.message) } else await refresh()
    return false
  })
  queue = job
  return job
}

// ---------- forms ----------
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10))
const dealForm = $('#dealForm')
const spendForm = $('#spendForm')
options(dealForm.elements.source, SOURCES)
options(dealForm.elements.stage, STAGES)
options(spendForm.elements.source, SOURCES)
const outreachForm = $('#outreachForm')
options(outreachForm.elements.source, SOURCES)
const now = new Date()
// this month and the 23 before it
const months = () => Array.from({ length: 24 }, (_, back) => {
  const d = new Date(now.getFullYear(), now.getMonth() - back, 1)
  return el('option', {
    value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
    textContent: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  })
})
spendForm.elements.month.replaceChildren(...months())
outreachForm.elements.month.replaceChildren(...months())
document.querySelectorAll('.form select').forEach(dress)

dealForm.onsubmit = async (e) => {
  e.preventDefault()
  const f = dealForm.elements
  const company = f.company.value.trim()
  if (!company) return f.company.focus()
  const deal = {
    id: newId(), company, source: f.source.value, stage: f.stage.value,
    build: Number(f.build.value), retainer: Number(f.retainer.value), added: new Date().toISOString(),
    called: CALLED.includes(f.stage.value),
  }
  f.company.value = ''
  f.company.blur()
  const ok = await save({ action: 'addDeal', ...deal }, (d) => ({ ...d, deals: [...d.deals, deal] }))
  if (!ok && !f.company.value) f.company.value = company
}

spendForm.onsubmit = async (e) => {
  e.preventDefault()
  const f = spendForm.elements
  const typed = f.amount.value
  const row = { id: newId(), month: f.month.value, source: f.source.value, amount: Number(typed) }
  f.amount.value = ''
  f.amount.blur()
  const ok = await save({ action: 'addSpend', ...row }, (d) => ({ ...d, spend: [...d.spend, row] }))
  if (!ok && !f.amount.value) f.amount.value = typed
}

outreachForm.onsubmit = async (e) => {
  e.preventDefault()
  const f = outreachForm.elements
  const typed = f.count.value
  const row = { id: newId(), month: f.month.value, source: f.source.value, count: Number(typed) }
  f.count.value = ''
  f.count.blur()
  const ok = await save({ action: 'addOutreach', ...row }, (d) => ({ ...d, outreach: [...d.outreach, row] }))
  if (!ok && !f.count.value) f.count.value = typed
}

// ---------- screens and menu ----------
const VIEWS = ['overview', 'deals', 'sources', 'outreach', 'spend']
function menu(open) {
  $('#side').classList.toggle('open', open)
  $('#plus').classList.toggle('open', open)
  $('#plus').setAttribute('aria-expanded', String(open))
  $('#backdrop').hidden = !open
}
function route() {
  const view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview'
  VIEWS.forEach((v) => { $('#v-' + v).hidden = v !== view })
  document.querySelectorAll('.links a').forEach((a) => {
    if (a.dataset.view === view) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  menu(false)
  scrollTo(0, 0)
  $('.main').scrollTop = 0 // on wide screens the sheet scrolls, not the page
}
$('#plus').onclick = () => menu(!$('#side').classList.contains('open'))
$('#backdrop').onclick = () => menu(false)
document.querySelectorAll('.links a').forEach((a) => a.addEventListener('click', () => menu(false)))
addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false) })
addEventListener('hashchange', route)
route()

// the four boxes show a dot for each digit typed; the fourth digit signs in
const boxes = [...document.querySelectorAll('.pin i')]
function paint() {
  const typed = $('#code').value.length
  boxes.forEach((box, i) => {
    box.textContent = i < typed ? '•' : ''
    box.classList.toggle('next', i === Math.min(typed, 3))
  })
}
$('#code').oninput = () => {
  $('#code').value = $('#code').value.replace(/\D/g, '').slice(0, 4)
  $('#gateMsg').textContent = ''
  paint()
  if ($('#code').value.length === 4) $('#gate').requestSubmit()
}

$('#gate').onsubmit = async (e) => {
  e.preventDefault()
  const button = e.target.querySelector('button')
  if (button.disabled) return
  localStorage.setItem(KEY, $('#code').value)
  button.disabled = true
  try {
    show(await call())
    $('#code').value = ''
    $('#code').blur()
  } catch (err) {
    localStorage.removeItem(KEY)
    $('#gateMsg').textContent = err.message
    $('#code').value = ''
  }
  button.disabled = false
  paint()
}

// fold the menu down to icons, and remember it on this device
function rail(folded) {
  $('#app').classList.toggle('rail', folded)
  $('#rail').setAttribute('aria-pressed', String(folded))
  $('#rail').setAttribute('aria-label', folded ? 'Expand menu' : 'Collapse menu')
}
$('#rail').onclick = () => {
  const folded = !$('#app').classList.contains('rail')
  rail(folded)
  localStorage.setItem('bersk-rail', folded ? '1' : '')
}
rail(localStorage.getItem('bersk-rail') === '1')
document.querySelectorAll('.links a').forEach((a) => { a.title = a.querySelector('span').textContent })

$('#signOut').onclick = () => { menu(false); history.replaceState(null, '', location.pathname); route(); localStorage.removeItem(KEY); data = { deals: [], spend: [], outreach: [] }; gate() }

addEventListener('visibilitychange', () => { if (!document.hidden && !$('#app').hidden) refresh() })
setInterval(() => { if (!document.hidden && !$('#app').hidden) refresh() }, 30000)

paint()
if (localStorage.getItem(KEY)) refresh()
else gate()
