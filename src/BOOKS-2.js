  const chipsL = (key, opts, cur) => `<div class="chips">${opts.map(([v, l]) => `<button class="${String(v) === String(cur) ? 'on' : ''}" data-act="${key}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`
  const chipsW = (key, opts, cur) => chipsL(key, opts, cur).replace('class="chips"', 'class="chips wrap"')
  const srch = (key, ph) => `<label class="srch">${ic('search', 18)}<input data-search="${key}" placeholder="${esc(ph)}" value="${esc(SR[key])}" autocomplete="off"></label>`
  const empty = (icon, t, s, act, label) => `<div class="empty big-e">${ic(icon, 34)}<b>${t}</b><span>${s}</span>${act ? `<button class="btn acc sm" data-act="${act}">${label}</button>` : ''}</div>`
  function row(o) {
    return `<div class="row ${o.cls || ''}"${o.act ? ` data-act="${o.act}" data-id="${esc(o.id || '')}"` : ''}>${o.icon || ''}<div class="m"><div class="t">${o.title}</div>${o.sub ? `<div class="s">${o.sub}</div>` : ''}</div>${o.right != null ? `<div class="r"><div class="num">${o.right}</div>${o.rsub ? `<div class="s">${o.rsub}</div>` : ''}</div>` : ''}</div>`
  }
  const kv = (k, v, cls) => `<div class="kv ${cls || ''}"><span>${k}</span><b class="num">${v}</b></div>`
  const billTitle = b => b.kind === 'purchase' ? (pname(b.partyId) + (b.no ? ' \u00b7 #' + b.no : '')) : (b.category || 'Expense') + (b.partyId ? ' \u00b7 ' + pname(b.partyId) : '')
  const myVote = b => { const v = live(D.votes).find(v => v.billId === b.id && v.partnerId === ME && (v.rev || 1) === (b.rev || 1)); return v && v.v }
  const pendingForMe = () => live(D.bills).filter(b => C.billStatus(D, b).status === 'pending' && !myVote(b)).sort((a, b) => b.c - a.c)
  const RULES = { majority: 'More than half of partners approve', all: 'Every partner must approve', share: 'Partners holding over 50% share approve' }

  /* ================= VIEWS ================= */
  const VIEWS = {}, LISTS = {}

  VIEWS.home = () => {
    const b = D.biz, me = partner(ME), [f, t] = range(PERIOD), pr = range(PERIOD, -1)
    const S = C.summary(D, f, t), P = pr ? C.summary(D, pr[0], pr[1]) : null
    const delta = P && P.sales ? (S.sales - P.sales) / P.sales * 100 : null
    const B = C.balances(D), pend = pendingForMe(), mon = C.monthly(D, 6)
    const max = Math.max(1, ...mon.map(m => Math.max(m.sales, m.spend)))
    const ag = C.aging(D), st = C.stockMap(D)
    const low = live(D.items).filter(i => num(i.low) > 0 && st[i.id] && st[i.id].qty <= num(i.low))
    const prevLbl = { month: 'last month', last: 'the month before', fy: 'last FY' }[PERIOD]
    let h = `<header class="top"><div><div class="eyebrow">${greet()}, ${esc(first(me && me.name))}</div><h1>${esc(b.name || 'BOOKS.')}</h1></div>${topBtns()}</header>`
    h += seg('period', [['month', 'This month'], ['last', 'Last month'], ['fy', 'This FY'], ['all', 'All']], PERIOD)
    h += `<section class="card hero"><div class="hl2">Sales</div><div class="big num">${M0(S.sales)}</div>
      <div class="s">${delta == null ? `${S.count} invoice${S.count === 1 ? '' : 's'}` : `<span class="dl ${delta >= 0 ? 'up' : 'dn'}">${delta >= 0 ? '\u25b2' : '\u25bc'} ${Math.abs(delta).toFixed(0)}%</span> vs ${prevLbl} \u00b7 ${S.count} invoice${S.count === 1 ? '' : 's'}`}</div>
      <div class="trio"><div><span>Profit</span><b class="num ${S.profit < 0 ? 'neg' : ''}">${short(S.profit)}</b></div><div><span>Expenses</span><b class="num">${short(S.expenses)}</b></div><div><span>Collected</span><b class="num">${short(S.receipts)}</b></div></div></section>`
    h += `<div class="kpis">
      <div class="card kpi" data-act="goLedger" data-v="parties"><span>To receive</span><b class="num pos">${short(B.recv)}</b></div>
      <div class="card kpi" data-act="goLedger" data-v="parties"><span>To pay</span><b class="num neg">${short(B.pay)}</b></div>
      <div class="card kpi" data-act="book" data-id="cash"><span>Cash in hand</span><b class="num">${short(B.cash)}</b></div>
      <div class="card kpi" data-act="book" data-id="bank"><span>Bank & UPI</span><b class="num">${short(B.bank)}</b></div></div>`
    h += `<div class="qa">${[['newInv', 'sales', 'Invoice'], ['newBill', 'bills', 'Bill'], ['payIn', 'in', 'Receive'], ['payOut', 'out', 'Pay']].map(([a, i, l]) => `<button data-act="${a}"><span>${ic(i)}</span>${l}</button>`).join('')}</div>`
    if (pend.length) h += `<section class="card"><div class="ch"><b>Needs your vote</b><span class="chip pending">${pend.length}</span></div>${pend.slice(0, 4).map(bl => {
      const T = C.calc(bl, D), bs = C.billStatus(D, bl)
      return `<div class="vote"><div class="m" data-act="bill" data-id="${bl.id}"><div class="t">${esc(billTitle(bl))}</div><div class="s">${M(T.total)} \u00b7 by ${esc(first((partner(bl.by) || {}).name))} \u00b7 ${bs.yes}/${bs.n} approved</div></div><button class="vb no" data-act="voteNo" data-id="${bl.id}" aria-label="Reject">${ic('x', 18)}</button><button class="vb yes" data-act="voteYes" data-id="${bl.id}" aria-label="Approve">${ic('check', 18)}</button></div>`
    }).join('')}</section>`
    h += `<section class="card"><div class="ch"><b>Sales vs spend</b><span class="lg"><i class="d a"></i>Sales<i class="d b"></i>Spend</span></div>
      <div class="chart">${mon.map(m => `<div class="c"><div class="bars"><i class="bar" style="height:${Math.max(m.sales ? 3 : 0, m.sales / max * 100)}%"></i><i class="bar b" style="height:${Math.max(m.spend ? 3 : 0, m.spend / max * 100)}%"></i></div><div class="lb">${m.label}</div></div>`).join('')}</div>
      <div class="s c2">Last 6 months \u00b7 best month ${short(Math.max(...mon.map(m => m.sales)))}</div></section>`
    if (ag.total > 0) h += `<section class="card"><div class="ch"><b>Money owed to you</b><span class="num">${short(ag.total)}</span></div>${ag.b.map(([l, v], i) => `<div class="hrow"><span>${l}</span><div class="hb"><i style="width:${v / ag.total * 100}%;background:${['var(--pos)', 'var(--acc)', 'var(--warn)', 'var(--neg)'][i]}"></i></div><b class="num">${short(v)}</b></div>`).join('')}</section>`
    if (S.topItems.length) { const mx = S.topItems[0].amt || 1; h += `<section class="card"><div class="ch"><b>Top selling</b><span class="s">${PERIOD === 'all' ? 'all time' : 'this period'}</span></div>${S.topItems.slice(0, 5).map(o => `<div class="hrow"><span class="ell">${esc(o.name)}</span><div class="hb"><i style="width:${o.amt / mx * 100}%"></i></div><b class="num">${short(o.amt)}</b></div>`).join('')}</section>` }
    if (S.topParties.length) h += `<section class="card"><div class="ch"><b>Top customers</b></div>${S.topParties.slice(0, 4).map((o, i) => `<div class="rank" data-act="party" data-id="${o.id}"><em>${i + 1}</em><span class="ell">${esc(pname(o.id))}</span><b class="num">${short(o.amt)}</b></div>`).join('')}</section>`
    if (low.length) h += `<section class="card"><div class="ch"><b>Running low</b><span class="chip overdue">${low.length}</span></div>${low.slice(0, 5).map(i => `<div class="rank" data-act="item" data-id="${i.id}"><em class="w">${ic('alert', 15)}</em><span class="ell">${esc(i.name)}</span><b class="num neg">${st[i.id].qty} ${esc(i.unit || '')}</b></div>`).join('')}</section>`
    if (taxOn()) h += `<section class="card"><div class="ch"><b>GST this period</b></div><div class="trio t2"><div><span>Output</span><b class="num">${short(S.outGST)}</b></div><div><span>Input</span><b class="num">${short(S.inGST)}</b></div><div><span>${S.netGST >= 0 ? 'Payable' : 'Credit'}</span><b class="num">${short(Math.abs(S.netGST))}</b></div></div></section>`
    const act = activity(6)
    if (act.length) h += `<section class="card"><div class="ch"><b>Recent activity</b></div>${act.join('')}</section>`
    h += `<p class="foot">${INFO.shared ? 'Shared folder \u00b7 synced with partners' : esc(INFO.where || 'BOOKS folder')}</p>`
    return h
  }

  function activity(n) {
    const out = []
    const who = r => first((partner(r.eb || r.by) || {}).name) || ''
    for (const k of ['invoices', 'bills', 'payments', 'votes', 'items', 'parties', 'capital']) for (const r of D[k] || []) out.push([k, r])
    out.sort((a, b) => (b[1].u || 0) - (a[1].u || 0))
    return out.slice(0, n).map(([k, r]) => {
      let t = '', ic2 = 'sales', act = '', id = r.id
      if (k === 'invoices') { t = (r.del ? 'Deleted invoice ' : 'Invoice ') + r.no + ' \u00b7 ' + pname(r.partyId); act = r.del ? '' : 'inv' }
      else if (k === 'bills') { t = (r.del ? 'Deleted bill \u00b7 ' : 'Bill \u00b7 ') + billTitle(r); ic2 = 'bills'; act = r.del ? '' : 'bill' }
      else if (k === 'payments') { t = (r.type === 'in' ? 'Received ' : 'Paid ') + M0(num(r.amount)) + (r.partyId ? ' \u00b7 ' + pname(r.partyId) : ''); ic2 = r.type === 'in' ? 'in' : 'out' }
      else if (k === 'votes') { const b = find('bills', r.billId); t = (r.v === 'yes' ? 'Approved ' : 'Rejected ') + (b ? billTitle(b) : 'a bill'); ic2 = r.v === 'yes' ? 'check' : 'x'; act = b ? 'bill' : ''; id = r.billId }
      else if (k === 'items') { t = 'Item \u00b7 ' + r.name; ic2 = 'box' }
      else if (k === 'parties') { t = 'Party \u00b7 ' + r.name; ic2 = 'user' }
      else { t = (r.type === 'in' ? 'Capital added ' : 'Drawings ') + M0(num(r.amount)); ic2 = 'wallet' }
      const ago = Math.round((Date.now() - (r.u || 0)) / 60000)
      const when = ago < 1 ? 'now' : ago < 60 ? ago + 'm' : ago < 1440 ? Math.round(ago / 60) + 'h' : Math.round(ago / 1440) + 'd'
      return `<div class="act"${act ? ` data-act="${act}" data-id="${id}"` : ''}><span class="ai">${ic(ic2, 15)}</span><span class="ell">${esc(t)}</span><em>${esc(who(r))} \u00b7 ${when}</em></div>`
    })
  }

  VIEWS.sales = () => {
    const L = live(D.invoices); let billed = 0, due = 0
    for (const i of L) { const s = C.invStatus(D, i); billed += s.total; due += s.due }
    return head('Sales', `${L.length} invoice${L.length === 1 ? '' : 's'}`) +
      `<div class="strip"><div><span>Billed</span><b class="num">${short(billed)}</b></div><div><span>Outstanding</span><b class="num neg">${short(due)}</b></div></div>` +
      srch('sales', 'Search invoice or customer') + seg('sales', [['all', 'All'], ['unpaid', 'Unpaid'], ['overdue', 'Overdue'], ['paid', 'Paid']], SEG.sales) + `<div id="lst">${LISTS.sales()}</div>`
  }
  LISTS.sales = () => {
    const q = SR.sales.toLowerCase()
    let L = live(D.invoices).map(i => ({ i, s: C.invStatus(D, i) }))
    if (SEG.sales === 'unpaid') L = L.filter(x => x.s.status !== 'paid')
    if (SEG.sales === 'overdue') L = L.filter(x => x.s.status === 'overdue')
    if (SEG.sales === 'paid') L = L.filter(x => x.s.status === 'paid')
    if (q) L = L.filter(x => (x.i.no + ' ' + pname(x.i.partyId)).toLowerCase().includes(q))
    L.sort((a, b) => a.i.date < b.i.date ? 1 : a.i.date > b.i.date ? -1 : (b.i.c || 0) - (a.i.c || 0))
    if (!L.length) return live(D.invoices).length ? `<div class="empty">No invoices match</div>` : empty('sales', 'No invoices yet', 'Create your first invoice and share it as a PDF.', 'newInv', 'New invoice')
    const groups = {}; L.forEach(x => { const k = x.i.date.slice(0, 7); (groups[k] = groups[k] || []).push(x) })
    return Object.keys(groups).map(k => { const [y, m] = k.split('-'); return `<div class="gh">${C.MON[+m - 1]} ${y}</div><div class="list">${groups[k].map(({ i, s }) => row({ act: 'inv', id: i.id, title: esc(pname(i.partyId)), sub: `${esc(i.no)} \u00b7 ${C.dfmt(i.date, false)}`, right: M(s.total), rsub: chip(s.status) })).join('')}</div>` }).join('')
  }

  VIEWS.bills = () => {
    const pcount = live(D.bills).filter(b => C.billStatus(D, b).status === 'pending').length
    return head('Bills', pcount ? `${pcount} waiting for votes` : 'Purchases & expenses') +
      `<div class="btns tight"><button class="btn ghost" data-act="newBill">${ic('box', 18)} Purchase</button><button class="btn ghost" data-act="newExp">${ic('tag', 18)} Expense</button></div>` +
      srch('bills', 'Search bills') + seg('bills', [['pending', 'Voting'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']], SEG.bills) + `<div id="lst">${LISTS.bills()}</div>`
  }
  LISTS.bills = () => {
    const q = SR.bills.toLowerCase()
    let L = live(D.bills).map(b => ({ b, s: C.billStatus(D, b), T: C.calc(b, D) }))
    if (SEG.bills !== 'all') L = L.filter(x => x.s.status === SEG.bills)
    if (q) L = L.filter(x => (billTitle(x.b) + ' ' + (x.b.notes || '')).toLowerCase().includes(q))
    L.sort((a, b) => a.b.date < b.b.date ? 1 : a.b.date > b.b.date ? -1 : (b.b.c || 0) - (a.b.c || 0))
    if (!L.length) return live(D.bills).length ? `<div class="empty">Nothing in ${SEG.bills === 'pending' ? 'voting' : SEG.bills}</div>` : empty('bills', 'No bills yet', 'Add purchase bills and expenses. Partners vote before they hit the books.', 'newBill', 'Add a bill')
    const dots = s => `<span class="dots">${live(D.partners).map(p => { const v = s.votes[p.id]; return `<i class="${v ? v.v : ''}"></i>` }).join('')}</span>`
    return `<div class="list">${L.map(({ b, s, T }) => row({ act: 'bill', id: b.id, title: esc(billTitle(b)), sub: `${b.kind === 'purchase' ? 'Purchase' : 'Expense'} \u00b7 ${C.dfmt(b.date, false)} ${s.n > 1 ? dots(s) : ''}${s.status === 'pending' && !myVote(b) ? ' <span class="chip pending">Your vote</span>' : ''}`, right: M(T.total), rsub: chip(s.status) })).join('')}</div>`
  }

  VIEWS.stock = () => {
    const st = C.stockMap(D), L = live(D.items); let val = 0, lowN = 0
    for (const i of L) { val += st[i.id].value; if (num(i.low) > 0 && st[i.id].qty <= num(i.low)) lowN++ }
    return head('Stock', `${L.length} item${L.length === 1 ? '' : 's'}`) +
      `<div class="strip"><div><span>Stock value</span><b class="num">${short(val)}</b></div><div><span>Running low</span><b class="num ${lowN ? 'neg' : ''}">${lowN}</b></div></div>` +
      `<div class="btns tight"><button class="btn ghost" data-act="newItem">${ic('plus', 18)} New item</button><button class="btn ghost" data-act="newBill">${ic('in', 18)} Stock in</button></div>` +
      srch('stock', 'Search items or SKU') + seg('stock', [['all', 'All'], ['low', 'Low'], ['out', 'Out of stock']], SEG.stock) + `<div id="lst">${LISTS.stock()}</div>`
  }
  LISTS.stock = () => {
    const st = C.stockMap(D), q = SR.stock.toLowerCase()
    let L = live(D.items)
    if (SEG.stock === 'low') L = L.filter(i => num(i.low) > 0 && st[i.id].qty <= num(i.low))
    if (SEG.stock === 'out') L = L.filter(i => st[i.id].qty <= 0)
    if (q) L = L.filter(i => (i.name + ' ' + (i.sku || '')).toLowerCase().includes(q))
    L.sort((a, b) => a.name.localeCompare(b.name))
    if (!L.length) return live(D.items).length ? `<div class="empty">No items match</div>` : empty('stock', 'No items yet', 'Add products to track quantity, cost and value.', 'newItem', 'Add item')
    return `<div class="list">${L.map(i => { const s = st[i.id], low = num(i.low) > 0 && s.qty <= num(i.low); return row({ act: 'item', id: i.id, title: esc(i.name), sub: `${i.sku ? esc(i.sku) + ' \u00b7 ' : ''}${M(num(i.price))}/${esc(i.unit || 'pc')}`, right: `<span class="${low || s.qty <= 0 ? 'neg' : ''}">${s.qty} ${esc(i.unit || '')}</span>`, rsub: short(s.value) }) }).join('')}</div>`
  }

  VIEWS.ledgers = () => head('Ledgers', 'Every rupee, accounted') + seg('ledgers', [['parties', 'Parties'], ['books', 'Cash & bank'], ['expenses', 'Expenses'], ['partners', 'Partners']], SEG.ledgers) + `<div id="lst">${LISTS.ledgers()}</div>`
  LISTS.ledgers = () => {
    const s = SEG.ledgers
    if (s === 'books') {
      const c = C.book(D, 'cash'), b = C.book(D, 'bank')
      return `<div class="kpis"><div class="card kpi" data-act="book" data-id="cash"><span>${ic('wallet', 16)} Cash book</span><b class="num">${M0(c.closing)}</b><em>${c.rows.length} entries</em></div><div class="card kpi" data-act="book" data-id="bank"><span>${ic('bank', 16)} Bank & UPI</span><b class="num">${M0(b.closing)}</b><em>${b.rows.length} entries</em></div></div>
        <div class="gh">Latest movements</div><div class="list">${[...c.rows.map(r => Object.assign({ w: 'Cash' }, r)), ...b.rows.map(r => Object.assign({ w: 'Bank' }, r))].sort((x, y) => x.date < y.date ? 1 : x.date > y.date ? -1 : y.c - x.c).slice(0, 12).map(r => row({ title: esc(r.text), sub: `${r.w} \u00b7 ${C.dfmt(r.date, false)}`, right: `<span class="${r.inn ? 'pos' : 'neg'}">${r.inn ? '+' : '\u2212'}${M(r.inn || r.out)}</span>` })).join('') || '<div class="empty">No cash or bank entries yet</div>'}</div>
        <button class="btn ghost" data-act="capIn">${ic('wallet', 18)} Add capital or drawings</button>`
    }
    if (s === 'expenses') {
      const [f, t] = range('fy'), S = C.summary(D, f, t), mx = (S.cats[0] || [0, 1])[1] || 1
      const L = live(D.bills).filter(b => b.kind === 'expense' && C.approved(D, b)).sort((a, b) => a.date < b.date ? 1 : -1)
      return `<section class="card"><div class="ch"><b>This FY by category</b><span class="num">${short(S.expenses)}</span></div>${S.cats.length ? S.cats.map(([k, v]) => `<div class="hrow"><span class="ell">${esc(k)}</span><div class="hb"><i style="width:${v / mx * 100}%"></i></div><b class="num">${short(v)}</b></div>`).join('') : '<div class="s">No approved expenses this year</div>'}</section>
        <div class="gh">Expense ledger</div><div class="list">${L.map(b => row({ act: 'bill', id: b.id, title: esc(b.category || 'Expense'), sub: `${C.dfmt(b.date)}${b.partyId ? ' \u00b7 ' + esc(pname(b.partyId)) : ''} \u00b7 ${C.MODES[b.paid] || ''}`, right: M(C.calc(b, D).total) })).join('') || '<div class="empty">No approved expenses yet</div>'}</div>
        <button class="btn ghost" data-act="newExp">${ic('plus', 18)} Add expense</button>`
    }
    if (s === 'partners') {
      const P = C.partnerStats(D)
      return `<div class="list">${P.map(x => row({ act: 'partnerL', id: x.p.id, icon: `<span class="av sm2">${esc(initials(x.p.name))}</span>`, title: esc(x.p.name) + (x.p.id === ME ? ' <span class="chip">You</span>' : ''), sub: `${x.share}% share \u00b7 profit this FY ${short(x.profit)}`, right: M0(x.capital), rsub: 'capital' })).join('')}</div>
        <p class="note">Profit share is this financial year's profit split by share %. Capital is money put in minus drawings.</p>
        <button class="btn ghost" data-act="capIn">${ic('wallet', 18)} Add capital or drawings</button>`
    }
    const B = C.balances(D), q = SR.parties.toLowerCase()
    let L = live(D.parties)
    if (SEG.ptype !== 'all') L = L.filter(p => p.type === SEG.ptype || p.type === 'both')
    if (q) L = L.filter(p => (p.name + ' ' + (p.phone || '')).toLowerCase().includes(q))
    L.sort((a, b) => Math.abs(B.by[b.id] || 0) - Math.abs(B.by[a.id] || 0) || a.name.localeCompare(b.name))
    return `<div class="strip"><div><span>To receive</span><b class="num pos">${short(B.recv)}</b></div><div><span>To pay</span><b class="num neg">${short(B.pay)}</b></div></div>` +
      srch('parties', 'Search customers & suppliers') + `<div class="chips">${[['all', 'All'], ['customer', 'Customers'], ['supplier', 'Suppliers']].map(([v, l]) => `<button class="${SEG.ptype === v ? 'on' : ''}" data-act="seg" data-k="ptype" data-v="${v}">${l}</button>`).join('')}<button data-act="newParty">${ic('plus', 15)} Add</button></div>` +
      (L.length ? `<div class="list">${L.map(p => { const b = B.by[p.id] || 0; return row({ act: 'party', id: p.id, icon: `<span class="av sm2 lt">${esc(initials(p.name))}</span>`, title: esc(p.name), sub: esc([p.type === 'both' ? 'Customer & supplier' : p.type === 'supplier' ? 'Supplier' : 'Customer', p.phone].filter(Boolean).join(' \u00b7 ')), right: `<span class="${b > 0 ? 'pos' : b < 0 ? 'neg' : 'mute'}">${M0(Math.abs(b))}</span>`, rsub: b > 0 ? 'to receive' : b < 0 ? 'to pay' : 'settled' }) }).join('')}</div>` : empty('users', 'No parties yet', 'Add customers and suppliers to see their ledgers.', 'newParty', 'Add party'))
  }

  /* ---------- onboarding & identity ---------- */
  const setupDone = () => D.biz && D.biz.name && live(D.partners).length
  function onboard() {
    return `<div class="onb"><div class="logo">BOOKS.</div><h1>Set up your books</h1><p class="s">Takes 20 seconds. You can change everything later.</p>
      <label class="f">Business name<input id="ob-name" placeholder="e.g. Royal Nuts & Spices"></label>
      <label class="f">Your name<input id="ob-me" placeholder="e.g. Jinay"></label>
      <div class="g2"><label class="f">Phone<input id="ob-ph" inputmode="tel" placeholder="Optional"></label><label class="f">State<input id="ob-st" placeholder="Tamil Nadu"></label></div>
      <label class="tg"><span><b>GST registered</b><em>Adds GST to invoices and bills</em></span><input type="checkbox" id="ob-gst" checked><i></i></label>
      <button class="btn acc" data-act="onboard">Start</button>
      <p class="note">${INFO.shared ? 'Using the shared BOOKS folder. If your partner already set up the books, close and reopen \u2014 their data will load.' : 'Data is saved in ' + esc(INFO.where || 'your BOOKS folder') + '.'}</p></div>`
  }
  function whoami() {
    return `<div class="onb"><div class="logo">BOOKS.</div><h1>Who's using this iPhone?</h1><p class="s">Your votes and entries are recorded under your name.</p>
      <div class="list">${live(D.partners).map(p => row({ act: 'iam', id: p.id, icon: `<span class="av sm2">${esc(initials(p.name))}</span>`, title: esc(p.name), sub: (p.role === 'owner' ? 'Owner' : 'Partner') + ' \u00b7 ' + num(p.share) + '% share' + (p.pin ? ' \u00b7 PIN' : '') })).join('')}</div>
      <p class="note">Not listed? Ask the owner to add you under Partners.</p></div>`
  }

  /* ---------- render ---------- */
  function render() {
    if (!D) return
    const v = $('#view')
    const gate = !setupDone() ? onboard() : !partner(ME) ? whoami() : null
    document.body.classList.toggle('gate', !!gate)
    if (gate) { if (!v.querySelector('.onb') || v.dataset.g !== (setupDone() ? 'w' : 'o')) { v.innerHTML = gate; v.dataset.g = setupDone() ? 'w' : 'o' } return }
    v.dataset.g = ''
    v.innerHTML = VIEWS[TAB]()
    TABS.forEach(([k]) => $('#t-' + k).classList.toggle('on', k === TAB))
    const n = pendingForMe().length; const bd = $('#t-bills .badge'); bd.textContent = n || ''; bd.style.display = n ? '' : 'none'
  }

  /* ================= SHEETS ================= */

  // ----- Invoice view -----
  function invoiceView(id) {
    const s = sheet({
      title: 'Invoice', right: 'Edit', onRight: () => { s.close(); invoiceForm(id) },
      render: x => {
        const inv = find('invoices', id); if (!inv) return null
        const st = C.invStatus(D, inv), T = st.T, p = T.party || {}
        const pays = live(D.payments).filter(x => x.invId === id).sort((a, b) => a.date < b.date ? -1 : 1)
        x.title(inv.no)
        return `<div class="card center"><div>${chip(st.status)}</div><div class="big num">${M(T.total)}</div><div class="s">${esc(p.name || '\u2014')} \u00b7 ${C.dfmt(inv.date)}${inv.due ? ' \u00b7 due ' + C.dfmt(inv.due) : ''}</div>${st.due && st.paid ? `<div class="s2">Paid ${M(st.paid)} \u00b7 <b class="neg">Due ${M(st.due)}</b></div>` : st.due ? `<div class="s2"><b class="neg">Due ${M(st.due)}</b></div>` : ''}</div>
        <div class="btns"><button class="btn acc" data-act="pdf">${ic('share', 18)} Share PDF</button>${st.due ? `<button class="btn ghost" data-act="pay">${ic('in', 18)} Receive</button>` : `<button class="btn ghost" data-act="wa">${ic('msg', 18)} Send note</button>`}</div>
        <div class="gh">Items</div><div class="list">${T.lines.map(l => row({ title: esc(l.name), sub: `${num(l.qty)} ${esc(l.unit || '')} \u00d7 ${M(num(l.rate))}${taxOn() && num(l.gst) ? ' \u00b7 GST ' + num(l.gst) + '%' : ''}`, right: M(l.amt) })).join('')}</div>
        <div class="card tot">${kv('Subtotal', M(T.sub))}${T.disc ? kv('Discount', '\u2212' + M(T.disc)) : ''}${T.tax ? (T.inter ? kv('IGST', M(T.igst)) : kv('CGST', M(T.cgst)) + kv('SGST', M(T.sgst))) : ''}${T.roundOff ? kv('Round off', M(T.roundOff)) : ''}${kv('Total', M(T.total), 'big2')}</div>
        ${pays.length ? `<div class="gh">Payments</div><div class="list">${pays.map(x => row({ act: 'delPay', id: x.id, title: M(num(x.amount)), sub: `${C.dfmt(x.date)} \u00b7 ${C.MODES[x.mode]}${x.note ? ' \u00b7 ' + esc(x.note) : ''}`, right: `<span class="mute">${ic('trash', 16)}</span>` })).join('')}</div>` : ''}
        ${inv.notes ? `<div class="gh">Notes</div><div class="card s">${esc(inv.notes)}</div>` : ''}
        <div class="btns"><button class="btn ghost" data-act="dup">${ic('copy', 18)} Duplicate</button><button class="btn ghost red" data-act="del">${ic('trash', 18)} Delete</button></div>
        <p class="note">Created by ${esc((partner(inv.by) || {}).name || '\u2014')}</p>`
      }
    })
    s.acts.pdf = async () => { toast('Preparing PDF\u2026'); const r = await native('invoicePdf', { id }); if (r && r.error) toast(r.error) }
    s.acts.pay = () => { const inv = find('invoices', id); payForm({ type: 'in', partyId: inv.partyId, invId: id }) }
    s.acts.wa = () => { const inv = find('invoices', id), st = C.invStatus(D, inv); native('shareText', { text: `Hi ${first(pname(inv.partyId))}, thank you for your payment of ${M(st.total)} against invoice ${inv.no}. \u2014 ${D.biz.name}` }) }
    s.acts.dup = () => { const inv = find('invoices', id); s.close(); invoiceForm(null, { copy: inv }) }
    s.acts.del = async () => {
      const inv = find('invoices', id)
      if (!(await ask({ title: 'Delete ' + inv.no + '?', text: 'Its payments will be deleted too. Stock is returned.', ok: 'Delete', danger: true }))) return
      drop('invoices', id); live(D.payments).filter(p => p.invId === id).forEach(p => drop('payments', p.id)); s.close(); commit('Invoice deleted')
    }
    s.acts.delPay = async d => { if (await ask({ title: 'Remove this payment?', ok: 'Remove', danger: true })) { drop('payments', d.id); commit('Payment removed') } }
  }

  // ----- Invoice form -----
  function lineRows(F, cost) {
    const st = C.stockMap(D)
    return F.lines.map((l, i) => {
      const it = l.itemId && item(l.itemId), left = it ? st[it.id].qty : null
      return `<div class="line"><div class="lt"><b>${esc(l.name || 'Item')}</b><button class="ib" data-act="dl" data-i="${i}" aria-label="Remove">${ic('x', 16)}</button></div>
      <div class="lg ${taxOn() ? 'g3' : 'g2'}"><label class="f">Qty${l.unit ? ' (' + esc(l.unit) + ')' : ''}<input data-k="lines.${i}.qty" inputmode="decimal" value="${esc(l.qty)}"></label><label class="f">${cost ? 'Cost' : 'Rate'} \u20b9<input data-k="lines.${i}.rate" inputmode="decimal" value="${esc(l.rate)}"></label>${taxOn() ? `<label class="f">GST %<select data-k="lines.${i}.gst">${[0, 5, 12, 18, 28].map(g => `<option ${num(l.gst) === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label>` : ''}</div>
      <div class="ls" data-calc="l${i}">${lineSum(l, left, cost)}</div></div>`
    }).join('')
  }
  const lineSum = (l, left, cost) => { const a = num(l.qty) * num(l.rate); return `<span>${left != null ? (cost ? `In stock ${left}` : (num(l.qty) > left ? `<b class="neg">Only ${left} in stock</b>` : `${left} in stock`)) : 'Custom line'}</span><b class="num">${M(a)}</b>` }
  async function addLine(F, cost) {
    const st = C.stockMap(D)
    const id = await pick({
      title: 'Add item', newLabel: 'New item', onNew: () => itemForm(null),
      items: [{ id: '__custom', label: 'Custom line', sub: 'Service or one-off item' }].concat(live(D.items).sort((a, b) => a.name.localeCompare(b.name)).map(i => ({ id: i.id, label: i.name, sub: (i.sku ? i.sku + ' \u00b7 ' : '') + M(num(cost ? i.cost : i.price)) + '/' + (i.unit || 'pc'), right: st[i.id].qty + ' ' + (i.unit || ''), rsub: 'in stock' })))
    })
    if (!id) return false
    if (id === '__custom') { const name = await ask({ title: 'Line description', input: { ph: 'e.g. Delivery charges' }, ok: 'Add' }); if (!name) return false; F.lines.push({ name, qty: '1', rate: '', gst: D.biz.defGst || 0, unit: '' }); return true }
    const it = item(id); F.lines.push({ itemId: id, name: it.name, unit: it.unit || '', hsn: it.hsn || '', qty: '1', rate: String(num(cost ? it.cost : it.price) || ''), gst: num(it.gst) }); return true
  }
  function totalsHTML(T, extra) { return `${kv('Subtotal', M(T.sub))}${T.disc ? kv('Discount', '\u2212' + M(T.disc)) : ''}${T.tax ? kv(T.inter ? 'IGST' : 'GST (CGST+SGST)', M(T.tax)) : ''}${T.roundOff ? kv('Round off', M(T.roundOff)) : ''}${kv('Total', M(T.total), 'big2')}${extra || ''}` }

  function partyItems(type) {
    const B = C.balances(D)
    return live(D.parties).filter(p => !type || p.type === type || p.type === 'both').sort((a, b) => a.name.localeCompare(b.name)).map(p => { const b = B.by[p.id] || 0; return { id: p.id, label: p.name, sub: p.phone || '', right: b ? M0(Math.abs(b)) : '', rsub: b > 0 ? 'to receive' : b < 0 ? 'to pay' : '' } })
  }
  const pickParty = (type, title) => pick({ title, items: partyItems(type), newLabel: 'New ' + (type || 'party'), onNew: () => partyForm(null, { type: type || 'customer' }), emptyText: 'No ' + (type ? type + 's' : 'parties') + ' yet \u2014 add one above' })

  function invoiceForm(id, preset) {
    preset = preset || {}
    return new Promise(res => {
      const ex = id && find('invoices', id)
      const t0 = today(), terms = num(D.biz.dueDays)
      const F = ex ? clone(ex) : preset.copy ? Object.assign(clone(preset.copy), { id: uid(), no: nextInvNo(t0), date: t0, due: terms ? C.addDays(t0, terms) : '', c: 0, u: 0, by: '' })
        : { id: uid(), no: nextInvNo(t0), date: t0, due: terms ? C.addDays(t0, terms) : '', partyId: preset.partyId || '', lines: [], discount: '', notes: '' }
      F.recv = ''; F.recvMode = 'cash'
      if (preset.itemId) { const it = item(preset.itemId); if (it) F.lines.push({ itemId: it.id, name: it.name, unit: it.unit || '', hsn: it.hsn || '', qty: '1', rate: String(num(it.price) || ''), gst: num(it.gst) }) }
      const s = sheet({ title: ex ? 'Edit invoice' : 'New invoice', right: 'Save', state: F, onRight: () => save() })
      const draw = () => s.set(`
        <div class="lbl">Customer</div><div class="pick" data-act="pp">${F.partyId ? `<b>${esc(pname(F.partyId))}</b>` : '<span class="mute">Choose customer</span>'}${ic('chev', 18)}</div>
