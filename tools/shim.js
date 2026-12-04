/* BOOKS. for Android — Scriptable API shim.
   Runs the unchanged BOOKS.js inside an Android WebView by providing the
   Scriptable objects it expects (FileManager, Data, Keychain, WebView, ...)
   on top of the native bridge `window.Native` (see MainActivity.java). */
(function () {
  'use strict'
  const N = window.Native
  const MIME = { pdf: 'application/pdf', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', json: 'application/json', txt: 'text/plain', html: 'text/html' }
  const mimeOf = p => MIME[String(p).split('.').pop().toLowerCase()] || 'application/octet-stream'
  const cbs = {}; let cbn = 0
  window.__nativeCb = (id, val) => { const f = cbs[id]; delete cbs[id]; if (f) f(val) }
  const nativeAsync = (method, ...args) => new Promise(r => { const id = 'cb' + (++cbn); cbs[id] = r; N[method](id, ...args) })

  class Data {
    constructor(b64) { this.b64 = b64 || '' }
    static fromBase64String(s) { return new Data(s) }
    static fromString(s) { return new Data(btoa(unescape(encodeURIComponent(s)))) }
    static fromJPEG(img) { return new Data(img.b64) }
    static fromPNG(img) { return new Data(img.b64) }
    toBase64String() { return this.b64 }
    toRawString() { return decodeURIComponent(escape(atob(this.b64))) }
  }
  const image = (b64, path) => ({ b64, path: path || '', size: { width: 1600, height: 1200 } })

  const FM = {
    documentsDirectory: () => N.docsDir(),
    joinPath: (a, b) => String(a).replace(/\/+$/, '') + '/' + String(b).replace(/^\/+/, ''),
    fileExists: p => N.exists(p),
    isDirectory: p => N.isDir(p),
    createDirectory: p => N.mkdirs(p),
    readString: p => { const t = N.readText(p); return t == null ? null : t },
    writeString: (p, s) => { if (!N.writeText(p, String(s))) throw new Error('Could not write ' + p) },
    write: (p, d) => { if (!N.writeB64(p, d.b64)) throw new Error('Could not write ' + p) },
    read: p => new Data(N.readB64(p) || ''),
    readImage: p => { const b = N.readB64(p); return b ? image(b, p) : null },
    listContents: p => { try { return JSON.parse(N.list(p)) } catch (e) { return [] } },
    remove: p => N.remove(p),
    fileName: (p, ext) => { const n = String(p).split('/').pop(); return ext ? n : n.replace(/\.[^.]+$/, '') },
    bookmarkExists: () => false, bookmarkedPath: () => null,
    isFileStoredIniCloud: () => false, isFileDownloaded: () => true, downloadFileFromiCloud: async () => { }
  }

  const info = (() => { try { return JSON.parse(N.deviceInfo()) } catch (e) { return {} } })()
  Object.assign(window, {
    Data,
    FileManager: { iCloud: () => { throw new Error('No iCloud on Android') }, local: () => FM },
    Keychain: { contains: k => N.prefGet(k) != null, get: k => { const v = N.prefGet(k); if (v == null) throw new Error('Missing ' + k); return v }, set: (k, v) => N.prefSet(k, String(v)), remove: k => N.prefRemove(k) },
    QuickLook: { present: async x => { if (typeof x === 'string') N.shareFile(x, mimeOf(x)); else if (x && x.path) N.openFile(x.path, mimeOf(x.path)) } },
    ShareSheet: { present: async items => { for (const it of items || []) if (typeof it === 'string') { N.shareText(it); return } } },
    Safari: { open: url => { url = String(url); if (url.startsWith('shareddocuments://')) N.openFolder(decodeURI(url.slice('shareddocuments://'.length))); else N.openUrl(url) } },
    Photos: {
      fromLibrary: async () => { const b = await nativeAsync('pickImage'); if (!b) throw new Error('cancelled'); return image(b) },
      fromCamera: async () => { const b = await nativeAsync('takePhoto'); if (!b) throw new Error('cancelled'); return image(b) }
    },
    DrawContext: class { drawImageInRect(img) { this.img = img } getImage() { return this.img } },
    Size: class { constructor(w, h) { this.width = w; this.height = h } },
    Rect: class { constructor(x, y, w, h) { Object.assign(this, { x, y, width: w, height: h }) } },
    Device: {
      model: () => info.model || 'Android', systemName: () => 'Android', systemVersion: () => String(info.release || ''),
      isUsingDarkAppearance: () => !!info.dark, screenSize: () => ({ width: info.w || innerWidth, height: info.h || innerHeight })
    },
    config: { runsInWidget: false, runsInApp: true, runsWithSiri: false, runsFromHomeScreen: true },
    Script: { complete() { }, setWidget() { }, name: () => 'BOOKS' },
    Timer: { schedule: (ms, repeats, cb) => repeats ? setInterval(cb, ms) : setTimeout(cb, ms) },
    WebView: class {
      async loadHTML(html) {
        const f = document.createElement('iframe')
        f.id = 'appframe'; f.title = 'BOOKS.'
        document.body.appendChild(f); this.f = f; window.__frame = f
        await new Promise(r => { f.onload = r; f.srcdoc = html })
      }
      present() { return new Promise(() => { }) }
      async evaluateJavaScript(js) { return this.f.contentWindow.eval(js) }
    }
  })

  /* Android back button: close dialog → close sheet → go Home → leave app */
  window.__back = () => {
    const d = window.__frame && window.__frame.contentDocument; if (!d) return 'exit'
    const dlg = d.querySelector('.dlg.open [data-x="0"]') || d.querySelector('.dlg.open [data-x="1"]'); if (dlg) { dlg.click(); return 'h' }
    const sheets = d.querySelectorAll('.sw.open'); if (sheets.length) { sheets[sheets.length - 1].querySelector('.hl').click(); return 'h' }
    const home = d.querySelector('#t-home'); if (home && !home.classList.contains('on') && !d.body.classList.contains('gate')) { home.click(); return 'h' }
    return 'exit'
  }

  /* First launch: choose where the BOOKS folder lives */
  const gate = document.getElementById('gate')
  function showGate(reason) {
    gate.innerHTML = `<div class="g"><div class="logo">BOOKS.</div><h1>Where should BOOKS keep your data?</h1>
      <p>${reason || 'Everything is saved as files you own: data, Excel workbook, invoice PDFs and backups.'}</p>
      <button class="opt rec" id="g-pub"><b>Documents › BOOKS</b><span>Recommended. Visible in your Files app, easy to back up or sync with partners. Android will ask you to allow file access.</span></button>
      <button class="opt" id="g-priv"><b>Private app storage</b><span>No permission needed. Files are only reachable from inside the app and are removed if you uninstall.</span></button></div>`
    gate.style.display = 'block'
    document.getElementById('g-pub').onclick = () => { N.setStorageMode('public'); if (N.hasPublicAccess()) start(); else { window.__waitingAccess = true; N.requestPublicAccess() } }
    document.getElementById('g-priv').onclick = () => { N.setStorageMode('private'); start() }
  }
  window.__onResume = () => { if (window.__waitingAccess && N.hasPublicAccess()) { window.__waitingAccess = false; start() } }
  let started = false
  function start() {
    if (started) return; started = true
    gate.style.display = 'none'
    window.__runBooks().catch(e => { document.body.insertAdjacentHTML('beforeend', '<pre class="err">BOOKS. could not start:\n' + (e && e.stack || e) + '</pre>') })
  }
  window.addEventListener('DOMContentLoaded', () => {
    const mode = N.storageMode()
    if (!mode) showGate()
    else if (mode === 'public' && !N.hasPublicAccess()) { window.__waitingAccess = true; showGate('File access for Documents › BOOKS was turned off. Allow it again to open your books, or switch to private storage.') }
    else start()
  })
})()
