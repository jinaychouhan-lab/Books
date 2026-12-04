        const caps = live(D.capital).filter(c => c.partnerId === pid).sort((a, b) => a.date < b.date ? 1 : -1)
        return `<div class="card center"><span class="av lg2">${esc(initials(x.p.name))}</span><div class="t2">${esc(x.p.name)}</div><div class="s">${x.p.role === 'owner' ? 'Owner' : 'Partner'} \u00b7 ${x.share}% share</div></div>
        <div class="kpis"><div class="card kpi"><span>Capital</span><b class="num">${M0(x.capital)}</b></div><div class="card kpi"><span>Profit share \u00b7 FY</span><b class="num ${x.profit < 0 ? 'neg' : 'pos'}">${M0(x.profit)}</b></div></div>
        <button class="btn ghost" data-act="capIn" data-id="${pid}">${ic('wallet', 18)} Add capital or drawings</button>
        <div class="gh">Capital account</div><div class="list">${caps.map(c => row({ title: c.type === 'in' ? 'Capital introduced' : 'Drawings', sub: C.dfmt(c.date) + ' \u00b7 ' + C.MODES[c.mode] + (c.note ? ' \u00b7 ' + esc(c.note) : ''), right: `<span class="${c.type === 'in' ? 'pos' : 'neg'}">${c.type === 'in' ? '+' : '\u2212'}${M(num(c.amount))}</span>` })).join('') || '<div class="empty">No capital entries</div>'}</div>`
      }
    })
  }
  function capitalForm(pid) {
    const F = { partnerId: pid || ME, type: 'in', amount: '', mode: 'bank', date: today(), note: '' }
    const s = sheet({ title: 'Capital', right: 'Save', state: F, onRight: () => save(), small: true })
    const draw = () => s.set(`${segL('ty', [['in', 'Add capital'], ['out', 'Drawings']], F.type)}
      <div class="lbl">Partner</div>${chipsL('pt', live(D.partners).map(p => [p.id, first(p.name)]), F.partnerId)}
      <label class="f">Amount \u20b9<input data-k="amount" inputmode="decimal" value="${esc(F.amount)}" class="bigin"></label>
      <div class="lbl">Mode</div>${chipsL('md', [['cash', 'Cash'], ['bank', 'Bank'], ['upi', 'UPI']], F.mode)}
      <div class="g2"><label class="f">Date<input type="date" data-k="date" value="${F.date}"></label><label class="f">Note<input data-k="note" value="${esc(F.note)}"></label></div><button class="btn acc" data-act="save">Save</button>`)
    s.acts.ty = d => { F.type = d.v; draw() }; s.acts.pt = d => { F.partnerId = d.v; draw() }; s.acts.md = d => { F.mode = d.v; draw() }; s.acts.save = () => save()
    function save() { if (num(F.amount) <= 0) return toast('Enter an amount'); put('capital', { id: uid(), partnerId: F.partnerId, type: F.type, amount: num(F.amount), mode: F.mode, date: F.date || today(), note: F.note }); s.close(); commit('Saved') }
    draw()
  }
  function partnersView() {
    const s = sheet({
      title: 'Partners & voting', right: isOwner() ? 'Add' : '', onRight: () => partnerForm(null),
      render: () => {
        const ps = live(D.partners), tot = ps.reduce((a, p) => a + num(p.share), 0), mode = D.rules.mode || 'majority'
        return `<div class="list">${ps.map(p => row({ act: 'pe', id: p.id, icon: `<span class="av sm2">${esc(initials(p.name))}</span>`, title: esc(p.name) + (p.id === ME ? ' <span class="chip">You</span>' : ''), sub: (p.role === 'owner' ? 'Owner' : 'Partner') + (p.phone ? ' \u00b7 ' + esc(p.phone) : '') + (p.pin ? ' \u00b7 PIN on' : ''), right: num(p.share) + '%' })).join('')}</div>
        ${Math.round(tot) !== 100 ? `<p class="note warn">${ic('alert', 14)} Shares add up to ${tot}%. Make them total 100%.</p>` : ''}
        <div class="gh">How bills get approved</div>
        <div class="list">${Object.keys(RULES).map(k => `<div class="row" data-act="rule" data-v="${k}"><div class="m"><div class="t">${{ majority: 'Majority', all: 'Everyone', share: 'By share %' }[k]}</div><div class="s">${RULES[k]}</div></div><span class="radio ${mode === k ? 'on' : ''}"></span></div>`).join('')}</div>
        <label class="tg card"><span><b>Count my own bills as approved</b><em>The person adding a bill votes yes automatically</em></span><input type="checkbox" data-act="ay" ${D.rules.autoYes !== false ? 'checked' : ''} ${isOwner() ? '' : 'disabled'}><i></i></label>
        <p class="note">Each partner opens BOOKS. on their own iPhone and picks their name. Share the BOOKS folder with them to sync \u2014 see \u201cSharing with partners\u201d in the menu.</p>`
      }
    })
    s.acts.pe = d => { if (!isOwner() && d.id !== ME) return toast('Only the owner can edit other partners'); partnerForm(d.id) }
    s.acts.rule = d => { if (!isOwner()) return toast('Only the owner can change voting rules'); setRules({ mode: d.v }); commit('Voting rule updated') }
    s.acts.ay = (d, el) => { if (!isOwner()) return; setRules({ autoYes: el.checked }); commit() }
  }
  function partnerForm(id) {
    const ex = id && find('partners', id)
    const F = ex ? clone(ex) : { id: uid(), name: '', phone: '', share: '', role: 'partner', pin: '' }
    F.newPin = ''
    const s = sheet({ title: ex ? 'Edit partner' : 'Add partner', right: 'Save', state: F, onRight: () => save() })
    const draw = () => s.set(`<label class="f">Name<input data-k="name" value="${esc(F.name)}"></label>
      <div class="g2"><label class="f">Phone<input data-k="phone" inputmode="tel" value="${esc(F.phone)}"></label><label class="f">Share %<input data-k="share" inputmode="decimal" value="${esc(F.share)}"></label></div>
      ${isOwner() ? `<div class="lbl">Role</div>${segL('rl', [['partner', 'Partner'], ['owner', 'Owner']], F.role)}<p class="note">Owners manage partners and voting rules. Everyone can add invoices, bills and vote.</p>` : ''}
      ${!ex || F.id === ME ? `<label class="f">${F.pin ? 'Change PIN' : 'Set a 4-digit PIN (optional)'}<input data-k="newPin" type="password" inputmode="numeric" maxlength="6" placeholder="\u2022\u2022\u2022\u2022"></label>` : ''}
      <button class="btn acc" data-act="save">Save</button>${ex && isOwner() && F.id !== ME ? `<button class="btn ghost red" data-act="del">${ic('trash', 18)} Remove partner</button>` : ''}`)
    s.acts.rl = d => { F.role = d.v; draw() }
    s.acts.save = () => save()
    s.acts.del = async () => { if (await ask({ title: 'Remove ' + F.name + '?', text: 'Their past votes stay in history.', ok: 'Remove', danger: true })) { drop('partners', id); s.close(); commit('Partner removed') } }
    function save() {
      if (!F.name.trim()) return toast('Enter a name')
      if (F.newPin && !/^\d{4,6}$/.test(F.newPin)) return toast('PIN must be 4\u20136 digits')
      const rec = { id: F.id, name: F.name.trim(), phone: F.phone || '', share: num(F.share), role: F.role, pin: F.newPin ? hash(F.newPin, F.id) : (F.pin || ''), c: ex ? ex.c : 0, by: ex ? ex.by : ME }
      put('partners', rec); s.close(); commit(ex ? 'Saved' : rec.name + ' added')
    }
    draw()
  }

  // ----- Business profile -----
  function bizForm() {
    const F = clone(D.biz); F.catsTxt = (F.cats || []).join(', '); F.tax = F.tax !== false
    const s = sheet({ title: 'Business profile', right: 'Save', state: F, onRight: () => save() })
    const draw = () => s.set(`<label class="f">Business name<input data-k="name" value="${esc(F.name)}"></label>
      <label class="f">Address<textarea data-k="address" rows="2">${esc(F.address || '')}</textarea></label>
      <div class="g2"><label class="f">Phone<input data-k="phone" inputmode="tel" value="${esc(F.phone || '')}"></label><label class="f">Email<input data-k="email" inputmode="email" value="${esc(F.email || '')}"></label></div>
      <div class="g2"><label class="f">State<input data-k="state" value="${esc(F.state || '')}"></label><label class="f">GSTIN<input data-k="gstin" value="${esc(F.gstin || '')}" autocapitalize="characters"></label></div>
      <label class="tg card"><span><b>GST registered</b><em>Show GST on invoices and bills</em></span><input type="checkbox" data-k="tax" ${F.tax ? 'checked' : ''}><i></i></label>
      <div class="gh">Invoices</div>
      <div class="g2"><label class="f">Number prefix<input data-k="prefix" value="${esc(F.prefix || 'INV')}"></label><label class="f">Due in (days)<input data-k="dueDays" inputmode="numeric" value="${esc(F.dueDays || '')}" placeholder="0"></label></div>
      <label class="f">Default GST % for new items<input data-k="defGst" inputmode="numeric" value="${esc(F.defGst || '')}" placeholder="0"></label>
      <label class="f">Bank details on invoice<textarea data-k="bank" rows="2" placeholder="Bank, A/c no, IFSC">${esc(F.bank || '')}</textarea></label>
      <label class="f">UPI ID<input data-k="upi" value="${esc(F.upi || '')}" placeholder="name@bank"></label>
      <label class="f">Terms & conditions<textarea data-k="terms" rows="2">${esc(F.terms || '')}</textarea></label>
      <div class="gh">Opening balances</div>
      <div class="g2"><label class="f">Cash in hand \u20b9<input data-k="openCash" inputmode="decimal" value="${esc(F.openCash || '')}"></label><label class="f">Bank balance \u20b9<input data-k="openBank" inputmode="decimal" value="${esc(F.openBank || '')}"></label></div>
      <label class="f">Expense categories<textarea data-k="catsTxt" rows="2">${esc(F.catsTxt)}</textarea></label>
      <button class="btn acc" data-act="save">Save</button>`)
    s.acts.save = () => save()
    function save() {
      if (!String(F.name || '').trim()) return toast('Business name is required')
      const o = Object.assign({}, F, { name: F.name.trim(), tax: !!F.tax, gstin: String(F.gstin || '').toUpperCase(), cats: String(F.catsTxt || '').split(',').map(x => x.trim()).filter(Boolean), openCash: num(F.openCash), openBank: num(F.openBank), dueDays: num(F.dueDays), defGst: num(F.defGst) })
      delete o.catsTxt; setBiz(o); s.close(); commit('Business profile saved')
    }
    draw()
  }

  // ----- Backups -----
  function backupsView() {
    let list = null
    const s = sheet({
      title: 'Backups', render: () => {
        if (!list) { native('backups').then(r => { list = (r && r.list) || []; s.refresh() }); return '<div class="empty">Loading\u2026</div>' }
        return `<button class="btn acc" data-act="now">${ic('shield', 18)} Back up now</button>
        <p class="note">A backup is made automatically every day you open BOOKS. The last 30 daily backups are kept in BOOKS \u203a backups.</p>
        <div class="list">${list.map(b => row({ act: 'rs', id: b.kind + '/' + b.name, title: esc(b.name.replace('.json', '')), sub: b.kind === 'manual' ? 'Manual backup' : 'Daily backup', right: '<span class="lnk2">Restore</span>' })).join('') || '<div class="empty">No backups yet</div>'}</div>`
      }
    })
    s.acts.now = async () => { await doSave(); const r = await native('backup'); list = (r && r.list) || list; s.refresh(); toast('Backup saved') }
    s.acts.rs = async d => {
      if (!(await ask({ title: 'Restore this backup?', text: 'Your current data is backed up first, then replaced with ' + d.id.split('/')[1].replace('.json', '') + '.', ok: 'Restore', danger: true }))) return
      const r = await native('restore', { path: d.id }); if (r && r.data) { D = r.data; closeAllSheets(); render(); toast('Backup restored') } else toast((r && r.error) || 'Could not restore')
    }
  }
  const closeAllSheets = () => stack.slice().reverse().forEach(s => s.close())

  // ----- Menu -----
  function moreSheet() {
    const s = sheet({
      title: 'Menu', render: () => {
        const me = partner(ME) || {}
        const it = (a, i, t, sub, right) => `<div class="row" data-act="${a}"><span class="mi">${ic(i, 19)}</span><div class="m"><div class="t">${t}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>${right || ''}</div>`
        return `<div class="card me"><span class="av lg2">${esc(initials(me.name))}</span><div><div class="t2">${esc(me.name)}</div><div class="s">${me.role === 'owner' ? 'Owner' : 'Partner'} \u00b7 ${num(me.share)}% \u00b7 ${esc(D.biz.name)}</div></div><button class="lnk" data-act="sw">Switch</button></div>
        <div class="gh">Business</div><div class="list">${it('biz', 'store', 'Business profile', 'Invoice details, GST, bank & UPI')}${it('ptn', 'users', 'Partners & voting', plural(live(D.partners).length, 'partner') + ' \u00b7 ' + ({ majority: 'Majority', all: 'Everyone', share: 'By share' }[D.rules.mode || 'majority']))}${it('pty', 'user', 'Customers & suppliers', plural(live(D.parties).length, 'party', 'parties'))}</div>
        <div class="gh">Data</div><div class="list">${it('xl', 'table', 'Excel workbook', 'All data in 14 sheets \u00b7 auto-updated on every save')}${it('bk', 'shield', 'Backups', 'Daily + manual \u00b7 restore anytime')}${it('fd', 'folder', 'Open BOOKS folder', INFO.shared ? 'Shared folder (bookmark)' : esc(INFO.where || 'BOOKS folder'))}${it('sy', 'refresh', 'Sync now', 'Pull partners\u2019 latest changes')}${it('sh', 'users', 'Sharing with partners', 'How to sync across iPhones')}</div>
        <div class="gh">Security</div><div class="list">${it('pn', 'lock', me.pin ? 'Change my PIN' : 'Set a PIN', 'Stops others switching to your name')}</div>
        <p class="foot">BOOKS. v${esc(INFO.version || '')} \u00b7 ${esc(INFO.root || '')}</p>`
      }
    })
    s.acts.biz = () => bizForm(); s.acts.ptn = () => partnersView()
    s.acts.pty = () => { closeAllSheets(); TAB = 'ledgers'; SEG.ledgers = 'parties'; render() }
    s.acts.xl = async () => { await doSave(); toast('Opening workbook\u2026'); const r = await native('exportXlsx'); if (r && r.error) toast(r.error) }
    s.acts.bk = () => backupsView()
    s.acts.fd = () => native('openFolder')
    s.acts.sy = () => sync(true)
    s.acts.sh = () => sheet({ title: 'Sharing with partners', small: true, render: () => INFO.platform === 'android' ? `<div class="steps"><p><b>1.</b> BOOKS keeps everything in <b>${esc(INFO.where || 'Documents')}</b> on this phone.</p><p><b>2.</b> To work with partners, sync that folder between phones with a folder-sync app (for example FolderSync with Google Drive, or Syncthing).</p><p><b>3.</b> Install BOOKS on each phone, sync the same folder, and each partner picks their own name.</p><p class="note">Edits merge record by record, so two partners can work at the same time. Use Sync now to pull the latest.</p></div>` : `<div class="steps"><p><b>1.</b> In the Files app, share an iCloud Drive folder (for example \u201cBOOKS Shared\u201d) with your partners.</p><p><b>2.</b> On every iPhone, open Scriptable \u203a Settings \u203a File Bookmarks \u203a + and pick that folder. Name the bookmark <b>BOOKS</b>.</p><p><b>3.</b> Add this script on each phone and open it. Each partner picks their own name.</p><p class="note">Status: ${INFO.shared ? '\u2713 Using the shared folder.' : 'Using your private iCloud folder.'} Edits merge record by record, so two partners can work at the same time.</p></div>` })
    s.acts.sw = () => { closeAllSheets(); ME = null; native('setMe', { id: '' }); render() }
    s.acts.pn = () => partnerForm(ME)
  }

  function fabSheet() {
    const s = sheet({
      title: 'Add new', small: true, render: () => `<div class="fabg">${[['newInv', 'sales', 'Invoice'], ['newBill', 'box', 'Purchase bill'], ['newExp', 'tag', 'Expense'], ['payIn', 'in', 'Money in'], ['payOut', 'out', 'Money out'], ['newItem', 'stock', 'Item'], ['newParty', 'user', 'Party'], ['capIn', 'wallet', 'Capital']].map(([a, i, l]) => `<button data-act="${a}"><span>${ic(i)}</span>${l}</button>`).join('')}</div>`
    })
    s.acts.__close = true
  }

  /* ================= ACTIONS ================= */
  const fromFab = el => { const s = topSheet(el); if (s && s.acts.__close) s.close() }
  const ACT = {
    tab: d => { TAB = d.v; window.scrollTo(0, 0); render() },
    seg: d => { if (d.k === 'period') PERIOD = d.v; else SEG[d.k] = d.v; render(); refreshSheets() },
    more: () => moreSheet(), fab: () => fabSheet(),
    newInv: (d, el) => { fromFab(el); invoiceForm(null) },
    newBill: (d, el) => { fromFab(el); billForm(null, { kind: 'purchase' }) },
    newExp: (d, el) => { fromFab(el); billForm(null, { kind: 'expense' }) },
    payIn: (d, el) => { fromFab(el); payForm({ type: 'in' }) },
    payOut: (d, el) => { fromFab(el); payForm({ type: 'out' }) },
    newItem: (d, el) => { fromFab(el); itemForm(null) },
    newParty: (d, el) => { fromFab(el); partyForm(null) },
    capIn: (d, el) => { fromFab(el); capitalForm(d.id) },
    inv: d => d.id && invoiceView(d.id), bill: d => d.id && billView(d.id), item: d => itemView(d.id), party: d => partyView(d.id),
    book: d => bookView(d.id), partnerL: d => partnerView(d.id),
    goLedger: d => { TAB = 'ledgers'; SEG.ledgers = d.v; render() },
    voteYes: d => { castVote(find('bills', d.id), 'yes'); commit('Approved') },
    voteNo: async d => { const note = await ask({ title: 'Reject this bill?', text: 'Add a reason (optional).', input: { ph: 'Reason' }, ok: 'Reject', danger: true }); if (note === false) return; castVote(find('bills', d.id), 'no', note); commit('Rejected') },
    onboard: () => {
      const name = $('#ob-name').value.trim(), me = $('#ob-me').value.trim()
      if (!name || !me) return toast('Enter the business name and your name')
      const pid = uid()
      setBiz({ name, phone: $('#ob-ph').value.trim(), state: $('#ob-st').value.trim(), tax: $('#ob-gst').checked, prefix: 'INV' })
      ME = pid; put('partners', { id: pid, name: me, phone: $('#ob-ph').value.trim(), share: 100, role: 'owner', pin: '' })
      setRules({ mode: (D.rules || {}).mode || 'majority', autoYes: true })
      native('setMe', { id: pid }); commit('Welcome to BOOKS.')
    },
    iam: async d => {
      const p = partner(d.id)
      if (p.pin) { const v = await ask({ title: 'Enter PIN for ' + first(p.name), input: { type: 'password', mode: 'numeric', ph: '\u2022\u2022\u2022\u2022' }, ok: 'Continue' }); if (v === false) return; if (hash(v, p.id) !== p.pin) return toast('Wrong PIN') }
      ME = d.id; native('setMe', { id: d.id }); render(); toast('Hi ' + first(p.name))
    }
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return
    if (el.tagName === 'INPUT' && el.type === 'checkbox') { } else if (el.closest('label.tg') && e.target.tagName !== 'INPUT') return
    const a = el.dataset.act, s = topSheet(el)
    if (s && s.acts[a] && typeof s.acts[a] === 'function') return s.acts[a](el.dataset, el, e)
    if (ACT[a]) ACT[a](el.dataset, el, e)
  })
  const setPath = (o, p, v) => { const k = p.split('.'); let x = o; for (let i = 0; i < k.length - 1; i++) x = x[k[i]]; x[k[k.length - 1]] = v }
  function onField(e) {
    const el = e.target
    if (el.dataset && el.dataset.search) {
      const s = topSheet(el)
      if (s && s.onSearch) return s.onSearch(el.value)
      SR[el.dataset.search] = el.value; const l = $('#lst'); if (l && LISTS[TAB]) l.innerHTML = LISTS[TAB]()
      return
    }
    if (!el.dataset || !el.dataset.k) return
    const s = topSheet(el); if (!s || !s.state) return
    setPath(s.state, el.dataset.k, el.type === 'checkbox' ? el.checked : el.value)
    if (s.onInput) s.onInput(el.dataset.k)
  }
  document.addEventListener('input', onField)
  document.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox' || e.target.type === 'date') onField(e) })

  /* ---------- start ---------- */
  const slow = setTimeout(() => { const sp = $('.splash span'); if (sp && !D) sp.textContent = 'Still waiting for Scriptable\u2026 close and run the script again.' }, 9000)
  native('init').then(r => {
    clearTimeout(slow)
    if (!r || r.error) { $('#view').innerHTML = `<div class="splash"><b>BOOKS.</b><span>${esc((r && r.error) || 'Could not open data')}</span></div>`; return }
    D = r.data; ME = r.me || null; INFO = r.info || {}
    plog('init received: business=' + JSON.stringify((D.biz || {}).name || '') + ' me=' + (ME || 'none') + ' screen=' + innerWidth + 'x' + innerHeight)
    if (!D.rules) D.rules = { mode: 'majority', autoYes: true, u: 0 }
    try { render(); plog('first render ok: ' + ($('#view').innerText || '').slice(0, 80).replace(/\s+/g, ' ')) } catch (e) { plog('RENDER ERROR ' + e.message + ' ' + (e.stack || '').split('\n')[0]); throw e }
  })
}

/* ================================================================
   STYLES
   ================================================================ */
const CSS = `
:root{--bg:#F3F4F6;--card:#FFFFFF;--ink:#0B0C0E;--sub:#6B7079;--mute:#A2A7AF;--line:#E8E9EC;--fill:#E9EBEF;--acc:#1D4DFF;--accs:#E8EEFF;--pos:#0B9A57;--neg:#E0383E;--warn:#DB8500;--r:20px;--sh:0 1px 2px rgba(11,12,14,.04),0 8px 24px rgba(11,12,14,.04)}
@media (prefers-color-scheme:dark){:root{--bg:#000;--card:#131416;--ink:#F4F5F7;--sub:#989DA6;--mute:#5E636B;--line:#232528;--fill:#1D1F22;--acc:#5B7BFF;--accs:#151D3D;--pos:#38D18A;--neg:#FF5F66;--warn:#F5B240;--sh:none}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
html,body{background:var(--bg);color:var(--ink);font:15px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",system-ui,sans-serif;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
body{padding:calc(env(safe-area-inset-top) + 6px) 0 calc(env(safe-area-inset-bottom) + 92px);min-height:100vh;overscroll-behavior-y:none}
body.gate{padding-bottom:40px}body.gate .tabs{display:none}
button{font:inherit;color:inherit;cursor:pointer}
.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.pos{color:var(--pos)}.neg{color:var(--neg)}.mute{color:var(--mute)}
#view{padding:0 16px;max-width:720px;margin:0 auto}
.splash{height:80vh;display:grid;place-content:center;text-align:center;gap:6px}.splash b{font-size:34px;letter-spacing:-.04em}.splash span{color:var(--sub)}
.top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:14px 2px 14px}
h1{font-size:30px;line-height:1.08;font-weight:700;letter-spacing:-.025em}
.eyebrow{font-size:13px;color:var(--sub);font-weight:500;margin-bottom:3px}
.av{flex:none;width:38px;height:38px;border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-weight:650;font-size:13px;border:0;letter-spacing:.02em}
.av.sm2{width:34px;height:34px;font-size:12px}.av.lt{background:var(--fill);color:var(--ink)}.av.ok{background:var(--pos);color:#fff}.av.bad{background:var(--neg);color:#fff}
.av.lg2{width:56px;height:56px;font-size:19px;margin:0 auto 8px}
.card{background:var(--card);border-radius:var(--r);padding:16px;box-shadow:var(--sh);margin-bottom:12px}
.card.center{text-align:center;padding:22px 16px}.card.center .s{margin-top:2px}
.seg{display:flex;background:var(--fill);border-radius:13px;padding:3px;margin:2px 0 14px;gap:2px}
.seg button{flex:1;border:0;background:none;padding:9px 2px;border-radius:10px;font-weight:600;font-size:13px;color:var(--sub);white-space:nowrap}
.seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.chips{display:flex;gap:8px;overflow-x:auto;margin:0 -16px 14px;padding:0 16px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chips.wrap{flex-wrap:wrap;margin:0 0 14px;padding:0}
.chips button{flex:none;border:0;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);padding:9px 14px;border-radius:99px;font-weight:600;font-size:13px;color:var(--ink);display:flex;align-items:center;gap:4px}
.chips button.on{background:var(--ink);color:var(--bg);box-shadow:none}
.big{font-size:36px;font-weight:700;letter-spacing:-.03em;line-height:1.1;margin:6px 0 2px}.big small{font-size:16px;color:var(--sub);font-weight:600}
.hero .hl2{font-size:13px;color:var(--sub);font-weight:600}.hero .s{color:var(--sub);font-size:13px}
.dl{font-weight:700}.dl.up{color:var(--pos)}.dl.dn{color:var(--neg)}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.trio.t2{margin-top:4px;border:0;padding-top:4px}
.trio span{display:block;font-size:12px;color:var(--sub);font-weight:500}.trio b{font-size:17px;font-weight:650}
.kpis{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}.kpis .card{margin:0}
.kpi span{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sub);font-weight:500}.kpi b{display:block;font-size:21px;font-weight:650;margin-top:4px;letter-spacing:-.01em}.kpi em{font-style:normal;font-size:12px;color:var(--mute)}
.qa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 16px}
.qa button{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:7px;font-size:12px;font-weight:600;color:var(--ink)}
.qa span{width:56px;height:56px;border-radius:18px;background:var(--card);box-shadow:var(--sh),inset 0 0 0 1px var(--line);display:grid;place-items:center;color:var(--acc)}
.qa.q3{margin-top:0}
.ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.ch b{font-size:15px}.ch .s{font-size:12px;color:var(--sub)}
.lg{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sub)}.lg .d{width:8px;height:8px;border-radius:3px;display:inline-block;margin-left:6px}.d.a{background:var(--acc)}.d.b{background:var(--mute)}
.chart{display:flex;align-items:flex-end;gap:8px;height:132px}
.chart .c{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;height:100%}
.chart .bars{flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:3px}
.chart .bar{width:38%;max-width:15px;border-radius:5px 5px 2px 2px;background:var(--acc);transition:height .5s}.chart .bar.b{background:var(--mute);opacity:.45}
.chart .lb{font-size:11px;color:var(--sub);font-weight:500}.c2{margin-top:10px;font-size:12px;color:var(--sub)}
.hrow{display:grid;grid-template-columns:minmax(0,1fr) 1.2fr auto;align-items:center;gap:10px;padding:6px 0;font-size:13px}.hrow b{font-weight:600;min-width:52px;text-align:right}
.hb{height:8px;border-radius:99px;background:var(--fill);overflow:hidden}.hb i{display:block;height:100%;border-radius:inherit;background:var(--acc)}
.ell{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rank{display:flex;align-items:center;gap:12px;padding:8px 0;font-size:14px}.rank em{font-style:normal;width:24px;height:24px;border-radius:8px;background:var(--fill);display:grid;place-items:center;font-size:12px;font-weight:700;flex:none}.rank em.w{color:var(--warn)}.rank span{flex:1}.rank b{font-weight:600}
.vote{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line)}.vote:first-of-type{border:0}.vote .m{flex:1;min-width:0}.vote .t{font-weight:600}.vote .s{font-size:12px;color:var(--sub)}
.vb{width:40px;height:40px;border-radius:50%;border:0;display:grid;place-items:center;flex:none}.vb.yes{background:var(--pos);color:#fff}.vb.no{background:var(--fill);color:var(--neg)}
.act{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:13px}.act .ai{width:28px;height:28px;border-radius:9px;background:var(--fill);display:grid;place-items:center;flex:none;color:var(--sub)}.act span.ell{flex:1}.act em{font-style:normal;color:var(--mute);font-size:12px;white-space:nowrap}
.foot{text-align:center;color:var(--mute);font-size:12px;margin:18px 0 6px}
.strip{display:grid;grid-template-columns:1fr 1fr;background:var(--card);border-radius:var(--r);box-shadow:var(--sh);margin-bottom:12px}
.strip div{padding:14px 16px}.strip div+div{border-left:1px solid var(--line)}.strip span{display:block;font-size:12px;color:var(--sub);font-weight:500}.strip b{font-size:20px;font-weight:650}
.srch{display:flex;align-items:center;gap:8px;background:var(--fill);border-radius:12px;padding:0 12px;margin-bottom:12px;color:var(--sub)}
.srch input{flex:1;border:0;background:none;font:16px inherit;padding:11px 0;color:var(--ink);outline:none;min-width:0}
.gh{font-size:13px;font-weight:600;color:var(--sub);margin:18px 4px 8px}.gh:first-child{margin-top:4px}
.list{background:var(--card);border-radius:var(--r);box-shadow:var(--sh);overflow:hidden;margin-bottom:12px}
.row{display:flex;align-items:center;gap:12px;padding:13px 16px;position:relative;min-height:56px}
.row+.row::before{content:"";position:absolute;top:0;left:16px;right:0;height:1px;background:var(--line)}
.row[data-act]:active{background:var(--fill)}
.row .m{flex:1;min-width:0}.row .t{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row .s{font-size:13px;color:var(--sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row .r{text-align:right;font-weight:600;flex:none}.row .r .s{font-weight:500;margin-top:3px}
.row.hd{min-height:0;padding:10px 16px;font-size:12px;color:var(--sub);font-weight:600;background:var(--fill)}
.mi{width:32px;height:32px;border-radius:10px;background:var(--fill);display:grid;place-items:center;flex:none}
.chip{display:inline-block;font-size:11px;font-weight:650;padding:3px 8px;border-radius:99px;background:var(--fill);color:var(--sub);vertical-align:1px}
.chip.paid,.chip.approved{background:color-mix(in srgb,var(--pos) 14%,transparent);color:var(--pos)}
.chip.overdue,.chip.rejected{background:color-mix(in srgb,var(--neg) 13%,transparent);color:var(--neg)}
.chip.partial,.chip.pending{background:color-mix(in srgb,var(--warn) 16%,transparent);color:var(--warn)}
.chip.unpaid{background:var(--accs);color:var(--acc)}
.dots{display:inline-flex;gap:3px;margin-left:6px;vertical-align:1px}.dots i{width:7px;height:7px;border-radius:50%;background:var(--fill);box-shadow:inset 0 0 0 1px var(--mute)}.dots i.yes{background:var(--pos);box-shadow:none}.dots i.no{background:var(--neg);box-shadow:none}
.empty{padding:26px 16px;text-align:center;color:var(--sub);font-size:14px}
.big-e{display:flex;flex-direction:column;align-items:center;gap:6px;padding:44px 20px;color:var(--mute)}.big-e b{color:var(--ink);font-size:17px;margin-top:6px}.big-e span{color:var(--sub);max-width:260px}.big-e .btn{margin-top:12px;width:auto;padding:12px 22px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;border-radius:15px;padding:15px;font-weight:650;font-size:16px;background:var(--ink);color:var(--bg);margin-bottom:10px}
.btn.acc{background:var(--acc);color:#fff}.btn.ghost{background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}.btn.red{color:var(--neg)}.btn.sm{padding:12px;font-size:15px}
