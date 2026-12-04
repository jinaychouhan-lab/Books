// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-gray; icon-glyph: book-open;

/*  BOOKS. \u2014 simple, modern accounting for your business.
    Invoices \u00b7 PDFs \u00b7 Stock \u00b7 Ledgers \u00b7 Bills with partner voting \u00b7 Analytics
    Excel workbook + JSON data + daily backups, organised in folders.

    Folder:  iCloud Drive \u203a Scriptable \u203a BOOKS
    Sharing with partners: share an iCloud Drive folder with them, then in
    Scriptable \u203a Settings \u203a File Bookmarks add that folder with the name BOOKS
    on every phone. BOOKS. will automatically use the shared folder.          */

const APP = 'BOOKS'
const VERSION = '1.0'

/* ================================================================
   CORE \u2014 accounting engine (shared by the app UI, PDFs and Excel)
   ================================================================ */
function CORE() {
  const COLS = ['partners', 'parties', 'items', 'invoices', 'bills', 'votes', 'payments', 'adjustments', 'capital']
  const live = a => (a || []).filter(r => r && !r.del)
  const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 }
  const r2 = n => Math.round((num(n) + Number.EPSILON) * 100) / 100
  const z = n => String(n).padStart(2, '0')
  const ymd = d => d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate())
  const today = () => ymd(new Date())
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d) }
  const days = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5)
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dfmt = (s, y = true) => { if (!s) return ''; const [Y, Mo, Dd] = s.split('-').map(Number); return Dd + ' ' + MON[Mo - 1] + (y ? ' ' + Y : '') }
  const fyStart = s => { const [y, m] = s.split('-').map(Number); return m >= 4 ? y : y - 1 }
  const fyOf = s => { const a = fyStart(s); return z(a % 100) + '-' + z((a + 1) % 100) }
  const MODES = { cash: 'Cash', bank: 'Bank', upi: 'UPI', credit: 'On credit' }
  const byId = (D, col, id) => (D[col] || []).find(r => r.id === id)

  function inr(n, dp = 2) {
    n = num(n); const neg = n < 0; n = Math.abs(n)
    let [i, f] = n.toFixed(dp).split('.')
    let last = i.slice(-3), rest = i.slice(0, -3)
    if (rest) last = ',' + last
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')
    return (neg ? '-' : '') + rest + last + (dp ? '.' + f : '')
  }

  function words(n) {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
    const two = x => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '')
    const three = x => x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' + two(x % 100) : '') : two(x)
    const conv = x => {
      if (x === 0) return 'Zero'
      let s = ''; const cr = Math.floor(x / 1e7); x %= 1e7
      const l = Math.floor(x / 1e5); x %= 1e5; const t = Math.floor(x / 1e3); x %= 1e3
      if (cr) s += conv(cr) + ' Crore '
      if (l) s += two(l) + ' Lakh '
      if (t) s += two(t) + ' Thousand '
      if (x) s += three(x)
      return s.trim()
    }
    n = Math.abs(r2(n)); const r = Math.floor(n), p = Math.round((n - r) * 100)
    return 'Rupees ' + conv(r) + (p ? ' and ' + two(p) + ' Paise' : '') + ' Only'
  }

  // Totals for an invoice or bill
  function calc(doc, D) {
    const biz = D.biz || {}, tax = biz.tax !== false
    const party = doc.partyId ? byId(D, 'parties', doc.partyId) : null
    const st = s => String(s || '').trim().toLowerCase()
    const inter = !!(tax && party && party.state && biz.state && st(party.state) !== st(biz.state))
    let sub = 0, tx = 0
    const lines = (doc.lines || []).map(l => {
      const amt = r2(num(l.qty) * num(l.rate)); const t = tax ? amt * num(l.gst) / 100 : 0
      sub += amt; tx += t; return Object.assign({}, l, { amt, tax: r2(t) })
    })
    sub = r2(sub)
    const disc = Math.min(r2(doc.discount), sub), taxable = r2(sub - disc)
    const tax2 = r2(sub ? tx * taxable / sub : 0), gross = r2(taxable + tax2)
    const total = doc.noRound ? gross : Math.round(gross), half = r2(tax2 / 2)
    return { lines, sub, disc, taxable, tax: tax2, igst: inter ? tax2 : 0, cgst: inter ? 0 : half, sgst: inter ? 0 : r2(tax2 - half), inter, roundOff: r2(total - gross), total, party }
  }

  const paidOf = (D, invId) => r2(live(D.payments).filter(p => p.invId === invId && p.type === 'in').reduce((a, p) => a + num(p.amount), 0))

  function invStatus(D, inv) {
    const T = calc(inv, D), paid = paidOf(D, inv.id)
    let due = r2(Math.max(0, T.total - paid)); if (due <= 0.5) due = 0
    let status = due === 0 ? 'paid' : paid > 0 ? 'partial' : 'unpaid'
    if (status !== 'paid' && inv.due && inv.due < today()) status = 'overdue'
    return { total: T.total, paid, due, status, T }
  }

  // Voting: majority (default), all (unanimous) or share (weighted by partner share %)
  function billStatus(D, b) {
    const ps = live(D.partners), n = ps.length, rev = b.rev || 1, vs = {}
    for (const v of live(D.votes)) if (v.billId === b.id && (v.rev || 1) === rev) vs[v.partnerId] = v
    const yes = ps.filter(p => vs[p.id] && vs[p.id].v === 'yes'), no = ps.filter(p => vs[p.id] && vs[p.id].v === 'no')
    const mode = (D.rules || {}).mode || 'majority'
    let status = 'pending'
    if (n <= 1) status = no.length ? 'rejected' : 'approved'
    else if (mode === 'all') { if (no.length) status = 'rejected'; else if (yes.length === n) status = 'approved' }
    else if (mode === 'share') {
      const tot = ps.reduce((a, p) => a + num(p.share), 0), w = p => tot > 0 ? num(p.share) : 1, T = tot > 0 ? tot : n
      const ys = yes.reduce((a, p) => a + w(p), 0) / T * 100, ns = no.reduce((a, p) => a + w(p), 0) / T * 100
      if (ys > 50) status = 'approved'; else if (ns >= 50) status = 'rejected'
    } else { if (yes.length > n / 2) status = 'approved'; else if (no.length >= n / 2) status = 'rejected' }
    return { status, yes: yes.length, no: no.length, n, votes: vs, waiting: ps.filter(p => !vs[p.id]) }
  }
  const approved = (D, b) => billStatus(D, b).status === 'approved'

  function stockMap(D) {
    const m = {}
    for (const it of live(D.items)) m[it.id] = { qty: num(it.opening), inQ: num(it.opening), inV: num(it.opening) * num(it.cost), out: 0, cost: num(it.cost) }
    for (const b of live(D.bills)) if (b.kind === 'purchase' && approved(D, b)) for (const l of b.lines || []) {
      const s = m[l.itemId]; if (s) { s.qty += num(l.qty); s.inQ += num(l.qty); s.inV += num(l.qty) * num(l.rate) }
    }
    for (const i of live(D.invoices)) for (const l of i.lines || []) { const s = m[l.itemId]; if (s) { s.qty -= num(l.qty); s.out += num(l.qty) } }
    for (const a of live(D.adjustments)) { const s = m[a.itemId]; if (s) s.qty += num(a.qty) }
    for (const id in m) { const s = m[id]; s.qty = r2(s.qty); s.avg = s.inQ > 0 ? s.inV / s.inQ : s.cost; s.value = r2(Math.max(0, s.qty) * s.avg) }
    return m
  }

  function stockLedger(D, itemId) {
    const it = byId(D, 'items', itemId) || {}, E = []
    for (const b of live(D.bills)) if (b.kind === 'purchase' && approved(D, b)) for (const l of b.lines || []) if (l.itemId === itemId)
      E.push({ date: b.date, c: b.c || 0, text: 'Purchase' + (b.partyId ? ' \u00b7 ' + ((byId(D, 'parties', b.partyId) || {}).name || '') : ''), inQ: num(l.qty), outQ: 0, rate: num(l.rate) })
    for (const i of live(D.invoices)) for (const l of i.lines || []) if (l.itemId === itemId)
      E.push({ date: i.date, c: i.c || 0, text: 'Sale \u00b7 ' + i.no, inQ: 0, outQ: num(l.qty), rate: num(l.rate) })
    for (const a of live(D.adjustments)) if (a.itemId === itemId)
      E.push({ date: a.date, c: a.c || 0, text: 'Adjustment' + (a.note ? ' \u00b7 ' + a.note : ''), inQ: num(a.qty) > 0 ? num(a.qty) : 0, outQ: num(a.qty) < 0 ? -num(a.qty) : 0 })
    E.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.c - b.c)
    let bal = num(it.opening)
    return { opening: bal, rows: E.map(e => { bal = r2(bal + e.inQ - e.outQ); return Object.assign(e, { bal }) }), closing: bal }
  }

  function partyEntries(D) {
    const E = {}, push = (pid, e) => { (E[pid] = E[pid] || []).push(e) }
    for (const i of live(D.invoices)) push(i.partyId, { date: i.date, c: i.c || 0, text: 'Invoice ' + i.no, kind: 'inv', id: i.id, dr: calc(i, D).total, cr: 0 })
    for (const p of live(D.payments)) if (p.partyId) {
      const inv = p.invId && byId(D, 'invoices', p.invId)
      push(p.partyId, { date: p.date, c: p.c || 0, text: (p.type === 'in' ? 'Received' : 'Paid') + ' \u00b7 ' + (MODES[p.mode] || p.mode) + (inv ? ' \u00b7 ' + inv.no : '') + (p.note ? ' \u00b7 ' + p.note : ''), kind: 'pay', id: p.id, dr: p.type === 'out' ? num(p.amount) : 0, cr: p.type === 'in' ? num(p.amount) : 0 })
    }
    for (const b of live(D.bills)) if (b.partyId && approved(D, b)) {
      const T = calc(b, D), lab = (b.kind === 'purchase' ? 'Purchase' : (b.category || 'Expense')) + (b.no ? ' #' + b.no : '')
      push(b.partyId, { date: b.date, c: b.c || 0, text: 'Bill \u00b7 ' + lab, kind: 'bill', id: b.id, dr: 0, cr: T.total })
      if (b.paid && b.paid !== 'credit') push(b.partyId, { date: b.date, c: (b.c || 0) + 1, text: 'Paid \u00b7 ' + MODES[b.paid] + ' \u00b7 ' + lab, kind: 'bill', id: b.id, dr: T.total, cr: 0 })
    }
    for (const k in E) E[k].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.c - b.c)
    return E
  }

  // Positive balance = they owe you (receivable). Negative = you owe them (payable).
  function partyLedger(D, pid, f, t, E) {
    E = E || partyEntries(D)
    const p = byId(D, 'parties', pid) || {}
    let bal = num(p.opening), opening = bal, tdr = 0, tcr = 0; const rows = []
    for (const e of E[pid] || []) {
      if (f && e.date < f) { bal += e.dr - e.cr; opening = bal; continue }
      if (t && e.date > t) continue
      bal += e.dr - e.cr; tdr += e.dr; tcr += e.cr; rows.push(Object.assign({}, e, { bal: r2(bal) }))
    }
    return { opening: r2(opening), rows, closing: r2(bal), tdr: r2(tdr), tcr: r2(tcr) }
  }

  function balances(D) {
    const E = partyEntries(D); let recv = 0, pay = 0; const by = {}
    for (const p of live(D.parties)) { const c = partyLedger(D, p.id, '', '', E).closing; by[p.id] = c; if (c > 0) recv += c; else pay -= c }
    return { recv: r2(recv), pay: r2(pay), by, cash: book(D, 'cash').closing, bank: book(D, 'bank').closing }
  }

  // Cash book / bank book (UPI counts as bank)
  function book(D, which) {
    const k = m => m === 'cash' ? 'cash' : 'bank', b = D.biz || {}
    const open = num(which === 'cash' ? b.openCash : b.openBank), E = []
    const pn = id => (byId(D, 'parties', id) || {}).name || ''
    for (const p of live(D.payments)) if (k(p.mode) === which)
      E.push({ date: p.date, c: p.c || 0, text: (p.type === 'in' ? 'From ' : 'To ') + (pn(p.partyId) || p.note || 'Payment') + (p.mode === 'upi' ? ' \u00b7 UPI' : ''), inn: p.type === 'in' ? num(p.amount) : 0, out: p.type === 'out' ? num(p.amount) : 0, kind: 'pay', id: p.id })
    for (const c of live(D.capital)) if (k(c.mode) === which) {
      const pr = byId(D, 'partners', c.partnerId) || {}
      E.push({ date: c.date, c: c.c || 0, text: (c.type === 'in' ? 'Capital \u00b7 ' : 'Drawings \u00b7 ') + (pr.name || ''), inn: c.type === 'in' ? num(c.amount) : 0, out: c.type === 'out' ? num(c.amount) : 0, kind: 'cap', id: c.id })
    }
    for (const bl of live(D.bills)) if (bl.paid && bl.paid !== 'credit' && k(bl.paid) === which && approved(D, bl))
      E.push({ date: bl.date, c: bl.c || 0, text: (bl.kind === 'purchase' ? 'Purchase' : (bl.category || 'Expense')) + (bl.partyId ? ' \u00b7 ' + pn(bl.partyId) : ''), inn: 0, out: calc(bl, D).total, kind: 'bill', id: bl.id })
    E.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.c - b.c)
    let bal = open
    const rows = E.map(e => { bal += e.inn - e.out; return Object.assign(e, { bal: r2(bal) }) })
    return { opening: open, rows, closing: r2(bal) }
  }

  function summary(D, f, t) {
    const inR = d => (!f || d >= f) && (!t || d <= t), st = stockMap(D)
    let sales = 0, taxable = 0, outGST = 0, cogs = 0, count = 0; const ti = {}, tp = {}
    for (const inv of live(D.invoices)) if (inR(inv.date)) {
      const T = calc(inv, D); sales += T.total; taxable += T.taxable; outGST += T.tax; count++
      const fct = T.sub ? T.taxable / T.sub : 1
      for (const l of T.lines) {
        const key = l.itemId || ('c:' + l.name), o = ti[key] = ti[key] || { name: l.name, qty: 0, amt: 0, unit: l.unit || '' }
        o.qty += num(l.qty); o.amt += l.amt * fct
        if (l.itemId && st[l.itemId]) cogs += num(l.qty) * st[l.itemId].avg
      }
      tp[inv.partyId] = (tp[inv.partyId] || 0) + T.total
    }
    let purchases = 0, expenses = 0, inGST = 0, paidOut = 0; const cats = {}
    for (const b of live(D.bills)) if (inR(b.date) && approved(D, b)) {
      const T = calc(b, D); inGST += T.tax
      if (b.kind === 'purchase') purchases += T.taxable
      else { expenses += T.taxable; cats[b.category || 'Other'] = (cats[b.category || 'Other'] || 0) + T.taxable }
      if (b.paid && b.paid !== 'credit') paidOut += T.total
    }
    let receipts = 0
    for (const p of live(D.payments)) if (inR(p.date)) { if (p.type === 'in') receipts += num(p.amount); else paidOut += num(p.amount) }
    return {
      sales: r2(sales), taxable: r2(taxable), outGST: r2(outGST), inGST: r2(inGST), netGST: r2(outGST - inGST), cogs: r2(cogs),
      purchases: r2(purchases), expenses: r2(expenses), profit: r2(taxable - cogs - expenses), receipts: r2(receipts), paidOut: r2(paidOut), count,
      topItems: Object.values(ti).sort((a, b) => b.amt - a.amt),
      topParties: Object.keys(tp).map(id => ({ id, amt: tp[id] })).sort((a, b) => b.amt - a.amt),
      cats: Object.keys(cats).map(k => [k, r2(cats[k])]).sort((a, b) => b[1] - a[1])
    }
  }

  function monthly(D, n) {
    const out = [], now = new Date()
    for (let i = n - 1; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push({ key: d.getFullYear() + '-' + z(d.getMonth() + 1), label: MON[d.getMonth()], sales: 0, spend: 0 }) }
    const idx = {}; out.forEach((m, i) => idx[m.key] = i)
    for (const inv of live(D.invoices)) { const i = idx[(inv.date || '').slice(0, 7)]; if (i != null) out[i].sales += calc(inv, D).total }
    for (const b of live(D.bills)) { const i = idx[(b.date || '').slice(0, 7)]; if (i != null && approved(D, b)) out[i].spend += calc(b, D).total }
    return out
  }

  function aging(D) {
    const b = [['Not due', 0], ['1\u201330 days', 0], ['31\u201360 days', 0], ['60+ days', 0]], t = today(); let total = 0
    for (const inv of live(D.invoices)) {
      const s = invStatus(D, inv); if (!s.due) continue
      const od = days(inv.due || inv.date, t); total += s.due
      b[od <= 0 ? 0 : od <= 30 ? 1 : od <= 60 ? 2 : 3][1] += s.due
    }
    return { total: r2(total), b }
  }

  function partnerStats(D) {
    const [f, t] = [fyStart(today()) + '-04-01', (fyStart(today()) + 1) + '-03-31']
    const profit = summary(D, f, t).profit, ps = live(D.partners)
    const tot = ps.reduce((a, p) => a + num(p.share), 0)
    return ps.map(p => {
      let cap = 0; for (const c of live(D.capital)) if (c.partnerId === p.id) cap += c.type === 'in' ? num(c.amount) : -num(c.amount)
      const sh = tot > 0 ? num(p.share) / tot : 1 / (ps.length || 1)
      return { p, capital: r2(cap), share: num(p.share), profit: r2(profit * sh) }
    })
  }

  // Record-level merge: newest edit wins per record (u = updated-at). Used to sync partner phones.
  function merge(a, b) {
    if (!a) return b; if (!b) return a
    const out = Object.assign({}, a, b)
    for (const k of COLS) {
      const m = new Map()
      for (const r of a[k] || []) m.set(r.id, r)
      for (const r of b[k] || []) { const x = m.get(r.id); if (!x || (r.u || 0) >= (x.u || 0)) m.set(r.id, r) }
      out[k] = Array.from(m.values())
    }
    for (const k of ['biz', 'rules']) out[k] = ((b[k] || {}).u || 0) >= ((a[k] || {}).u || 0) ? (b[k] || a[k]) : a[k]
    return out
  }

  return { COLS, live, num, r2, ymd, today, addDays, days, MON, dfmt, fyStart, fyOf, MODES, byId, inr, words, calc, paidOf, invStatus, billStatus, approved, stockMap, stockLedger, partyEntries, partyLedger, balances, book, summary, monthly, aging, partnerStats, merge }
}

/* ================================================================
   UI \u2014 runs inside the WebView (serialised into the page)
   ================================================================ */
function UI() {
  const C = CORE(), live = C.live, num = C.num, today = C.today
  let D = null, ME = null, INFO = {}, TAB = 'home', PERIOD = 'month'
  const SEG = { sales: 'all', bills: 'pending', ledgers: 'parties', stock: 'all', ptype: 'all', prange: 'fy' }
  const SR = { sales: '', stock: '', parties: '', bills: '' }
  const $ = (s, r) => (r || document).querySelector(s)
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  const clone = o => JSON.parse(JSON.stringify(o))
  const M = n => (n < 0 ? '-' : '') + '\u20b9' + C.inr(Math.abs(n))
  const M0 = n => (n < 0 ? '-' : '') + '\u20b9' + C.inr(Math.abs(Math.round(n)), 0)
  const short = n => {
    const a = Math.abs(n), s = n < 0 ? '-' : '', t = (v, d) => v.toFixed(d).replace(/\.?0+$/, '')
    if (a >= 1e7) return s + '\u20b9' + t(a / 1e7, 2) + 'Cr'; if (a >= 1e5) return s + '\u20b9' + t(a / 1e5, 2) + 'L'
    if (a >= 1e4) return s + '\u20b9' + t(a / 1e3, 1) + 'K'; return s + '\u20b9' + C.inr(a, 0)
  }
  const find = (col, id) => live(D[col]).find(r => r.id === id)
  const party = id => find('parties', id), item = id => find('items', id), partner = id => find('partners', id)
  const pname = id => (party(id) || {}).name || '\u2014'
  const first = s => String(s || '').split(' ')[0]
  const initials = s => String(s || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?'
  const isOwner = () => (partner(ME) || {}).role === 'owner'
  const taxOn = () => D.biz.tax !== false
  const hash = (s, salt) => { let x = 5381; for (const ch of salt + ':' + s) x = ((x << 5) + x + ch.charCodeAt(0)) | 0; return (x >>> 0).toString(36) }

  /* ---------- bridge to Scriptable ---------- */
  const Qm = window.__q || (window.__q = []), pend = {}; let seq = 0
  if (!window.__take) window.__take = () => Qm.length ? JSON.stringify(Qm.splice(0, Qm.length)) : ''
  const plog = m => { try { Qm.push({ id: 0, action: 'log', payload: { msg: String(m) } }) } catch (e) { } }
  plog('UI script running')
  window.__reply = (id, res) => { const f = pend[id]; delete pend[id]; if (f) f(res) }
  function native(action, payload) {
    return new Promise(res => { const id = ++seq; pend[id] = res; Qm.push({ id, action, payload: payload || {} }) })
  }

  /* ---------- icons ---------- */
  const IC = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    sales: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
    bills: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 14l2 2 4-4',
    stock: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
    ledger: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H20v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H20M9 7.5h7M9 11h5',
    plus: 'M12 5v14M5 12h14', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', chev: 'M9 6l6 6-6 6',
    check: 'M5 12.5l4.5 4.5L19 7', x: 'M6 6l12 12M18 6 6 18',
    share: 'M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
    in: 'M17 7 7 17M7 9v8h8', out: 'M7 17 17 7M9 7h8v8',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3',
    folder: 'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
    table: 'M4 4h16v16H4zM4 9.5h16M4 15h16M10 4v16', refresh: 'M20 11a8 8 0 0 0-14.7-4.3L4 8M4 4v4h4M4 13a8 8 0 0 0 14.7 4.3L20 16M20 20v-4h-4',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', store: 'M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5',
    wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01',
    bank: 'M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18', alert: 'M12 4 2.5 20h19zM12 10v4M12 17h.01',
    copy: 'M8 8h12v12H8zM16 8V4H4v12h4', msg: 'M4 5h16v11H8l-4 4z', lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    adjust: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4', box: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8'
  }
  const ic = (n, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`

  /* ---------- shell ---------- */
  const TABS = [['home', 'Home', 'home'], ['sales', 'Sales', 'sales'], ['bills', 'Bills', 'bills'], ['stock', 'Stock', 'stock'], ['ledgers', 'Ledgers', 'ledger']]
  document.getElementById('app').innerHTML = `<main id="view"><div class="splash"><b>BOOKS.</b><span>Opening your books\u2026</span></div></main>
    <nav class="tabs">${TABS.map(([k, l, i]) => `<button data-act="tab" data-v="${k}" id="t-${k}">${ic(i, 23)}<span>${l}</span><em class="badge"></em></button>`).join('')}</nav>
    <div id="sheets"></div><div id="toast"></div>`

  /* ---------- sheets, pickers, dialogs ---------- */
  const stack = []
  function sheet(o) {
    const el = document.createElement('div'); el.className = 'sw' + (o.small ? ' sm' : '')
    el.innerHTML = `<div class="bd"></div><div class="sheet"><div class="grab"></div><div class="sh"><button class="hl">${esc(o.left || (o.state ? 'Cancel' : 'Close'))}</button><b>${esc(o.title || '')}</b><button class="hr">${esc(o.right || '')}</button></div><div class="sb"></div></div>`
    $('#sheets').appendChild(el)
    const s = Object.assign({ el, acts: {} }, o)
    s.bodyEl = $('.sb', el)
    s.set = html => { const st = s.bodyEl.scrollTop; s.bodyEl.innerHTML = html; s.bodyEl.scrollTop = st }
    s.close = v => { const i = stack.indexOf(s); if (i < 0) return; stack.splice(i, 1); el.classList.remove('open'); setTimeout(() => el.remove(), 330); if (s.onClose) s.onClose(v) }
    s.refresh = () => { if (s.render) { const h = s.render(s); if (h == null) return s.close(); s.set(h) } }
    s.title = t => { $('.sh b', el).textContent = t }
    $('.hl', el).onclick = () => s.close()
    $('.bd', el).onclick = () => { if (!s.state) s.close() }
    const hr = $('.hr', el); if (!o.right) hr.style.visibility = 'hidden'; else hr.onclick = () => s.onRight && s.onRight()
    stack.push(s); s.refresh()
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open')))
    return s
  }
  const refreshSheets = () => stack.slice().forEach(s => s.render && s.refresh())
  const topSheet = el => { const sw = el.closest && el.closest('.sw'); return sw && stack.find(s => s.el === sw) }

  function pick({ title, items, newLabel, onNew, emptyText }) {
    return new Promise(res => {
      let q = ''
      const list = () => {
        const f = items.filter(i => !q || (i.label + ' ' + (i.sub || '')).toLowerCase().includes(q))
        return f.length ? f.map(i => `<div class="row" data-act="ppick" data-id="${esc(i.id)}"><div class="m"><div class="t">${esc(i.label)}</div>${i.sub ? `<div class="s">${esc(i.sub)}</div>` : ''}</div>${i.right ? `<div class="r"><div class="num">${i.right}</div>${i.rsub ? `<div class="s">${i.rsub}</div>` : ''}</div>` : ''}</div>`).join('')
          : `<div class="empty">${esc(emptyText || 'Nothing here yet')}</div>`
      }
      const s = sheet({ title, render: () => `<label class="srch">${ic('search', 18)}<input data-search="pick" placeholder="Search" autocomplete="off" value="${esc(q)}"></label>${newLabel ? `<button class="btn ghost sm" data-act="pnew">${ic('plus', 18)} ${esc(newLabel)}</button>` : ''}<div class="list plist">${list()}</div>` })
      s.acts.ppick = d => s.close(d.id)
      s.acts.pnew = async () => { const id = await onNew(); if (id) s.close(id) }
      s.onSearch = v => { q = v.toLowerCase(); $('.plist', s.el).innerHTML = list() }
      s.onClose = v => res(v || null)
    })
  }

  function ask({ title, text, input, ok, cancel, danger }) {
    return new Promise(res => {
      const el = document.createElement('div'); el.className = 'dlg'
      el.innerHTML = `<div class="dc"><b>${esc(title)}</b>${text ? `<p>${esc(text)}</p>` : ''}${input ? `<input type="${input.type || 'text'}" inputmode="${input.mode || 'text'}" placeholder="${esc(input.ph || '')}" value="${esc(input.value || '')}">` : ''}<div class="db">${cancel === false ? '' : `<button data-x="0">${esc(cancel || 'Cancel')}</button>`}<button data-x="1" class="${danger ? 'neg' : 'acc'}">${esc(ok || 'OK')}</button></div></div>`
      document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('open'))
      const inp = $('input', el); if (inp) setTimeout(() => inp.focus(), 60)
      el.onclick = e => {
        const b = e.target.closest('[data-x]'); if (!b) return
        const v = b.dataset.x === '1' ? (inp ? inp.value : true) : false
        el.classList.remove('open'); setTimeout(() => el.remove(), 200); res(v)
      }
    })
  }
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400) }

  /* ---------- data ops ---------- */
  function put(col, rec) {
    const now = Date.now(); rec.u = now; rec.by = rec.by || ME; rec.eb = ME; if (!rec.c) rec.c = now
    const a = D[col] || (D[col] = []), i = a.findIndex(r => r.id === rec.id)
    if (i >= 0) a[i] = rec; else a.push(rec); return rec
  }
  function drop(col, id) { const r = (D[col] || []).find(r => r.id === id); if (r) { r.del = true; r.u = Date.now(); r.eb = ME } }
  const setBiz = o => { D.biz = Object.assign({}, D.biz, o, { u: Date.now() }) }
  const setRules = o => { D.rules = Object.assign({}, D.rules, o, { u: Date.now() }) }
  function commit(msg) { render(); refreshSheets(); persist(); if (msg) toast(msg) }
  const sig = d => C.COLS.map(k => { const a = d[k] || []; let s = 0; for (const r of a) s += r.u || 0; return a.length + '.' + s }).join('|') + '|' + ((d.biz || {}).u || 0) + '|' + ((d.rules || {}).u || 0)
  function absorb(data) { if (!data) return; const before = sig(D); D = C.merge(data, D); if (sig(D) !== before) { render(); refreshSheets() } }
  let saveT = null, saving = false, again = false, lastSync = Date.now()
  function persist() { clearTimeout(saveT); saveT = setTimeout(doSave, 250) }
  async function doSave() {
    if (saving) { again = true; return }
    saving = true; const r = await native('save', { data: D }); saving = false
    if (r && r.data) { absorb(r.data); lastSync = Date.now() } else if (r && r.error) toast('Could not save: ' + r.error)
    if (again) { again = false; doSave() }
  }
  async function sync(show) {
    if (saving || stack.some(s => s.state)) return
    const r = await native('load'); if (r && r.data) { absorb(r.data); lastSync = Date.now(); if (show) toast('Up to date') }
  }
  setInterval(() => sync(false), 20000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(false) })

  /* ---------- helpers ---------- */
  function range(k, off) {
    off = off || 0; const t = today(), [y, m] = t.split('-').map(Number)
    if (k === 'month' || k === 'last') { const mm = m - 1 + (k === 'last' ? -1 : 0) + off; return [C.ymd(new Date(y, mm, 1)), C.ymd(new Date(y, mm + 1, 0))] }
    if (k === 'fy') { const a = C.fyStart(t) + off; return [a + '-04-01', (a + 1) + '-03-31'] }
    return off ? null : ['', '']
  }
  function nextInvNo(date) {
    const pre = (D.biz.prefix || 'INV').trim(), fy = C.fyOf(date || today()), base = pre + '/' + fy + '/'
    let max = 0; for (const i of live(D.invoices)) if ((i.no || '').startsWith(base)) max = Math.max(max, parseInt(i.no.slice(base.length)) || 0)
    return base + String(max + 1).padStart(4, '0')
  }
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : (b || a + 's'))
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
  const CHIP = { paid: 'Paid', partial: 'Part paid', unpaid: 'Unpaid', overdue: 'Overdue', pending: 'Voting', approved: 'Approved', rejected: 'Rejected' }
  const chip = s => `<span class="chip ${s}">${CHIP[s] || esc(s)}</span>`
  const topBtns = () => `<div class="tb"><button class="add2" data-act="fab" aria-label="Add new">${ic('plus', 22)}</button><button class="av" data-act="more" aria-label="Menu">${esc(initials((partner(ME) || {}).name))}</button></div>`
  const head = (title, sub) => `<header class="top"><div>${sub ? `<div class="eyebrow">${sub}</div>` : ''}<h1>${esc(title)}</h1></div>${topBtns()}</header>`
  const seg = (key, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button class="${v === cur ? 'on' : ''}" data-act="seg" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`
  const segL = (key, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button class="${v === cur ? 'on' : ''}" data-act="${key}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`
