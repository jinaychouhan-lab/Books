.btn.ok-f{background:var(--pos);color:#fff}.btn.red-f{background:var(--neg);color:#fff}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 6px}.btns .btn{margin-bottom:6px}.btns.tight{margin-bottom:10px}.btns.tight .btn{padding:12px;font-size:14px}
.tb{display:flex;gap:8px;flex:none}.add2{width:38px;height:38px;border-radius:50%;border:0;background:var(--acc);color:#fff;display:grid;place-items:center;box-shadow:0 6px 16px color-mix(in srgb,var(--acc) 35%,transparent)}.add2:active{transform:scale(.94)}
.badge:empty{display:none}
.fab{position:fixed;right:18px;bottom:calc(env(safe-area-inset-bottom) + 78px);width:58px;height:58px;border-radius:20px;background:var(--acc);color:#fff;border:0;display:grid;place-items:center;box-shadow:0 10px 28px color-mix(in srgb,var(--acc) 38%,transparent);z-index:20}
.fab:active{transform:scale(.94)}
.tabs{position:fixed;left:0;right:0;bottom:0;display:flex;background:color-mix(in srgb,var(--card) 84%,transparent);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);border-top:1px solid var(--line);padding:6px 4px calc(env(safe-area-inset-bottom) + 6px);z-index:20}
.tabs button{flex:1;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.5px;font-weight:600;color:var(--mute);padding:4px 0;position:relative}
.tabs button.on{color:var(--ink)}
.badge{position:absolute;top:0;left:calc(50% + 6px);min-width:17px;height:17px;border-radius:99px;background:var(--neg);color:#fff;font-style:normal;font-size:10px;font-weight:700;display:grid;place-items:center;padding:0 4px}
.sw{position:fixed;inset:0;z-index:40;pointer-events:none}.sw.open{pointer-events:auto}
.bd{position:absolute;inset:0;background:rgba(0,0,0,.34);opacity:0;transition:opacity .28s}
.sheet{position:absolute;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top) + 12px);background:var(--bg);border-radius:22px 22px 0 0;transform:translateY(102%);transition:transform .34s cubic-bezier(.2,.85,.25,1);display:flex;flex-direction:column;max-width:720px;margin:0 auto}
.sw.sm .sheet{top:auto;max-height:82%}
.sw.open .bd{opacity:1}.sw.open .sheet{transform:none}
.grab{width:38px;height:5px;border-radius:9px;background:var(--line);margin:7px auto 0}
.sh{display:grid;grid-template-columns:80px 1fr 80px;align-items:center;padding:6px 8px 8px}.sh b{font-size:16px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sh button{border:0;background:none;color:var(--acc);font-weight:600;font-size:16px;padding:8px}.sh .hl{text-align:left}.sh .hr{text-align:right;font-weight:700}
.sb{overflow-y:auto;padding:6px 16px calc(env(safe-area-inset-bottom) + 28px);flex:1;-webkit-overflow-scrolling:touch}
.lbl{font-size:12px;color:var(--sub);font-weight:600;margin:0 2px 6px}.lbl.s3{margin-top:0}
label.f{display:block;font-size:12px;color:var(--sub);font-weight:600;margin-bottom:12px;padding-left:2px}
label.f input,label.f select,label.f textarea{display:block;width:100%;margin-top:6px;margin-left:-2px;border:0;background:var(--card);border-radius:13px;padding:13px 14px;font:16px -apple-system,system-ui,sans-serif;color:var(--ink);box-shadow:inset 0 0 0 1px var(--line);-webkit-appearance:none;appearance:none;resize:none;min-height:48px}
label.f input:focus,label.f textarea:focus,label.f select:focus{outline:none;box-shadow:inset 0 0 0 2px var(--acc)}
input.bigin{font-size:24px!important;font-weight:650;font-variant-numeric:tabular-nums}
.g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.pick{display:flex;justify-content:space-between;align-items:center;background:var(--card);border-radius:13px;padding:13px 14px;box-shadow:inset 0 0 0 1px var(--line);margin-bottom:14px;font-size:16px;min-height:50px;color:var(--mute)}.pick b{color:var(--ink);font-weight:600}
.line{background:var(--card);border-radius:16px;padding:12px 12px 4px;box-shadow:inset 0 0 0 1px var(--line);margin-bottom:10px}
.line .lt{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.line .lt b{font-size:15px}
.line label.f{margin-bottom:8px}.line label.f input,.line label.f select{background:var(--bg);box-shadow:none;padding:11px 10px;min-height:44px}
.ls{display:flex;justify-content:space-between;font-size:13px;color:var(--sub);padding:2px 2px 8px}.ls b{color:var(--ink)}
.ib{border:0;background:var(--fill);width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:var(--sub)}
.add{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;border:1.5px dashed var(--line);background:none;border-radius:16px;padding:14px;font-weight:650;color:var(--acc);margin-bottom:16px}
.lnk{border:0;background:none;color:var(--acc);font-weight:600;font-size:14px;padding:4px 2px 14px}.lnk2{color:var(--acc);font-size:14px}
.tot{padding:12px 16px}.kv{display:flex;justify-content:space-between;padding:5px 0;font-size:14px;color:var(--sub)}.kv b{color:var(--ink);font-weight:600}
.kv.big2{border-top:1px solid var(--line);margin-top:6px;padding-top:10px;font-size:17px;color:var(--ink);font-weight:650}.kv.big2 b{font-size:19px;font-weight:700}
.s2{font-size:13px;color:var(--sub);margin-top:6px}.s{color:var(--sub)}.t2{font-size:18px;font-weight:700}
.note{font-size:12.5px;color:var(--sub);margin:6px 4px 14px;display:flex;gap:6px;align-items:flex-start;line-height:1.45}.note svg{flex:none;margin-top:1px}.note.warn{color:var(--warn)}
.tg{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;position:relative}.tg span b{display:block;font-size:15px}.tg span em{font-style:normal;font-size:12.5px;color:var(--sub)}
.tg input{position:absolute;opacity:0;width:52px;height:32px;right:16px;margin:0;z-index:2}.tg i{flex:none;width:51px;height:31px;border-radius:99px;background:var(--fill);position:relative;transition:.2s}
.tg i::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.2);transition:.2s}
.tg input:checked+i{background:var(--pos)}.tg input:checked+i::after{transform:translateX(20px)}
.onb .tg{background:var(--card);border-radius:16px;padding:14px 16px}.onb .tg input{right:16px}
.radio{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--line);flex:none}.radio.on{box-shadow:inset 0 0 0 7px var(--acc)}
.photo{position:relative;background:var(--card);border-radius:16px;overflow:hidden;margin-bottom:14px;min-height:60px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px var(--line)}.photo img{display:block;width:100%;max-height:320px;object-fit:cover}.photo .x2{position:absolute;top:8px;right:8px}
.stmt .row .t{white-space:normal}
.me{display:flex;align-items:center;gap:14px}.me .av{margin:0}.me>div{flex:1}.me .lnk{padding:0}
.fabg{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 8px;padding:6px 0 10px}.fabg button{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;font-weight:600;text-align:center}
.fabg span{width:58px;height:58px;border-radius:19px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);display:grid;place-items:center;color:var(--acc)}
.steps p{margin-bottom:12px;font-size:15px;line-height:1.5}
.onb{padding:30px 4px}.onb .logo{font-size:15px;font-weight:800;letter-spacing:-.02em;margin-bottom:28px}.onb h1{margin-bottom:6px}.onb>.s{margin-bottom:24px}
.dlg{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.35);display:grid;place-items:center;padding:24px;opacity:0;transition:opacity .18s}.dlg.open{opacity:1}
.dc{background:var(--card);border-radius:22px;padding:20px;width:100%;max-width:330px;transform:scale(.96);transition:transform .18s}.dlg.open .dc{transform:none}
.dc b{font-size:17px;display:block}.dc p{color:var(--sub);font-size:14px;margin-top:6px}
.dc input{width:100%;margin-top:14px;border:0;background:var(--bg);border-radius:12px;padding:13px;font:17px -apple-system,system-ui,sans-serif;color:var(--ink);outline:none}
.db{display:flex;gap:10px;margin-top:18px}.db button{flex:1;border:0;border-radius:13px;padding:13px;font-weight:650;font-size:15px;background:var(--fill)}.db .acc{background:var(--acc);color:#fff}.db .neg{background:var(--neg);color:#fff}
#toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 96px);transform:translate(-50%,20px);background:var(--ink);color:var(--bg);padding:11px 18px;border-radius:99px;font-size:14px;font-weight:600;opacity:0;transition:.25s;z-index:90;pointer-events:none;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis}
#toast.on{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`

/* ================================================================
   FILES \u2014 folders, data, backups
   ================================================================ */
const C = CORE()
const PLATFORM = (() => { try { return Device.systemName() === 'Android' ? 'android' : 'ios' } catch (e) { return 'ios' } })()
const fm = (() => { try { const f = FileManager.iCloud(); f.documentsDirectory(); return f } catch (e) { return FileManager.local() } })()
const SHARED = (() => { try { return fm.bookmarkExists(APP) } catch (e) { return false } })()
const ROOT = SHARED ? fm.bookmarkedPath(APP) : fm.joinPath(fm.documentsDirectory(), APP)
const J = (...p) => p.reduce((a, b) => fm.joinPath(a, b), ROOT)
const PATH = { data: J('data', 'books.json'), xlsx: J('excel', 'BOOKS_Workbook.xlsx') }
for (const d of ['data', 'excel', 'invoices', 'statements', 'bills', 'backups', 'backups/daily', 'backups/manual']) { const p = J(...d.split('/')); if (!fm.fileExists(p)) fm.createDirectory(p, true) }
const ensureDir = p => { if (!fm.fileExists(p)) fm.createDirectory(p, true); return p }

/* ---------- RUN LOG: BOOKS/logs/latest-log.txt (+ one file per run) ---------- */
const LOGDIR = ensureDir(J('logs')), LOGS = [], T0 = Date.now()
const LOGFILE = fm.joinPath(LOGDIR, 'run ' + (() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + '.' + z(d.getMinutes()) + '.' + z(d.getSeconds()) })() + '.txt')
let logDirty = false
function flushLog() { if (!logDirty) return; logDirty = false; const t = LOGS.join('\n') + '\n'; try { fm.writeString(LOGFILE, t); fm.writeString(fm.joinPath(LOGDIR, 'latest-log.txt'), t) } catch (e) { console.error('log write failed: ' + e) } }
function log(...a) {
  const line = '+' + String(Date.now() - T0).padStart(6, ' ') + 'ms  ' + a.map(x => typeof x === 'string' ? x : (() => { try { return JSON.stringify(x) } catch (e) { return String(x) } })()).join(' ')
  LOGS.push(line); console.log(line); logDirty = true; flushLog()
}
const logErr = (where, e) => log('ERROR in ' + where + ': ' + (e && e.message || e) + (e && e.stack ? '\n        ' + String(e.stack).split('\n').slice(0, 6).join('\n        ') : ''))
try { const old = fm.listContents(LOGDIR).filter(f => f.startsWith('run ')).sort(); while (old.length > 15) fm.remove(fm.joinPath(LOGDIR, old.shift())) } catch (e) { }
log('BOOKS. v' + VERSION + ' starting')
try { log('Device:', Device.model(), Device.systemName(), Device.systemVersion(), '| dark mode:', Device.isUsingDarkAppearance(), '| screen:', Device.screenSize()) } catch (e) { logErr('device info', e) }
try { log('Run context: inApp=' + config.runsInApp + ' widget=' + config.runsInWidget + ' siri=' + config.runsWithSiri + ' homeScreen=' + config.runsFromHomeScreen) } catch (e) { }
log('Platform:', PLATFORM, '| storage:', SHARED ? 'SHARED bookmark "BOOKS"' : PLATFORM === 'android' ? 'device folder' : 'private iCloud/local', '| root:', ROOT)
log('Data file exists:', fm.fileExists(PATH.data))

async function dl(p) { try { if (fm.isFileStoredIniCloud(p) && !fm.isFileDownloaded(p)) await fm.downloadFileFromiCloud(p) } catch (e) { } }
async function readJSON(p) { if (!fm.fileExists(p)) return null; await dl(p); try { return JSON.parse(fm.readString(p)) } catch (e) { return null } }
function blank() {
  const o = { v: 1, biz: { name: '', tax: true, prefix: 'INV', state: '', cats: ['Rent', 'Salaries', 'Transport', 'Utilities', 'Packaging', 'Marketing', 'Repairs', 'Office', 'Misc'], u: 0 }, rules: { mode: 'majority', autoYes: true, u: 0 } }
  for (const k of C.COLS) o[k] = []; return o
}
function normalise(d) { const b = blank(); d = d || b; for (const k of C.COLS) if (!Array.isArray(d[k])) d[k] = []; if (!d.biz) d.biz = b.biz; if (!d.rules) d.rules = b.rules; return d }
let CUR = null
async function loadData() { CUR = normalise(await readJSON(PATH.data)); return CUR }
const H_LOG = { async log({ msg }) { log('PAGE: ' + msg); return {} } }
async function saveData(mine) {
  const t = Date.now()
  const disk = normalise(await readJSON(PATH.data))
  const merged = normalise(C.merge(disk, mine)); merged.savedAt = Date.now(); merged.v = 1
  fm.writeString(PATH.data, JSON.stringify(merged)); CUR = merged
  try { dailyBackup() } catch (e) { }
  try { writeWorkbook(merged) } catch (e) { logErr('workbook', e) }
  log('save done in ' + (Date.now() - t) + 'ms | records:', C.COLS.map(k => k + '=' + merged[k].length).join(' '))
  return merged
}
const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes()) }
function dailyBackup() {
  if (!fm.fileExists(PATH.data)) return
  const dir = J('backups', 'daily'), p = fm.joinPath(dir, C.today() + '.json')
  if (!fm.fileExists(p)) fm.writeString(p, JSON.stringify(CUR))
  const list = fm.listContents(dir).filter(f => f.endsWith('.json')).sort()
  while (list.length > 30) fm.remove(fm.joinPath(dir, list.shift()))
}
function listBackups() {
  const out = []
  for (const kind of ['manual', 'daily']) { const dir = J('backups', kind); for (const f of fm.listContents(dir)) if (f.endsWith('.json')) out.push({ kind, name: f }) }
  return out.sort((a, b) => a.name < b.name ? 1 : -1)
}
const safeName = s => String(s).replace(/[\/\\:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim()

/* ================================================================
   PDF \u2014 tiny PDF writer (Helvetica, A4)
   ================================================================ */
const HELV = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584]
const HELVB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584]
function pdfSafe(s) {
  s = String(s == null ? '' : s).replace(/\u20b9\s?/g, 'Rs. ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014\u2212]/g, '-').replace(/\u2022/g, '\u00b7').replace(/\u00a0/g, ' ').replace(/\u2026/g, '...')
  let o = ''; for (const ch of s) { const c = ch.codePointAt(0); o += (c >= 32 && c <= 126) || (c >= 160 && c <= 255) ? ch : c === 9 || c === 10 ? ' ' : '?' }
  return o
}
class PDF {
  constructor() { this.W = 595.28; this.H = 841.89; this.pages = []; this.add() }
  add() { this.c = []; this.pages.push(this.c) }
  col(c) { return c.map(v => (+v).toFixed(3)).join(' ') }
  tw(s, size, b) { const T = b ? HELVB : HELV; let w = 0; for (const ch of pdfSafe(s)) { const k = ch.charCodeAt(0); w += k >= 32 && k <= 126 ? T[k - 32] : 556 } return w * size / 1000 }
  fit(s, max, size, b) { s = pdfSafe(s); if (this.tw(s, size, b) <= max) return s; while (s.length > 1 && this.tw(s + '...', size, b) > max) s = s.slice(0, -1); return s + '...' }
  wrap(s, max, size, b) {
    const out = []
    for (const raw of String(s == null ? '' : s).replace(/\r/g, '').split('\n')) {
      const para = pdfSafe(raw); let line = ''
      for (const w of para.split(/\s+/).filter(Boolean)) {
        const t = line ? line + ' ' + w : w
        if (this.tw(t, size, b) <= max) line = t; else { if (line) out.push(line); line = this.tw(w, size, b) > max ? this.fit(w, max, size, b) : w }
      }
      if (line) out.push(line)
    }
    return out
  }
  text(x, y, s, o) {
    o = o || {}; const size = o.size || 9, b = !!o.bold
    s = o.max ? this.fit(s, o.max, size, b) : pdfSafe(s)
    const w = this.tw(s, size, b); if (o.align === 'right') x -= w; else if (o.align === 'center') x -= w / 2
    const e = s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
    this.c.push(`BT /${b ? 'F2' : 'F1'} ${size} Tf ${this.col(o.color || [0.05, 0.05, 0.06])} rg ${x.toFixed(2)} ${(this.H - y).toFixed(2)} Td (${e}) Tj ET`)
  }
  line(x1, y1, x2, y2, o) { o = o || {}; this.c.push(`${o.w || 0.6} w ${this.col(o.color || [0.88, 0.89, 0.9])} RG ${x1.toFixed(2)} ${(this.H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.H - y2).toFixed(2)} l S`) }
  rect(x, y, w, h, fill) { this.c.push(`${this.col(fill)} rg ${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`) }
  build(title) {
    const objs = [], add = s => { objs.push(s); return objs.length }
    add('<< /Type /Catalog /Pages 2 0 R >>'); add('')
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
    const info = add(`<< /Title (${pdfSafe(title || '').replace(/[()\\]/g, '')}) /Producer (BOOKS.) >>`)
    const kids = []
    for (const p of this.pages) {
      const st = p.join('\n'), cid = add(`<< /Length ${st.length} >>\nstream\n${st}\nendstream`)
      kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cid} 0 R >>`) + ' 0 R')
    }
    objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`
    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const offs = []
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n` })
    const x = out.length
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF\n`
    const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255
    return bytes
  }
}
const INK = [0.05, 0.05, 0.06], SUB = [0.42, 0.44, 0.47], MUTE = [0.62, 0.64, 0.67], ACC = [0.114, 0.302, 1], BAND = [0.955, 0.96, 0.968]
const Rs = n => 'Rs. ' + C.inr(n)

function pdfHeader(pdf, D, rightTitle, rightLines) {
  const b = D.biz || {}, L = 40, R = 555
  pdf.rect(0, 0, pdf.W, 5, ACC)
  let y = 56
  pdf.text(L, y, b.name || 'Your business', { size: 18, bold: true, max: 300 }); y += 16
  for (const ln of pdf.wrap(b.address || '', 280, 9)) { pdf.text(L, y, ln, { color: SUB }); y += 12 }
  const contact = [b.phone, b.email].filter(Boolean).join('   '); if (contact) { pdf.text(L, y, contact, { color: SUB }); y += 12 }
  if (b.gstin) { pdf.text(L, y, 'GSTIN  ' + b.gstin, { color: SUB }); y += 12 }
  pdf.text(R, 56, rightTitle, { size: 13, bold: true, align: 'right', color: ACC })
  let ry = 74; for (const [t, bold] of rightLines) { pdf.text(R, ry, t, { size: bold ? 10 : 9, bold, align: 'right', color: bold ? INK : SUB }); ry += 13 }
  y = Math.max(y, ry) + 8; pdf.line(L, y, R, y); return y
}
function pdfFooter(pdf, D) {
  const n = pdf.pages.length
  pdf.pages.forEach((p, i) => { pdf.c = p; pdf.text(297.6, 818, 'Generated with BOOKS.' + (n > 1 ? '   |   Page ' + (i + 1) + ' of ' + n : ''), { size: 7, color: MUTE, align: 'center' }) })
}

function invoicePDF(D, inv) {
  const st = C.invStatus(D, inv), T = st.T, p = T.party || {}, b = D.biz || {}, tax = b.tax !== false
  const pdf = new PDF(), L = 40, R = 555
  let y = pdfHeader(pdf, D, tax ? 'TAX INVOICE' : 'INVOICE', [[inv.no, true], ['Date  ' + C.dfmt(inv.date), false]].concat(inv.due ? [['Due  ' + C.dfmt(inv.due), false]] : []))
  y += 22
  pdf.text(L, y, 'BILL TO', { size: 7.5, bold: true, color: SUB }); pdf.text(R, y, st.due ? 'BALANCE DUE' : 'PAID IN FULL', { size: 7.5, bold: true, color: SUB, align: 'right' })
  y += 15; pdf.text(L, y, p.name || '-', { size: 11, bold: true, max: 300 }); pdf.text(R, y + 3, Rs(st.due ? st.due : st.total), { size: 17, bold: true, align: 'right', color: st.due ? INK : [0.04, 0.6, 0.34] })
  y += 13
  for (const ln of pdf.wrap(p.address || '', 280, 9)) { pdf.text(L, y, ln, { color: SUB }); y += 12 }
  const pc = [p.phone, p.gstin ? 'GSTIN ' + p.gstin : ''].filter(Boolean).join('   '); if (pc) { pdf.text(L, y, pc, { color: SUB }); y += 12 }
  if (tax && (p.state || b.state)) { pdf.text(L, y, 'Place of supply: ' + (p.state || b.state), { color: SUB }); y += 12 }
  y += 14
  const X = { n: L + 8, item: L + 26, hsn: 318, qty: 390, rate: 452, gst: 494, amt: R - 8 }
  const thead = () => {
    pdf.rect(L, y, R - L, 22, BAND)
    const o = { size: 7.5, bold: true, color: SUB }; const yy = y + 14
    pdf.text(X.n, yy, '#', o); pdf.text(X.item, yy, 'ITEM', o); pdf.text(X.hsn, yy, tax ? 'HSN' : '', o)
    pdf.text(X.qty, yy, 'QTY', Object.assign({ align: 'right' }, o)); pdf.text(X.rate, yy, 'RATE', Object.assign({ align: 'right' }, o))
    if (tax) pdf.text(X.gst, yy, 'GST', Object.assign({ align: 'right' }, o)); pdf.text(X.amt, yy, 'AMOUNT', Object.assign({ align: 'right' }, o)); y += 22
  }
  thead()
  T.lines.forEach((l, i) => {
    const nm = pdf.wrap(l.name || '', tax ? 280 : 340, 9.5); const h = 12 * nm.length + 12
    if (y + h > 760) { pdf.add(); y = 50; thead() }
    const yy = y + 16
    pdf.text(X.n, yy, String(i + 1), { color: SUB }); nm.forEach((t, k) => pdf.text(X.item, yy + k * 12, t, { size: 9.5 }))
    if (tax) pdf.text(X.hsn, yy, l.hsn || '', { color: SUB })
    pdf.text(X.qty, yy, C.r2(l.qty) + (l.unit ? ' ' + l.unit : ''), { align: 'right' }); pdf.text(X.rate, yy, C.inr(l.rate), { align: 'right' })
    if (tax) pdf.text(X.gst, yy, C.num(l.gst) + '%', { align: 'right', color: SUB }); pdf.text(X.amt, yy, C.inr(l.amt), { align: 'right', bold: true })
    y += h; pdf.line(L, y, R, y)
  })
  if (y > 610) { pdf.add(); y = 50 }
  y += 18
  const tx = 360, rows = [['Subtotal', C.inr(T.sub)]]
  if (T.disc) rows.push(['Discount', '- ' + C.inr(T.disc)])
  if (T.disc && T.tax) rows.push(['Taxable value', C.inr(T.taxable)])
  if (T.tax) { if (T.inter) rows.push(['IGST', C.inr(T.igst)]); else { rows.push(['CGST', C.inr(T.cgst)]); rows.push(['SGST', C.inr(T.sgst)]) } }
  if (T.roundOff) rows.push(['Round off', (T.roundOff > 0 ? '+ ' : '- ') + C.inr(Math.abs(T.roundOff))])
  const ty0 = y
  rows.forEach(([k, v]) => { pdf.text(tx, y, k, { color: SUB }); pdf.text(R - 8, y, v, { align: 'right' }); y += 15 })
  pdf.line(tx, y - 5, R, y - 5); y += 10
  pdf.text(tx, y, 'Total', { size: 11, bold: true }); pdf.text(R - 8, y, Rs(T.total), { size: 12, bold: true, align: 'right' }); y += 16
  if (st.paid) { pdf.text(tx, y, 'Paid', { color: SUB }); pdf.text(R - 8, y, '- ' + C.inr(st.paid), { align: 'right' }); y += 14; pdf.text(tx, y, 'Balance due', { bold: true }); pdf.text(R - 8, y, Rs(st.due), { bold: true, align: 'right' }); y += 14 }
  let ly = ty0
  pdf.text(L, ly, 'AMOUNT IN WORDS', { size: 7.5, bold: true, color: SUB }); ly += 13
  for (const ln of pdf.wrap(C.words(T.total), 290, 9)) { pdf.text(L, ly, ln); ly += 12 }
  if (b.bank || b.upi) {
    ly += 12; pdf.text(L, ly, 'PAYMENT DETAILS', { size: 7.5, bold: true, color: SUB }); ly += 13
    for (const ln of pdf.wrap(b.bank || '', 290, 9)) { pdf.text(L, ly, ln); ly += 12 }
    if (b.upi) { pdf.text(L, ly, 'UPI: ' + b.upi); ly += 12 }
  }
  y = Math.max(y, ly) + 20
  const terms = pdf.wrap(b.terms || '', 300, 8)
  if (inv.notes || terms.length) {
    if (y > 720) { pdf.add(); y = 60 }
    if (inv.notes) { pdf.text(L, y, 'NOTES', { size: 7.5, bold: true, color: SUB }); y += 12; for (const ln of pdf.wrap(inv.notes, 300, 8.5)) { pdf.text(L, y, ln, { size: 8.5 }); y += 11 } y += 8 }
    if (terms.length) { pdf.text(L, y, 'TERMS', { size: 7.5, bold: true, color: SUB }); y += 12; for (const ln of terms) { pdf.text(L, y, ln, { size: 8, color: SUB }); y += 11 } }
  }
  const sy = Math.max(y + 30, 740)
  if (sy < 800) { pdf.text(R, sy, 'For ' + (b.name || ''), { bold: true, align: 'right', max: 220 }); pdf.line(R - 150, sy + 34, R, sy + 34, { color: MUTE }); pdf.text(R, sy + 46, 'Authorised signatory', { size: 8, color: SUB, align: 'right' }) }
  pdfFooter(pdf, D)
  return pdf.build(inv.no)
}

function statementPDF(D, pid, from, to) {
  const p = C.byId(D, 'parties', pid) || {}, Lg = C.partyLedger(D, pid, from, to)
  const pdf = new PDF(), L = 40, R = 555
  const period = from ? C.dfmt(from) + ' - ' + C.dfmt(to) : 'All time to ' + C.dfmt(C.today())
  let y = pdfHeader(pdf, D, 'STATEMENT OF ACCOUNT', [[period, true], ['Issued ' + C.dfmt(C.today()), false]])
  y += 22
  pdf.text(L, y, 'ACCOUNT', { size: 7.5, bold: true, color: SUB }); pdf.text(R, y, Lg.closing > 0 ? 'AMOUNT RECEIVABLE' : Lg.closing < 0 ? 'AMOUNT PAYABLE' : 'BALANCE', { size: 7.5, bold: true, color: SUB, align: 'right' })
  y += 15; pdf.text(L, y, p.name || '-', { size: 11, bold: true }); pdf.text(R, y + 3, Rs(Math.abs(Lg.closing)), { size: 17, bold: true, align: 'right' }); y += 13
  const pc = [p.phone, p.gstin ? 'GSTIN ' + p.gstin : ''].filter(Boolean).join('   '); if (pc) { pdf.text(L, y, pc, { color: SUB }); y += 12 }
  y += 16
  const X = { d: L + 8, t: L + 78, dr: 380, cr: 460, bal: R - 8 }
  const thead = () => {
    pdf.rect(L, y, R - L, 22, BAND); const o = { size: 7.5, bold: true, color: SUB }, yy = y + 14
    pdf.text(X.d, yy, 'DATE', o); pdf.text(X.t, yy, 'PARTICULARS', o); pdf.text(X.dr, yy, 'DEBIT', Object.assign({ align: 'right' }, o)); pdf.text(X.cr, yy, 'CREDIT', Object.assign({ align: 'right' }, o)); pdf.text(X.bal, yy, 'BALANCE', Object.assign({ align: 'right' }, o)); y += 22
  }
  const bal = v => C.inr(Math.abs(v)) + (v > 0 ? ' Dr' : v < 0 ? ' Cr' : '')
  thead()
  const line = (d, t, dr, cr, b, bold) => {
    const tl = pdf.wrap(t, 220, 9); const h = 12 * Math.max(1, tl.length) + 10
    if (y + h > 770) { pdf.add(); y = 50; thead() }
    const yy = y + 15, o = { bold }
    pdf.text(X.d, yy, d, { color: SUB }); (tl.length ? tl : ['']).forEach((s, k) => pdf.text(X.t, yy + k * 12, s, o))
    pdf.text(X.dr, yy, dr ? C.inr(dr) : '', Object.assign({ align: 'right' }, o)); pdf.text(X.cr, yy, cr ? C.inr(cr) : '', Object.assign({ align: 'right' }, o)); pdf.text(X.bal, yy, bal(b), Object.assign({ align: 'right' }, o))
    y += h; pdf.line(L, y, R, y)
  }
  line(from ? C.dfmt(from) : '', 'Opening balance', 0, 0, Lg.opening, false)
  for (const r of Lg.rows) line(C.dfmt(r.date), r.text, r.dr, r.cr, r.bal, false)
  line('', 'Closing balance', Lg.tdr, Lg.tcr, Lg.closing, true)
  y += 24; if (y > 760) { pdf.add(); y = 60 }
  pdf.text(L, y, Lg.closing > 0 ? 'Please arrange payment of ' + Rs(Lg.closing) + '.' : Lg.closing < 0 ? 'We owe you ' + Rs(-Lg.closing) + '.' : 'Your account is fully settled. Thank you!', { color: SUB })
  if ((D.biz || {}).upi && Lg.closing > 0) pdf.text(L, y + 14, 'UPI: ' + D.biz.upi, { color: SUB })
  pdfFooter(pdf, D)
  return pdf.build('Statement ' + (p.name || ''))
}

/* ================================================================
   XLSX \u2014 real Excel workbook (zip + SpreadsheetML), no libraries
   ================================================================ */
function utf8(s) {
  const out = []
  for (const ch of String(s)) {
    const c = ch.codePointAt(0)
    if (c < 0x80) out.push(c); else if (c < 0x800) out.push(0xC0 | c >> 6, 0x80 | c & 63)
    else if (c < 0x10000) out.push(0xE0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63)
    else out.push(0xF0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63)
  }
  return Uint8Array.from(out)
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 }
function zip(files) {
  const u16 = v => [v & 255, v >> 8 & 255], u32 = v => [v & 255, v >>> 8 & 255, v >>> 16 & 255, v >>> 24 & 255]
  const d = new Date(), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)
  const parts = [], cen = []; let off = 0
  for (const f of files) {
    const nm = utf8(f.name), crc = crc32(f.data), sz = f.data.length
    const h = Uint8Array.from([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(tm), ...u16(dt), ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0), ...nm])
    parts.push(h, f.data)
    cen.push(Uint8Array.from([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(tm), ...u16(dt), ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off), ...nm]))
    off += h.length + sz
  }
  const cdLen = cen.reduce((a, c) => a + c.length, 0)
  const end = Uint8Array.from([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdLen), ...u32(off), ...u16(0)])
