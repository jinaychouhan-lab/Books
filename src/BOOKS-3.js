        <div class="g2"><label class="f">Date<input type="date" data-k="date" value="${F.date}"></label><label class="f">Due date<input type="date" data-k="due" value="${F.due || ''}"></label></div>
        <label class="f">Invoice number<input data-k="no" value="${esc(F.no)}"></label>
        <div class="lbl">Items</div>${lineRows(F)}<button class="add" data-act="al">${ic('plus', 18)} Add item</button>
        <label class="f">Discount \u20b9<input data-k="discount" inputmode="decimal" value="${esc(F.discount)}" placeholder="0"></label>
        ${!ex ? `<div class="lbl">Payment received now</div><div class="g2"><label class="f">Amount \u20b9<input data-k="recv" inputmode="decimal" placeholder="0" value="${esc(F.recv)}"></label><div><div class="lbl s3">Mode</div>${chipsL('rm', [['cash', 'Cash'], ['bank', 'Bank'], ['upi', 'UPI']], F.recvMode)}</div></div><button class="lnk" data-act="full">Mark fully paid</button>` : ''}
        <label class="f">Notes<textarea data-k="notes" rows="2" placeholder="Optional">${esc(F.notes)}</textarea></label>
        <div class="card tot" data-calc="tot">${totalsHTML(C.calc(F, D))}</div>
        <button class="btn acc" data-act="save">Save invoice</button>`)
      const upd = k => {
        const m = /^lines\.(\d+)/.exec(k || '')
        if (m) { const l = F.lines[+m[1]], it = l.itemId && item(l.itemId); const el = $(`[data-calc="l${m[1]}"]`, s.el); if (el) el.innerHTML = lineSum(l, it ? C.stockMap(D)[it.id].qty : null) }
        $('[data-calc="tot"]', s.el).innerHTML = totalsHTML(C.calc(F, D))
      }
      s.onInput = upd
      s.acts.pp = async () => { const p = await pickParty('customer', 'Customer'); if (p) { F.partyId = p; draw() } }
      s.acts.al = async () => { if (await addLine(F)) draw() }
      s.acts.dl = d => { F.lines.splice(+d.i, 1); draw() }
      s.acts.rm = d => { F.recvMode = d.v; draw() }
      s.acts.full = () => { F.recv = String(C.calc(F, D).total); draw() }
      s.acts.save = () => save()
      function save() {
        if (!F.partyId) return toast('Choose a customer')
        if (!F.lines.length) return toast('Add at least one item')
        if (!F.no.trim()) return toast('Add an invoice number')
        if (live(D.invoices).some(i => i.no === F.no.trim() && i.id !== F.id)) return toast('Invoice number already used')
        const rec = { id: F.id, no: F.no.trim(), date: F.date || today(), due: F.due || '', partyId: F.partyId, discount: num(F.discount), notes: F.notes || '', lines: F.lines.map(l => ({ itemId: l.itemId || '', name: l.name, unit: l.unit || '', hsn: l.hsn || '', qty: num(l.qty), rate: num(l.rate), gst: num(l.gst) })), c: ex ? ex.c : 0, by: ex ? ex.by : ME }
        put('invoices', rec)
        if (!ex && num(F.recv) > 0) put('payments', { id: uid(), type: 'in', date: rec.date, partyId: rec.partyId, invId: rec.id, amount: num(F.recv), mode: F.recvMode, note: '' })
        s.close(rec.id); commit(ex ? 'Invoice updated' : 'Invoice ' + rec.no + ' created'); if (!ex) invoiceView(rec.id)
      }
      s.onClose = v => res(v || null)
      draw()
      if (!F.partyId && !ex && !preset.copy) setTimeout(() => s.acts.pp(), 350)
    })
  }

  // ----- Payment form -----
  function payForm(preset) {
    return new Promise(res => {
      const F = { id: uid(), type: preset.type || 'in', date: today(), partyId: preset.partyId || '', invId: preset.invId || '', amount: '', mode: 'cash', note: '' }
      const prefill = () => { if (F.invId) { F.amount = String(C.invStatus(D, find('invoices', F.invId)).due); return } const b = F.partyId ? (C.balances(D).by[F.partyId] || 0) : 0; F.amount = F.type === 'in' && b > 0 ? String(b) : F.type === 'out' && b < 0 ? String(-b) : '' }
      prefill()
      const s = sheet({ title: F.type === 'in' ? 'Receive payment' : 'Make payment', right: 'Save', state: F, onRight: () => save() })
      const draw = () => {
        const open = F.type === 'in' && F.partyId ? live(D.invoices).filter(i => i.partyId === F.partyId).map(i => ({ i, s: C.invStatus(D, i) })).filter(x => x.s.due > 0) : []
        const bal = F.partyId ? (C.balances(D).by[F.partyId] || 0) : 0
        s.set(`${segL('ty', [['in', 'Money in'], ['out', 'Money out']], F.type)}
        <div class="lbl">${F.type === 'in' ? 'From' : 'To'}</div><div class="pick" data-act="pp">${F.partyId ? `<b>${esc(pname(F.partyId))}</b>` : `<span class="mute">Choose ${F.type === 'in' ? 'customer' : 'supplier'}</span>`}${ic('chev', 18)}</div>
        ${F.partyId ? `<p class="note">${bal > 0 ? 'They owe you ' + M(bal) : bal < 0 ? 'You owe them ' + M(-bal) : 'Account is settled'}</p>` : ''}
        ${open.length ? `<div class="lbl">Against invoice</div><div class="chips wrap">${open.map(x => `<button class="${F.invId === x.i.id ? 'on' : ''}" data-act="iv" data-v="${x.i.id}">${esc(x.i.no.split('/').pop())} \u00b7 ${M0(x.s.due)}</button>`).join('')}<button class="${!F.invId ? 'on' : ''}" data-act="iv" data-v="">On account</button></div>` : ''}
        <label class="f">Amount \u20b9<input data-k="amount" inputmode="decimal" value="${esc(F.amount)}" placeholder="0" class="bigin"></label>
        <div class="lbl">Mode</div>${chipsL('md', [['cash', 'Cash'], ['bank', 'Bank'], ['upi', 'UPI']], F.mode)}
        <div class="g2"><label class="f">Date<input type="date" data-k="date" value="${F.date}"></label><label class="f">Note<input data-k="note" value="${esc(F.note)}" placeholder="Optional"></label></div>
        <button class="btn acc" data-act="save">Save payment</button>`)
      }
      s.acts.ty = d => { F.type = d.v; F.invId = ''; prefill(); s.title(F.type === 'in' ? 'Receive payment' : 'Make payment'); draw() }
      s.acts.pp = async () => { const p = await pickParty(F.type === 'in' ? 'customer' : 'supplier', F.type === 'in' ? 'Received from' : 'Paid to'); if (p) { F.partyId = p; F.invId = ''; prefill(); draw() } }
      s.acts.iv = d => { F.invId = d.v; prefill(); draw() }
      s.acts.md = d => { F.mode = d.v; draw() }
      s.acts.save = () => save()
      function save() {
        if (!F.partyId) return toast('Choose a party')
        if (num(F.amount) <= 0) return toast('Enter an amount')
        put('payments', { id: F.id, type: F.type, date: F.date || today(), partyId: F.partyId, invId: F.invId || '', amount: num(F.amount), mode: F.mode, note: F.note || '' })
        s.close(F.id); commit((F.type === 'in' ? 'Received ' : 'Paid ') + M(num(F.amount)))
      }
      s.onClose = v => res(v || null)
      draw()
      if (!F.partyId) setTimeout(() => s.acts.pp(), 350)
    })
  }

  // ----- Bill view (with voting) -----
  function billView(id) {
    let thumb = null, loading = false
    const s = sheet({
      title: 'Bill', right: 'Edit', onRight: () => { const b = find('bills', id); if (C.billStatus(D, b).status === 'approved' && !isOwner() && b.by !== ME) return toast('Only the owner or creator can edit an approved bill'); s.close(); billForm(id) },
      render: x => {
        const b = find('bills', id); if (!b) return null
        const T = C.calc(b, D), bs = C.billStatus(D, b), mine = myVote(b), ps = live(D.partners)
        if (b.photo && !thumb && !loading) { loading = true; native('getPhoto', { file: b.photo }).then(r => { if (r && r.thumb) { thumb = r.thumb; x.refresh() } }) }
        x.title(b.kind === 'purchase' ? 'Purchase bill' : 'Expense')
        return `<div class="card center"><div>${chip(bs.status)}</div><div class="big num">${M(T.total)}</div><div class="s">${esc(billTitle(b))} \u00b7 ${C.dfmt(b.date)}</div><div class="s2">${C.MODES[b.paid] || 'On credit'} \u00b7 added by ${esc((partner(b.by) || {}).name || '\u2014')}</div></div>
        ${ps.length > 1 ? `<div class="gh">Votes \u00b7 ${esc(RULES[(D.rules || {}).mode || 'majority'])}</div><div class="list">${ps.map(p => { const v = bs.votes[p.id]; return row({ icon: `<span class="av sm2 ${v ? (v.v === 'yes' ? 'ok' : 'bad') : 'lt'}">${v ? ic(v.v === 'yes' ? 'check' : 'x', 16) : esc(initials(p.name))}</span>`, title: esc(p.name) + (p.id === ME ? ' <span class="chip">You</span>' : ''), sub: v ? (v.v === 'yes' ? 'Approved' : 'Rejected') + (v.note ? ' \u00b7 \u201c' + esc(v.note) + '\u201d' : '') : 'Waiting', right: v ? `<span class="mute">${C.dfmt(C.ymd(new Date(v.at)), false)}</span>` : '' }) }).join('')}</div>
        ${bs.status === 'pending' ? `<div class="btns"><button class="btn ${mine === 'no' ? 'red-f' : 'ghost red'}" data-act="no">${ic('x', 18)} ${mine === 'no' ? 'Rejected' : 'Reject'}</button><button class="btn ${mine === 'yes' ? 'ok-f' : 'acc'}" data-act="yes">${ic('check', 18)} ${mine === 'yes' ? 'Approved' : 'Approve'}</button></div>` : ''}
        ${bs.status === 'pending' ? '<p class="note">Stock and ledgers update once the bill is approved.</p>' : ''}` : ''}
        ${b.photo ? `<div class="gh">Bill photo</div><div class="photo" data-act="ph">${thumb ? `<img src="${thumb}" alt="Bill photo">` : '<span class="s">Loading photo\u2026</span>'}</div>` : ''}
        <div class="gh">Details</div><div class="list">${T.lines.map(l => row({ title: esc(l.name), sub: b.kind === 'purchase' ? `${num(l.qty)} ${esc(l.unit || '')} \u00d7 ${M(num(l.rate))}${num(l.gst) ? ' \u00b7 GST ' + num(l.gst) + '%' : ''}` : (num(l.gst) ? 'GST ' + num(l.gst) + '%' : ''), right: M(l.amt) })).join('')}</div>
        <div class="card tot">${kv('Taxable', M(T.taxable))}${T.tax ? kv('GST', M(T.tax)) : ''}${kv('Total', M(T.total), 'big2')}</div>
        ${b.notes ? `<div class="gh">Notes</div><div class="card s">${esc(b.notes)}</div>` : ''}
        ${b.by === ME || isOwner() ? `<button class="btn ghost red" data-act="del">${ic('trash', 18)} Delete bill</button>` : ''}`
      }
    })
    s.acts.yes = () => { const b = find('bills', id); castVote(b, 'yes'); commit('Approved') }
    s.acts.no = async () => { const b = find('bills', id); const note = await ask({ title: 'Reject this bill?', text: 'Add a reason for your partners (optional).', input: { ph: 'Reason' }, ok: 'Reject', danger: true }); if (note === false) return; castVote(b, 'no', note); commit('Rejected') }
    s.acts.ph = () => { const b = find('bills', id); native('viewPhoto', { file: b.photo }) }
    s.acts.del = async () => { if (!(await ask({ title: 'Delete this bill?', text: 'Its votes and ledger entries will be removed.', ok: 'Delete', danger: true }))) return; drop('bills', id); s.close(); commit('Bill deleted') }
  }
  function castVote(b, v, note) { put('votes', { id: b.id + '_' + ME, billId: b.id, partnerId: ME, v, note: note || '', rev: b.rev || 1, at: Date.now(), by: ME, c: 0 }) }

  // ----- Bill form -----
  function billForm(id, preset) {
    preset = preset || {}
    return new Promise(res => {
      const ex = id && find('bills', id)
      const F = ex ? clone(ex) : { id: uid(), kind: preset.kind || 'purchase', date: today(), no: '', partyId: '', category: '', lines: [], paid: preset.kind === 'expense' ? 'cash' : 'credit', notes: '', photo: '' }
      F.amount = F.kind === 'expense' && F.lines[0] ? String(F.lines[0].rate) : ''; F.gst = F.kind === 'expense' && F.lines[0] ? num(F.lines[0].gst) : 0
      let thumb = null
      const n = live(D.partners).length
      const s = sheet({ title: ex ? 'Edit bill' : 'New bill', right: n > 1 && !ex ? 'Submit' : 'Save', state: F, onRight: () => save() })
      const calcF = () => C.calc(F.kind === 'expense' ? { partyId: F.partyId, lines: [{ name: F.category, qty: 1, rate: num(F.amount), gst: num(F.gst) }], noRound: true } : Object.assign({}, F, { noRound: true }), D)
      const draw = () => {
        const cats = (D.biz.cats || []).slice(); if (F.category && !cats.includes(F.category)) cats.push(F.category)
        s.set(`${segL('kd', [['purchase', 'Purchase (stock in)'], ['expense', 'Expense']], F.kind)}
        ${F.kind === 'purchase' ? `<div class="lbl">Supplier</div><div class="pick" data-act="pp">${F.partyId ? `<b>${esc(pname(F.partyId))}</b>` : '<span class="mute">Choose supplier</span>'}${ic('chev', 18)}</div>
          <div class="g2"><label class="f">Bill no.<input data-k="no" value="${esc(F.no)}" placeholder="Supplier's bill no."></label><label class="f">Date<input type="date" data-k="date" value="${F.date}"></label></div>
          <div class="lbl">Items received</div>${lineRows(F, true)}<button class="add" data-act="al">${ic('plus', 18)} Add item</button>`
          : `<div class="lbl">Category</div><div class="chips wrap">${cats.map(c => `<button class="${F.category === c ? 'on' : ''}" data-act="ct" data-v="${esc(c)}">${esc(c)}</button>`).join('')}<button data-act="nc">${ic('plus', 15)} New</button></div>
          <div class="g2"><label class="f">Amount \u20b9<input data-k="amount" inputmode="decimal" value="${esc(F.amount)}" placeholder="0" class="bigin"></label>${taxOn() ? `<label class="f">GST %<select data-k="gst">${[0, 5, 12, 18, 28].map(g => `<option ${num(F.gst) === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label>` : `<label class="f">Date<input type="date" data-k="date" value="${F.date}"></label>`}</div>
          ${taxOn() ? `<label class="f">Date<input type="date" data-k="date" value="${F.date}"></label>` : ''}
          <div class="lbl">Paid to (optional)</div><div class="pick" data-act="pp">${F.partyId ? `<b>${esc(pname(F.partyId))}</b>` : '<span class="mute">Choose party</span>'}${ic('chev', 18)}</div>`}
        <div class="lbl">Paid via</div>${chipsL('pd', (F.partyId ? [['credit', 'On credit']] : []).concat([['cash', 'Cash'], ['bank', 'Bank'], ['upi', 'UPI']]), F.paid)}
        <div class="lbl">Bill photo</div>${F.photo ? `<div class="photo">${thumb ? `<img src="${thumb}">` : '<span class="s">Photo attached</span>'}<button class="ib x2" data-act="rp">${ic('x', 16)}</button></div>` : `<div class="g2"><button class="btn ghost" data-act="cam">${ic('camera', 18)} Camera</button><button class="btn ghost" data-act="lib">${ic('folder', 18)} Photos</button></div>`}
        <label class="f">Notes<textarea data-k="notes" rows="2" placeholder="Optional">${esc(F.notes)}</textarea></label>
        <div class="card tot" data-calc="tot">${totalsHTML(calcF())}</div>
        ${n > 1 ? `<p class="note">${ic('users', 14)} ${ex ? 'Editing restarts voting. ' : ''}${n} partners \u00b7 ${esc(RULES[(D.rules || {}).mode || 'majority'])}. ${D.rules.autoYes !== false ? 'Your approval is added automatically.' : ''}</p>` : ''}
        <button class="btn acc" data-act="save">${n > 1 && !ex ? 'Submit for approval' : 'Save bill'}</button>`)
      }
      const upd = k => {
        const m = /^lines\.(\d+)/.exec(k || '')
        if (m) { const l = F.lines[+m[1]], it = l.itemId && item(l.itemId); const el = $(`[data-calc="l${m[1]}"]`, s.el); if (el) el.innerHTML = lineSum(l, it ? C.stockMap(D)[it.id].qty : null, true) }
        $('[data-calc="tot"]', s.el).innerHTML = totalsHTML(calcF())
      }
      s.onInput = upd
      s.acts.kd = d => { F.kind = d.v; if (F.kind === 'expense' && F.paid === 'credit' && !F.partyId) F.paid = 'cash'; draw() }
      s.acts.pp = async () => { const p = await pickParty(F.kind === 'purchase' ? 'supplier' : '', F.kind === 'purchase' ? 'Supplier' : 'Paid to'); if (p) { F.partyId = p; draw() } }
      s.acts.al = async () => { if (await addLine(F, true)) draw() }
      s.acts.dl = d => { F.lines.splice(+d.i, 1); draw() }
      s.acts.ct = d => { F.category = d.v; draw() }
      s.acts.nc = async () => { const c = await ask({ title: 'New category', input: { ph: 'e.g. Fuel' }, ok: 'Add' }); if (c && c.trim()) { setBiz({ cats: (D.biz.cats || []).concat(c.trim()) }); persist(); F.category = c.trim(); draw() } }
      s.acts.pd = d => { F.paid = d.v; draw() }
      const photo = async src => { const r = await native('photo', { billId: F.id, src }); if (r && r.file) { F.photo = r.file; thumb = r.thumb; draw() } }
      s.acts.cam = () => photo('camera'); s.acts.lib = () => photo('library')
      s.acts.rp = () => { F.photo = ''; thumb = null; draw() }
      s.acts.save = () => save()
      function save() {
        if (F.kind === 'purchase') { if (!F.partyId) return toast('Choose a supplier'); if (!F.lines.length) return toast('Add the items you received') }
        else { if (!F.category) return toast('Pick a category'); if (num(F.amount) <= 0) return toast('Enter the amount') }
        if (F.paid === 'credit' && !F.partyId) F.paid = 'cash'
        const lines = F.kind === 'expense' ? [{ name: F.category, qty: 1, rate: num(F.amount), gst: num(F.gst) }] : F.lines.map(l => ({ itemId: l.itemId || '', name: l.name, unit: l.unit || '', hsn: l.hsn || '', qty: num(l.qty), rate: num(l.rate), gst: num(l.gst) }))
        const rec = { id: F.id, kind: F.kind, date: F.date || today(), no: F.kind === 'purchase' ? (F.no || '') : '', partyId: F.partyId || '', category: F.kind === 'expense' ? F.category : '', lines, paid: F.paid, notes: F.notes || '', photo: F.photo || '', noRound: true, rev: ex ? (ex.rev || 1) + 1 : 1, c: ex ? ex.c : 0, by: ex ? ex.by : ME }
        put('bills', rec)
        if (D.rules.autoYes !== false || live(D.partners).length <= 1) castVote(rec, 'yes')
        s.close(rec.id)
        const st = C.billStatus(D, rec).status
        commit(st === 'approved' ? 'Bill saved' : 'Sent to partners for approval')
        if (!ex) billView(rec.id)
      }
      s.onClose = v => res(v || null)
      draw()
      if (F.photo) native('getPhoto', { file: F.photo }).then(r => { if (r && r.thumb) { thumb = r.thumb; draw() } })
    })
  }

  // ----- Items -----
  function itemView(id) {
    const s = sheet({
      title: 'Item', right: 'Edit', onRight: () => itemForm(id),
      render: x => {
        const it = find('items', id); if (!it) return null
        const st = C.stockMap(D)[id], L = C.stockLedger(D, id), mg = num(it.price) && st.avg ? (num(it.price) - st.avg) / num(it.price) * 100 : null
        x.title(it.name)
        return `<div class="card center"><div class="s">${esc(it.sku || 'No SKU')}${it.hsn ? ' \u00b7 HSN ' + esc(it.hsn) : ''}</div><div class="big num ${st.qty <= 0 || (num(it.low) && st.qty <= num(it.low)) ? 'neg' : ''}">${st.qty} <small>${esc(it.unit || 'pcs')}</small></div><div class="s">in stock \u00b7 worth ${M0(st.value)}</div></div>
        <div class="kpis"><div class="card kpi"><span>Sale price</span><b class="num">${M(num(it.price))}</b></div><div class="card kpi"><span>Avg cost</span><b class="num">${M(st.avg)}</b></div><div class="card kpi"><span>Margin</span><b class="num ${mg != null && mg < 0 ? 'neg' : ''}">${mg == null ? '\u2014' : mg.toFixed(1) + '%'}</b></div><div class="card kpi"><span>Sold</span><b class="num">${C.r2(st.out)} ${esc(it.unit || '')}</b></div></div>
        <div class="btns"><button class="btn ghost" data-act="adj">${ic('adjust', 18)} Adjust stock</button><button class="btn ghost" data-act="sell">${ic('sales', 18)} Sell</button></div>
        <div class="gh">Stock ledger</div><div class="list">${row({ title: 'Opening stock', right: L.opening + '' })}${L.rows.slice().reverse().map(r => row({ title: esc(r.text), sub: C.dfmt(r.date), right: `<span class="${r.inQ ? 'pos' : 'neg'}">${r.inQ ? '+' + r.inQ : '\u2212' + r.outQ}</span>`, rsub: 'bal ' + r.bal })).join('')}</div>
        <button class="btn ghost red" data-act="del">${ic('trash', 18)} Delete item</button>`
      }
    })
    s.acts.adj = () => adjustForm(id)
    s.acts.sell = () => { s.close(); invoiceForm(null, { itemId: id }) }
    s.acts.del = async () => { if (!(await ask({ title: 'Delete this item?', text: 'Past invoices keep their lines.', ok: 'Delete', danger: true }))) return; drop('items', id); s.close(); commit('Item deleted') }
  }
  function itemForm(id) {
    return new Promise(res => {
      const ex = id && find('items', id)
      const F = ex ? clone(ex) : { id: uid(), name: '', sku: '', unit: 'pcs', hsn: '', price: '', cost: '', gst: D.biz.defGst || 0, opening: '', low: '' }
      const s = sheet({ title: ex ? 'Edit item' : 'New item', right: 'Save', state: F, onRight: () => save() })
      const draw = () => s.set(`<label class="f">Item name<input data-k="name" value="${esc(F.name)}" placeholder="e.g. Almonds 1kg"></label>
        <div class="g2"><label class="f">SKU / code<input data-k="sku" value="${esc(F.sku)}" placeholder="Optional"></label><label class="f">HSN<input data-k="hsn" value="${esc(F.hsn)}" inputmode="numeric" placeholder="Optional"></label></div>
        <div class="lbl">Unit</div>${chipsW('un', ['pcs', 'kg', 'g', 'ltr', 'box', 'bag', 'pack', 'dozen'].map(u => [u, u]), F.unit)}
        <div class="g2"><label class="f">Sale price \u20b9<input data-k="price" inputmode="decimal" value="${esc(F.price)}"></label><label class="f">Purchase cost \u20b9<input data-k="cost" inputmode="decimal" value="${esc(F.cost)}"></label></div>
        ${taxOn() ? `<div class="lbl">GST rate</div>${chipsL('gs', [0, 5, 12, 18, 28].map(g => [g, g + '%']), num(F.gst))}` : ''}
        <div class="g2"><label class="f">${ex ? 'Opening stock' : 'Current stock'}<input data-k="opening" inputmode="decimal" value="${esc(F.opening)}" placeholder="0"></label><label class="f">Alert below<input data-k="low" inputmode="decimal" value="${esc(F.low)}" placeholder="e.g. 10"></label></div>
        <button class="btn acc" data-act="save">Save item</button>`)
      s.acts.un = d => { F.unit = d.v; draw() }
      s.acts.gs = d => { F.gst = num(d.v); draw() }
      s.acts.save = () => save()
      function save() {
        if (!F.name.trim()) return toast('Give the item a name')
        const rec = Object.assign({}, F, { name: F.name.trim(), price: num(F.price), cost: num(F.cost), gst: num(F.gst), opening: num(F.opening), low: num(F.low) })
        put('items', rec); s.close(rec.id); commit(ex ? 'Item updated' : 'Item added')
      }
      s.onClose = v => res(v || null)
      draw()
    })
  }
  function adjustForm(itemId) {
    const it = find('items', itemId), F = { dir: 'add', qty: '', note: '', date: today() }
    const s = sheet({ title: 'Adjust stock', right: 'Save', state: F, onRight: () => save(), small: true })
    const draw = () => s.set(`<p class="s">${esc(it.name)} \u00b7 now ${C.stockMap(D)[itemId].qty} ${esc(it.unit || '')}</p>${segL('dr', [['add', 'Add stock'], ['sub', 'Remove stock']], F.dir)}
      <div class="g2"><label class="f">Quantity<input data-k="qty" inputmode="decimal" value="${esc(F.qty)}" class="bigin"></label><label class="f">Date<input type="date" data-k="date" value="${F.date}"></label></div>
      <div class="chips wrap">${['Damaged', 'Expired', 'Sample', 'Stock count', 'Returned'].map(r => `<button class="${F.note === r ? 'on' : ''}" data-act="rs" data-v="${r}">${r}</button>`).join('')}</div>
      <label class="f">Reason<input data-k="note" value="${esc(F.note)}" placeholder="Optional"></label><button class="btn acc" data-act="save">Save</button>`)
    s.acts.dr = d => { F.dir = d.v; draw() }
    s.acts.rs = d => { F.note = d.v; draw() }
    s.acts.save = () => save()
    function save() { const q = num(F.qty); if (q <= 0) return toast('Enter a quantity'); put('adjustments', { id: uid(), itemId, qty: F.dir === 'add' ? q : -q, note: F.note, date: F.date || today() }); s.close(); commit('Stock adjusted') }
    draw()
  }

  // ----- Parties -----
  function partyView(id) {
    const s = sheet({
      title: 'Ledger', right: 'Edit', onRight: () => partyForm(id),
      render: x => {
        const p = find('parties', id); if (!p) return null
        const [f, t] = range(SEG.prange === 'all' ? 'all' : SEG.prange)
        const L = C.partyLedger(D, id, f, t), cl = C.partyLedger(D, id).closing
        x.title(p.name)
        return `<div class="card center"><div class="s">${esc([p.phone, p.gstin ? 'GSTIN ' + p.gstin : ''].filter(Boolean).join(' \u00b7 ') || (p.type === 'supplier' ? 'Supplier' : 'Customer'))}</div><div class="big num ${cl > 0 ? 'pos' : cl < 0 ? 'neg' : ''}">${M(Math.abs(cl))}</div><div class="s">${cl > 0 ? 'they owe you' : cl < 0 ? 'you owe them' : 'all settled'}</div></div>
        <div class="qa q3"><button data-act="pin"><span>${ic('in')}</span>Receive</button><button data-act="pout"><span>${ic('out')}</span>Pay</button><button data-act="ninv"><span>${ic('sales')}</span>Invoice</button><button data-act="pdf"><span>${ic('share')}</span>Statement</button></div>
        ${seg('prange', [['month', 'This month'], ['fy', 'This FY'], ['all', 'All']], SEG.prange)}
        <div class="list stmt"><div class="row hd"><div class="m">Particulars</div><div class="r">Debit \u00b7 Credit</div></div>
        ${row({ title: 'Opening balance', right: M(Math.abs(L.opening)), rsub: L.opening > 0 ? 'Dr' : L.opening < 0 ? 'Cr' : '' })}
        ${L.rows.map(r => row({ act: r.kind === 'inv' ? 'inv' : r.kind === 'bill' ? 'bill' : '', id: r.id, title: esc(r.text), sub: C.dfmt(r.date) + ' \u00b7 bal ' + M0(Math.abs(r.bal)) + (r.bal > 0 ? ' Dr' : r.bal < 0 ? ' Cr' : ''), right: r.dr ? `<span>${M(r.dr)}</span>` : `<span class="pos">${M(r.cr)}</span>`, rsub: r.dr ? 'Dr' : 'Cr' })).join('')}
        ${row({ title: '<b>Closing balance</b>', right: `<b>${M(Math.abs(L.closing))}</b>`, rsub: L.closing > 0 ? 'Dr \u00b7 receivable' : L.closing < 0 ? 'Cr \u00b7 payable' : '' })}</div>
        ${cl > 0 ? `<button class="btn ghost" data-act="rem">${ic('msg', 18)} Send payment reminder</button>` : ''}
        ${p.address ? `<p class="note">${esc(p.address)}</p>` : ''}`
      }
    })
    s.acts.pin = () => payForm({ type: 'in', partyId: id })
    s.acts.pout = () => payForm({ type: 'out', partyId: id })
    s.acts.ninv = () => invoiceForm(null, { partyId: id })
    s.acts.pdf = async () => { const [f, t] = range(SEG.prange === 'all' ? 'all' : SEG.prange); toast('Preparing statement\u2026'); const r = await native('statementPdf', { partyId: id, from: f, to: t }); if (r && r.error) toast(r.error) }
    s.acts.rem = () => {
      const p = find('parties', id), cl = C.partyLedger(D, id).closing
      const txt = `Hi ${first(p.name)}, a gentle reminder that ${M(cl)} is pending on your account with ${D.biz.name}.${D.biz.upi ? ' You can pay via UPI to ' + D.biz.upi + '.' : ''} Thank you!`
      if (p.phone) native('openUrl', { url: 'https://wa.me/' + (p.phone.replace(/\D/g, '').length === 10 ? '91' : '') + p.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(txt) })
      else native('shareText', { text: txt })
    }
  }
  function partyForm(id, preset) {
    preset = preset || {}
    return new Promise(res => {
      const ex = id && find('parties', id)
      const F = ex ? clone(ex) : { id: uid(), name: '', type: preset.type || 'customer', phone: '', email: '', gstin: '', state: '', address: '', opening: 0 }
      F.odir = num(F.opening) < 0 ? 'pay' : 'recv'; F.oamt = num(F.opening) ? String(Math.abs(num(F.opening))) : ''
      const s = sheet({ title: ex ? 'Edit party' : 'New party', right: 'Save', state: F, onRight: () => save() })
      const draw = () => s.set(`<label class="f">Name<input data-k="name" value="${esc(F.name)}" placeholder="Business or person"></label>
        ${segL('ty', [['customer', 'Customer'], ['supplier', 'Supplier'], ['both', 'Both']], F.type)}
        <div class="g2"><label class="f">Phone<input data-k="phone" inputmode="tel" value="${esc(F.phone)}"></label><label class="f">State<input data-k="state" value="${esc(F.state)}" placeholder="${esc(D.biz.state || 'State')}"></label></div>
        <label class="f">GSTIN<input data-k="gstin" value="${esc(F.gstin)}" placeholder="Optional" autocapitalize="characters"></label>
        <label class="f">Address<textarea data-k="address" rows="2">${esc(F.address)}</textarea></label>
        <div class="lbl">Opening balance</div>${segL('od', [['recv', 'They owe me'], ['pay', 'I owe them']], F.odir)}<label class="f"><input data-k="oamt" inputmode="decimal" value="${esc(F.oamt)}" placeholder="0"></label>
        <button class="btn acc" data-act="save">Save</button>${ex ? `<button class="btn ghost red" data-act="del">${ic('trash', 18)} Delete party</button>` : ''}`)
      s.acts.ty = d => { F.type = d.v; draw() }
      s.acts.od = d => { F.odir = d.v; draw() }
      s.acts.save = () => save()
      s.acts.del = async () => {
        if (live(D.invoices).some(i => i.partyId === id) || live(D.bills).some(b => b.partyId === id) || live(D.payments).some(p => p.partyId === id)) return toast('This party has entries. Delete those first.')
        if (await ask({ title: 'Delete ' + F.name + '?', ok: 'Delete', danger: true })) { drop('parties', id); s.close(); stack.slice().forEach(x => x.render && x.refresh()); commit('Deleted') }
      }
      function save() {
        if (!F.name.trim()) return toast('Enter a name')
        const rec = { id: F.id, name: F.name.trim(), type: F.type, phone: F.phone || '', email: F.email || '', gstin: (F.gstin || '').toUpperCase(), state: F.state || '', address: F.address || '', opening: (F.odir === 'pay' ? -1 : 1) * num(F.oamt), c: ex ? ex.c : 0, by: ex ? ex.by : ME }
        put('parties', rec); s.close(rec.id); commit(ex ? 'Saved' : rec.name + ' added')
      }
      s.onClose = v => res(v || null)
      draw()
    })
  }

  // ----- Cash / bank book -----
  function bookView(which) {
    sheet({
      title: which === 'cash' ? 'Cash book' : 'Bank & UPI book',
      render: () => {
        const B = C.book(D, which)
        return `<div class="card center"><div class="s">Balance</div><div class="big num ${B.closing < 0 ? 'neg' : ''}">${M(B.closing)}</div><div class="s">Opening ${M(B.opening)} \u00b7 ${B.rows.length} entries</div></div>
        <div class="list">${B.rows.slice().reverse().map(r => row({ title: esc(r.text), sub: C.dfmt(r.date) + ' \u00b7 bal ' + M0(r.bal), right: `<span class="${r.inn ? 'pos' : 'neg'}">${r.inn ? '+' : '\u2212'}${M(r.inn || r.out)}</span>` })).join('') || '<div class="empty">No entries yet</div>'}</div>
        <p class="note">Set opening balances in Business profile. UPI payments count towards Bank.</p>`
      }
    })
  }

  // ----- Partners -----
  function partnerView(pid) {
    sheet({
      title: 'Partner',
      render: () => {
        const x = C.partnerStats(D).find(x => x.p.id === pid); if (!x) return null
