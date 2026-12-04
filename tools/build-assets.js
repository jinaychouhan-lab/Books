// Joins src/BOOKS-*.js into dist/BOOKS.js (the iPhone/Scriptable script) and bundles it into the Android app.
// Run: node tools/build-assets.js   (GitHub Actions runs this before every build)
const fs = require('fs'), path = require('path')
const root = path.join(__dirname, '..'), srcDir = path.join(root, 'src')
const parts = fs.readdirSync(srcDir).filter(f => /^BOOKS-\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)))
const books = parts.map(f => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('')
fs.mkdirSync(path.join(root, 'dist'), { recursive: true })
fs.writeFileSync(path.join(root, 'dist', 'BOOKS.js'), books)
const shim = fs.readFileSync(path.join(__dirname, 'shim.js'), 'utf8')
const safe = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')
const html = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="color-scheme" content="light dark"><title>BOOKS.</title>
<style>
html,body{margin:0;height:100%;background:#F3F4F6;color:#0B0C0E;font:15px/1.45 system-ui,-apple-system,Roboto,sans-serif}
@media (prefers-color-scheme:dark){html,body{background:#000;color:#F4F5F7}.opt{background:#131416!important;border-color:#232528!important}.g p,.opt span{color:#989DA6!important}}
#appframe{position:fixed;inset:0;width:100%;height:100%;border:0;display:block}
#gate{display:none;position:fixed;inset:0;overflow:auto;z-index:5}
.g{max-width:520px;margin:0 auto;padding:44px 20px}.logo{font-weight:800;font-size:15px;margin-bottom:28px}
.g h1{font-size:28px;line-height:1.1;letter-spacing:-.02em;margin:0 0 10px}.g p{color:#6B7079;margin:0 0 24px}
.opt{display:block;width:100%;text-align:left;background:#fff;border:1px solid #E8E9EC;border-radius:18px;padding:16px;margin-bottom:12px;font:inherit;color:inherit}
.opt b{display:block;font-size:16px;margin-bottom:4px}.opt span{color:#6B7079;font-size:13.5px}.opt.rec{border:2px solid #1D4DFF}
.err{position:fixed;left:12px;right:12px;bottom:24px;background:#E0383E;color:#fff;padding:12px;border-radius:14px;white-space:pre-wrap;font-size:12px;z-index:9}
</style></head><body><div id="gate"></div>
<script>${safe(shim)}</script>
<script>window.__runBooks = async function () {
${safe(books)}
}</script>
</body></html>`
const out = path.join(root, 'app', 'src', 'main', 'assets', 'index.html')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, html)
console.log('Joined ' + parts.length + ' parts -> dist/BOOKS.js (' + Math.round(books.length / 1024) + ' KB); wrote app/src/main/assets/index.html')
