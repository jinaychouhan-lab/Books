  const all = parts.concat(cen, [end]), out = new Uint8Array(all.reduce((a, p) => a + p.length, 0)); let o = 0
  for (const p of all) { out.set(p, o); o += p.length }
  return out
}
function b64(bytes) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', out = []; let i = 0
  for (; i + 2 < bytes.length; i += 3) { const n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2]; out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + A[n >> 6 & 63] + A[n & 63]) }
  const r = bytes.length - i
  if (r === 1) { const n = bytes[i] << 16; out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + '==') }
  else if (r === 2) { const n = bytes[i] << 16 | bytes[i + 1] << 8; out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + A[n >> 6 & 63] + '=') }
  return out.join('')
}
const writeBytes = (path, bytes) => fm.write(path, Data.fromBase64String(b64(bytes)))
const colL = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26) } return s }
const xesc = s => String(s == null ? '' : s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const serial = s => { const [y, m, d] = s.split('-').map(Number); return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5 }
function sheetXML(sh) {
  const cols = sh.cols, last = colL(cols.length - 1), n = sh.rows.length + 1, x = []
  x.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">')
  x.push(`<dimension ref="A1:${last}${n}"/><sheetViews><sheetView workbookViewId="0"${sh.first ? ' tabSelected="1"' : ''}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols>`)
  cols.forEach((c, i) => x.push(`<col min="${i + 1}" max="${i + 1}" width="${c.w || 14}" customWidth="1"/>`))
  x.push('</cols><sheetData><row r="1" ht="22" customHeight="1">')
  cols.forEach((c, i) => x.push(`<c r="${colL(i)}1" t="inlineStr" s="1"><is><t>${xesc(c.h)}</t></is></c>`))
  x.push('</row>')
  sh.rows.forEach((row, ri) => {
    const r = ri + 2; x.push(`<row r="${r}">`)
    row.forEach((v, ci) => {
      if (v === null || v === undefined || v === '') return
      const ref = colL(ci) + r, t = (cols[ci] || {}).t || 's'
      if ((t === 'm' || t === 'n') && typeof v !== 'string' && isFinite(Number(v))) x.push(`<c r="${ref}" s="${t === 'm' ? 2 : 4}"><v>${Number(v)}</v></c>`)
      else if (t === 'd' && /^\d{4}-\d{2}-\d{2}$/.test(v)) x.push(`<c r="${ref}" s="3"><v>${serial(v)}</v></c>`)
      else x.push(`<c r="${ref}" t="inlineStr"${t === 'b' ? ' s="5"' : ''}><is><t xml:space="preserve">${xesc(v)}</t></is></c>`)
    })
    x.push('</row>')
  })
  x.push('</sheetData>'); if (sh.rows.length && !sh.noFilter) x.push(`<autoFilter ref="A1:${last}${n}"/>`)
  x.push('<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/></worksheet>')
  return x.join('')
}
function xlsx(sheets) {
  const enc = s => utf8(s)
  const ct = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>BOOKS Workbook</dc:title><dc:creator>BOOKS.</dc:creator><dcterms:modified xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</dcterms:modified></cp:coreProperties>`
  const names = sheets.map((s, i) => s.rows.length && !s.noFilter ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${s.name.replace(/'/g, "''")}'!$A$1:$${colL(s.cols.length - 1)}$${s.rows.length + 1}</definedName>` : '').join('')
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheets.map((s, i) => `<sheet name="${xesc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${names ? '<definedNames>' + names + '</definedNames>' : ''}</workbook>`
  const wbr = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="dd-mmm-yyyy"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B0C0E"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
  if (sheets[0]) sheets[0].first = true
  const files = [{ name: '[Content_Types].xml', data: enc(ct) }, { name: '_rels/.rels', data: enc(rels) }, { name: 'docProps/core.xml', data: enc(core) }, { name: 'xl/workbook.xml', data: enc(wb) }, { name: 'xl/_rels/workbook.xml.rels', data: enc(wbr) }, { name: 'xl/styles.xml', data: enc(styles) }]
  sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: enc(sheetXML(s)) }))
  return zip(files)
}

const STATUS = { paid: 'Paid', partial: 'Part paid', unpaid: 'Unpaid', overdue: 'Overdue', pending: 'Voting', approved: 'Approved', rejected: 'Rejected' }
function bookSheets(D) {
  const L = C.live, pn = id => (C.byId(D, 'parties', id) || {}).name || '', prn = id => (C.byId(D, 'partners', id) || {}).name || ''
  const t = C.today(), fs = C.fyStart(t), S = C.summary(D, fs + '-04-01', (fs + 1) + '-03-31'), B = C.balances(D), st = C.stockMap(D)
  const E = C.partyEntries(D), sheets = []
  const stockVal = L(D.items).reduce((a, i) => a + st[i.id].value, 0)
  sheets.push({
    name: 'Summary', noFilter: true, cols: [{ h: 'Metric', w: 30, t: 'b' }, { h: 'Value', w: 22, t: 'm' }], rows: [
      ['Business', D.biz.name || ''], ['Generated', new Date().toLocaleString('en-IN')], ['Financial year', 'FY ' + C.fyOf(t)],
      ['Sales (FY, incl. GST)', S.sales], ['Taxable sales (FY)', S.taxable], ['Cost of goods sold (FY)', S.cogs], ['Expenses (FY)', S.expenses], ['Net profit (FY)', S.profit],
      ['Purchases (FY)', S.purchases], ['Output GST (FY)', S.outGST], ['Input GST (FY)', S.inGST], ['Net GST payable (FY)', S.netGST],
      ['To receive (all parties)', B.recv], ['To pay (all parties)', B.pay], ['Cash in hand', B.cash], ['Bank & UPI', B.bank], ['Stock value', C.r2(stockVal)],
      ['Invoices', String(L(D.invoices).length)], ['Bills', String(L(D.bills).length)], ['Items', String(L(D.items).length)], ['Parties', String(L(D.parties).length)], ['Partners', String(L(D.partners).length)]
    ]
  })
  const invs = L(D.invoices).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.no < b.no ? -1 : 1))
  sheets.push({ name: 'Invoices', cols: [{ h: 'Invoice no', w: 18 }, { h: 'Date', w: 13, t: 'd' }, { h: 'Due', w: 13, t: 'd' }, { h: 'Customer', w: 26 }, { h: 'Taxable', w: 14, t: 'm' }, { h: 'GST', w: 12, t: 'm' }, { h: 'Total', w: 14, t: 'm' }, { h: 'Paid', w: 14, t: 'm' }, { h: 'Balance', w: 14, t: 'm' }, { h: 'Status', w: 11 }, { h: 'Created by', w: 14 }], rows: invs.map(i => { const s = C.invStatus(D, i); return [i.no, i.date, i.due || '', pn(i.partyId), s.T.taxable, s.T.tax, s.total, s.paid, s.due, STATUS[s.status], prn(i.by)] }) })
  const il = []; for (const i of invs) for (const l of C.calc(i, D).lines) il.push([i.no, i.date, pn(i.partyId), l.name, l.hsn || '', C.num(l.qty), l.unit || '', C.num(l.rate), C.num(l.gst), l.amt, l.tax])
  sheets.push({ name: 'Invoice Lines', cols: [{ h: 'Invoice no', w: 18 }, { h: 'Date', w: 13, t: 'd' }, { h: 'Customer', w: 24 }, { h: 'Item', w: 26 }, { h: 'HSN', w: 10 }, { h: 'Qty', w: 9, t: 'n' }, { h: 'Unit', w: 8 }, { h: 'Rate', w: 12, t: 'm' }, { h: 'GST %', w: 8, t: 'n' }, { h: 'Amount', w: 14, t: 'm' }, { h: 'GST amt', w: 12, t: 'm' }], rows: il })
  const bills = L(D.bills).sort((a, b) => a.date < b.date ? -1 : 1)
  sheets.push({ name: 'Bills', cols: [{ h: 'Date', w: 13, t: 'd' }, { h: 'Type', w: 11 }, { h: 'Bill no', w: 12 }, { h: 'Party', w: 24 }, { h: 'Category', w: 16 }, { h: 'Taxable', w: 14, t: 'm' }, { h: 'GST', w: 12, t: 'm' }, { h: 'Total', w: 14, t: 'm' }, { h: 'Paid via', w: 11 }, { h: 'Status', w: 11 }, { h: 'Yes', w: 6, t: 'n' }, { h: 'No', w: 6, t: 'n' }, { h: 'Added by', w: 14 }, { h: 'Photo', w: 30 }, { h: 'Notes', w: 30 }], rows: bills.map(b => { const T = C.calc(b, D), s = C.billStatus(D, b); return [b.date, b.kind === 'purchase' ? 'Purchase' : 'Expense', b.no || '', pn(b.partyId), b.category || '', T.taxable, T.tax, T.total, C.MODES[b.paid] || '', STATUS[s.status], s.yes, s.no, prn(b.by), b.photo ? 'bills/' + b.photo : '', b.notes || ''] }) })
  const vr = []; for (const v of L(D.votes)) { const b = C.byId(D, 'bills', v.billId); if (!b || b.del) continue; vr.push([b.date, b.kind === 'purchase' ? 'Purchase \u00b7 ' + pn(b.partyId) : (b.category || 'Expense'), C.calc(b, D).total, prn(v.partnerId), v.v === 'yes' ? 'Approved' : 'Rejected', v.note || '', C.ymd(new Date(v.at || v.u)), (v.rev || 1) === (b.rev || 1) ? 'Current' : 'Superseded by edit']) }
  sheets.push({ name: 'Votes', cols: [{ h: 'Bill date', w: 13, t: 'd' }, { h: 'Bill', w: 28 }, { h: 'Amount', w: 14, t: 'm' }, { h: 'Partner', w: 16 }, { h: 'Vote', w: 11 }, { h: 'Note', w: 28 }, { h: 'Voted on', w: 13, t: 'd' }, { h: 'Round', w: 18 }], rows: vr.sort((a, b) => a[0] < b[0] ? -1 : 1) })
  sheets.push({ name: 'Payments', cols: [{ h: 'Date', w: 13, t: 'd' }, { h: 'Direction', w: 11 }, { h: 'Party', w: 24 }, { h: 'Amount', w: 14, t: 'm' }, { h: 'Mode', w: 9 }, { h: 'Invoice', w: 18 }, { h: 'Note', w: 28 }, { h: 'By', w: 14 }], rows: L(D.payments).sort((a, b) => a.date < b.date ? -1 : 1).map(p => [p.date, p.type === 'in' ? 'Received' : 'Paid', pn(p.partyId), C.num(p.amount), C.MODES[p.mode] || p.mode, p.invId ? (C.byId(D, 'invoices', p.invId) || {}).no || '' : '', p.note || '', prn(p.by)]) })
  sheets.push({ name: 'Stock', cols: [{ h: 'Item', w: 26 }, { h: 'SKU', w: 12 }, { h: 'Unit', w: 8 }, { h: 'HSN', w: 10 }, { h: 'Sale price', w: 12, t: 'm' }, { h: 'Avg cost', w: 12, t: 'm' }, { h: 'GST %', w: 8, t: 'n' }, { h: 'In stock', w: 10, t: 'n' }, { h: 'Value', w: 14, t: 'm' }, { h: 'Alert below', w: 11, t: 'n' }, { h: 'Status', w: 12 }], rows: L(D.items).sort((a, b) => a.name.localeCompare(b.name)).map(i => { const s = st[i.id]; return [i.name, i.sku || '', i.unit || '', i.hsn || '', C.num(i.price), C.r2(s.avg), C.num(i.gst), s.qty, s.value, C.num(i.low), s.qty <= 0 ? 'Out of stock' : C.num(i.low) && s.qty <= C.num(i.low) ? 'Low' : 'OK'] }) })
  const mv = []; for (const i of L(D.items)) { const sl = C.stockLedger(D, i.id); mv.push(['', i.name, 'Opening', sl.opening, 0, sl.opening]); for (const r of sl.rows) mv.push([r.date, i.name, r.text, r.inQ, r.outQ, r.bal]) }
  sheets.push({ name: 'Stock Ledger', cols: [{ h: 'Date', w: 13, t: 'd' }, { h: 'Item', w: 26 }, { h: 'Particulars', w: 32 }, { h: 'In', w: 9, t: 'n' }, { h: 'Out', w: 9, t: 'n' }, { h: 'Balance', w: 10, t: 'n' }], rows: mv })
  sheets.push({ name: 'Parties', cols: [{ h: 'Name', w: 26 }, { h: 'Type', w: 11 }, { h: 'Phone', w: 14 }, { h: 'GSTIN', w: 18 }, { h: 'State', w: 14 }, { h: 'Address', w: 30 }, { h: 'Opening', w: 14, t: 'm' }, { h: 'Balance', w: 14, t: 'm' }, { h: 'Position', w: 12 }], rows: L(D.parties).sort((a, b) => a.name.localeCompare(b.name)).map(p => { const b = B.by[p.id] || 0; return [p.name, p.type, p.phone || '', p.gstin || '', p.state || '', p.address || '', C.num(p.opening), b, b > 0 ? 'Receivable' : b < 0 ? 'Payable' : 'Settled'] }) })
  const lr = []; for (const p of L(D.parties).sort((a, b) => a.name.localeCompare(b.name))) { const lg = C.partyLedger(D, p.id, '', '', E); lr.push(['', p.name, 'Opening balance', 0, 0, lg.opening]); for (const r of lg.rows) lr.push([r.date, p.name, r.text, r.dr, r.cr, r.bal]) }
  sheets.push({ name: 'Party Ledger', cols: [{ h: 'Date', w: 13, t: 'd' }, { h: 'Party', w: 24 }, { h: 'Particulars', w: 40 }, { h: 'Debit', w: 14, t: 'm' }, { h: 'Credit', w: 14, t: 'm' }, { h: 'Balance (+Dr / \u2212Cr)', w: 18, t: 'm' }], rows: lr })
  for (const [k, nm] of [['cash', 'Cash Book'], ['bank', 'Bank Book']]) { const bk = C.book(D, k); sheets.push({ name: nm, cols: [{ h: 'Date', w: 13, t: 'd' }, { h: 'Particulars', w: 40 }, { h: 'In', w: 14, t: 'm' }, { h: 'Out', w: 14, t: 'm' }, { h: 'Balance', w: 14, t: 'm' }], rows: [['', 'Opening balance', 0, 0, bk.opening]].concat(bk.rows.map(r => [r.date, r.text, r.inn, r.out, r.bal])) }) }
  sheets.push({ name: 'Partners', cols: [{ h: 'Partner', w: 20 }, { h: 'Role', w: 10 }, { h: 'Phone', w: 14 }, { h: 'Share %', w: 9, t: 'n' }, { h: 'Capital', w: 14, t: 'm' }, { h: 'Profit share (FY)', w: 18, t: 'm' }], rows: C.partnerStats(D).map(x => [x.p.name, x.p.role === 'owner' ? 'Owner' : 'Partner', x.p.phone || '', x.share, x.capital, x.profit]) })
  sheets.push({ name: 'Capital', cols: [{ h: 'Date', w: 13, t: 'd' }, { h: 'Partner', w: 18 }, { h: 'Type', w: 14 }, { h: 'Amount', w: 14, t: 'm' }, { h: 'Mode', w: 9 }, { h: 'Note', w: 28 }], rows: L(D.capital).sort((a, b) => a.date < b.date ? -1 : 1).map(c => [c.date, prn(c.partnerId), c.type === 'in' ? 'Capital in' : 'Drawings', C.num(c.amount), C.MODES[c.mode] || '', c.note || '']) })
  return sheets
}
function writeWorkbook(D) { writeBytes(PATH.xlsx, xlsx(bookSheets(D))) }

/* ================================================================
   NATIVE HANDLERS (called from the UI)
   ================================================================ */
function thumbOf(img, max) {
  max = max || 720; const s = img.size, k = Math.min(1, max / Math.max(s.width, s.height))
  const ctx = new DrawContext(); ctx.size = new Size(Math.round(s.width * k), Math.round(s.height * k)); ctx.opaque = true; ctx.respectScreenScale = false
  ctx.drawImageInRect(img, new Rect(0, 0, ctx.size.width, ctx.size.height))
  return 'data:image/jpeg;base64,' + Data.fromJPEG(ctx.getImage()).toBase64String()
}
async function present(path) {
  try { await QuickLook.present(path, true) } catch (e) { await ShareSheet.present([fm.read(path)]) }
}
const H = {
  async init() {
    await loadData(); log('init: data loaded, business=' + JSON.stringify(CUR.biz.name || '(not set up)') + ', invoices=' + CUR.invoices.length)
    try { dailyBackup() } catch (e) { }
    let me = Keychain.contains('books.me') ? Keychain.get('books.me') : ''
    return { data: CUR, me, info: { platform: PLATFORM, where: PLATFORM === 'android' ? ROOT.replace(/^\/storage\/emulated\/0\//, '').replace(/^.*\/Android\/data\/[^/]+\/files\//, 'App storage/').split('/').join(' \u203a ') : 'iCloud Drive \u203a Scriptable \u203a BOOKS', root: ROOT.replace(/^.*Mobile Documents\//, 'iCloud \u203a ').replace(/iCloud~dk~simonbs~Scriptable\/Documents/, 'Scriptable'), shared: SHARED, version: VERSION } }
  },
  async load() { return { data: await loadData() } },
  async save({ data }) { return { data: await saveData(data) } },
  async setMe({ id }) { if (id) Keychain.set('books.me', id); else if (Keychain.contains('books.me')) Keychain.remove('books.me'); return { ok: true } },
  async backups() { return { list: listBackups() } },
  async backup() { fm.writeString(fm.joinPath(J('backups', 'manual'), stamp() + '.json'), JSON.stringify(CUR)); return { list: listBackups() } },
  async restore({ path }) {
    const [kind, name] = path.split('/'); const p = fm.joinPath(J('backups', kind), name)
    const d = await readJSON(p); if (!d) return { error: 'Backup could not be read' }
    fm.writeString(fm.joinPath(J('backups', 'manual'), stamp() + '_before-restore.json'), JSON.stringify(CUR))
    const now = Date.now(); for (const k of C.COLS) for (const r of d[k] || []) r.u = now
    if (d.biz) d.biz.u = now; if (d.rules) d.rules.u = now
    CUR = normalise(d); fm.writeString(PATH.data, JSON.stringify(CUR)); try { writeWorkbook(CUR) } catch (e) { }
    return { data: CUR }
  },
  async exportXlsx() { writeWorkbook(CUR); await present(PATH.xlsx); return { ok: true } },
  async invoicePdf({ id }) {
    const inv = C.byId(CUR, 'invoices', id); if (!inv) return { error: 'Invoice not found \u2014 try again in a second' }
    const dir = ensureDir(J('invoices', 'FY ' + C.fyOf(inv.date))), p = fm.joinPath(dir, safeName(inv.no) + ' ' + safeName((C.byId(CUR, 'parties', inv.partyId) || {}).name || '') + '.pdf')
    writeBytes(p, invoicePDF(CUR, inv)); await present(p); return { path: p }
  },
  async statementPdf({ partyId, from, to }) {
    const p = C.byId(CUR, 'parties', partyId); if (!p) return { error: 'Party not found' }
    const path = fm.joinPath(J('statements'), safeName(p.name) + ' ' + C.today() + '.pdf')
    writeBytes(path, statementPDF(CUR, partyId, from, to)); await present(path); return { path }
  },
  async photo({ billId, src }) {
    let img; try { img = src === 'camera' ? await Photos.fromCamera() : await Photos.fromLibrary() } catch (e) { return { cancel: true } }
    if (!img) return { cancel: true }
    const fy = 'FY ' + C.fyOf(C.today()), dir = ensureDir(J('bills', fy)), name = billId + '_' + Date.now().toString(36) + '.jpg'
    fm.write(fm.joinPath(dir, name), Data.fromJPEG(img))
    return { file: fy + '/' + name, thumb: thumbOf(img) }
  },
  async getPhoto({ file }) { const p = J('bills', ...file.split('/')); if (!fm.fileExists(p)) return {}; await dl(p); const img = fm.readImage(p); return img ? { thumb: thumbOf(img) } : {} },
  async viewPhoto({ file }) { const p = J('bills', ...file.split('/')); await dl(p); const img = fm.readImage(p); if (img) await QuickLook.present(img, true); return {} },
  async shareText({ text }) { await ShareSheet.present([text]); return {} },
  async openFolder() { Safari.open('shareddocuments://' + encodeURI(ROOT)); return {} },
  async openUrl({ url }) { Safari.open(url); return {} }
}

/* ================================================================
   WIDGET \u2014 today at a glance
   ================================================================ */
async function widget() {
  const D = await loadData(), t = C.today(), m = t.slice(0, 7) + '-01'
  const S = C.summary(D, m, t), B = C.balances(D)
  const votes = C.live(D.bills).filter(b => C.billStatus(D, b).status === 'pending').length
  const w = new ListWidget(); w.backgroundColor = Color.dynamic(new Color('#FFFFFF'), new Color('#131416')); w.setPadding(14, 16, 14, 16)
  const ink = Color.dynamic(new Color('#0B0C0E'), new Color('#F4F5F7')), sub = Color.dynamic(new Color('#6B7079'), new Color('#989DA6'))
  const h = w.addText('BOOKS.'); h.font = Font.heavySystemFont(12); h.textColor = ink
  w.addSpacer(6)
  const l = w.addText('Sales this month'); l.font = Font.mediumSystemFont(11); l.textColor = sub
  const v = w.addText('\u20b9' + C.inr(Math.round(S.sales), 0)); v.font = Font.boldSystemFont(22); v.textColor = ink; v.minimumScaleFactor = 0.6
  w.addSpacer()
  const r = w.addText('To receive \u20b9' + C.inr(Math.round(B.recv), 0)); r.font = Font.mediumSystemFont(11); r.textColor = new Color('#0B9A57')
  if (votes) { const q = w.addText(votes + ' bill' + (votes > 1 ? 's' : '') + ' awaiting votes'); q.font = Font.mediumSystemFont(11); q.textColor = new Color('#DB8500') }
  Script.setWidget(w); Script.complete()
}

/* ================================================================
   RUN
   ================================================================ */
const BOOT = `window.__q=[];window.__take=function(){return window.__q.length?JSON.stringify(window.__q.splice(0,window.__q.length)):''};window.__plog=function(m){window.__q.push({id:0,action:'log',payload:{msg:String(m)}})};window.__plog('boot script running');window.__bootErr='';function __showErr(t){window.__plog('ERROR '+t);window.__bootErr=window.__bootErr||t;var d=document.getElementById('booterr');if(!d){d=document.createElement('div');d.id='booterr';d.style.cssText='position:fixed;left:12px;right:12px;bottom:40px;z-index:99;background:#E0383E;color:#fff;font:13px/1.4 -apple-system,sans-serif;padding:12px 14px;border-radius:14px;white-space:pre-wrap';document.body.appendChild(d)}d.textContent='BOOKS. error \u2014 send me this:\\n'+t}window.onerror=function(m,s,l,c){__showErr(m+' (line '+l+':'+c+')')};window.addEventListener('unhandledrejection',function(e){__showErr('Promise: '+(e.reason&&e.reason.message||e.reason))});`
const sleep = ms => new Promise(r => Timer.schedule(ms, false, r))

const withTimeout = (p, ms, label) => Promise.race([p, sleep(ms).then(() => { throw new Error(label + ' timed out after ' + ms + 'ms') })])
const PROBE = `JSON.stringify({ready:document.readyState,size:innerWidth+'x'+innerHeight,take:typeof window.__take,ui:!!document.querySelector('.tabs'),bootErr:window.__bootErr||'',bg:getComputedStyle(document.body).backgroundColor,text:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,100)})`

try {
  if (config.runsInWidget) {
    log('Running as widget'); await widget()
  } else {
    const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="color-scheme" content="light dark"><title>BOOKS.</title><style>${CSS}</style></head><body><div id="app"><main id="view"><div class="splash"><b>BOOKS.</b><span>Loading\u2026</span></div></main></div><script>${BOOT}</script><script>${CORE.toString()}</script><script>(${UI.toString()})()</script></body></html>`
    log('HTML built: ' + html.length + ' chars | CORE src ' + CORE.toString().length + ' | UI src ' + UI.toString().length + ' | starts: ' + UI.toString().slice(0, 30).replace(/\s+/g, ' '))
    try { fm.writeString(fm.joinPath(LOGDIR, 'page.html'), html); log('Saved page copy to logs/page.html') } catch (e) { logErr('save page.html', e) }
    const wv = new WebView()
    log('WebView created, loading HTML\u2026')
    try { await withTimeout(wv.loadHTML(html), 15000, 'loadHTML'); log('loadHTML finished') } catch (e) { logErr('loadHTML', e) }
    try { log('Probe before present:', await withTimeout(wv.evaluateJavaScript(PROBE, false), 5000, 'probe')) } catch (e) { logErr('probe before present', e) }
    let closed = false, polls = 0, pollErrs = 0, msgs = 0
    log('Presenting WebView fullscreen\u2026')
    wv.present(true).then(() => { closed = true; log('WebView closed by user after ' + polls + ' polls, ' + msgs + ' messages') }).catch(e => { closed = true; logErr('present', e) })
    await sleep(1200)
    try { log('Probe 1.2s after present:', await withTimeout(wv.evaluateJavaScript(PROBE, false), 5000, 'probe')) } catch (e) { logErr('probe after present', e) }
    let lastBeat = Date.now()
    while (!closed) {
      let raw = ''
      try { const t = Date.now(); raw = await withTimeout(wv.evaluateJavaScript('window.__take ? window.__take() : ""', false), 8000, 'poll'); polls++; if (Date.now() - t > 1000) log('Slow poll: ' + (Date.now() - t) + 'ms') }
      catch (e) { pollErrs++; if (pollErrs <= 5) logErr('poll #' + polls, e); raw = '' }
      if (Date.now() - lastBeat > 15000) { lastBeat = Date.now(); log('Heartbeat: ' + polls + ' polls, ' + msgs + ' messages, ' + pollErrs + ' poll errors') }
      if (!raw) { await sleep(110); continue }
      let reqs = []; try { reqs = JSON.parse(raw) } catch (e) { logErr('parse page message', e); continue }
      for (const req of reqs) {
        msgs++
        if (req.action === 'log') { await H_LOG.log(req.payload || {}); continue }
        const t = Date.now(); let res
        try { res = await (H[req.action] ? H[req.action](req.payload || {}) : { error: 'Unknown action ' + req.action }) } catch (e) { logErr('action ' + req.action, e); res = { error: String(e && e.message || e) } }
        const out = JSON.stringify(res || {})
        log('Action ' + req.action + ' -> ' + (res && res.error ? 'ERROR ' + res.error : 'ok') + ' (' + (Date.now() - t) + 'ms, ' + out.length + ' chars)')
        if (closed) break
        try { await withTimeout(wv.evaluateJavaScript(`window.__reply(${req.id}, ${out}); 0`, false), 8000, 'reply') } catch (e) { logErr('reply to ' + req.action, e) }
      }
    }
  }
} catch (e) { logErr('main', e) }
log('Script finished')
flushLog()
Script.complete()
