// Makes the preview pictures shown when a page is shared (1200x630).
// Run after adding or renaming a post: node og-images.js   (needs Edge or Chrome installed)
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { pathToFileURL } = require("url");

const browser = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((f) => fs.existsSync(f));
if (!browser) throw new Error("Edge or Chrome is needed to make the pictures.");

const img = (f) => pathToFileURL(path.join(__dirname, "src/static/img", f)).href;
const OUT = path.join(__dirname, "src/static/img/og");
fs.mkdirSync(OUT, { recursive: true });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ILLUS = { "Local SEO": "local", "AI search": "ai", Technical: "technical", Research: "content" };

const cards = [{ file: "default", title: "SEO for Google, Maps and AI search", pic: img("bishwajit.jpg"), photo: true }];
for (const f of fs.readdirSync(path.join(__dirname, "src/posts")).filter((f) => f.endsWith(".md"))) {
  const raw = fs.readFileSync(path.join(__dirname, "src/posts", f), "utf8");
  const get = (k) => (raw.match(new RegExp("^" + k + ":\\s*(.*)$", "m")) || [])[1]?.trim() || "";
  const tag = get("tags").split(",")[0].trim();
  cards.push({ file: f.replace(/\.md$/, ""), title: get("title"), tag, pic: img(`illus-${ILLUS[tag] || "content"}.svg`) });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
for (const c of cards) {
  const html = `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..800&display=block">
<style>
*{box-sizing:border-box;margin:0}html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;padding:64px 70px;background:radial-gradient(700px 480px at 92% 0%,rgba(110,150,240,.55),transparent 70%),radial-gradient(600px 400px at 0% 110%,rgba(90,120,190,.4),transparent 70%),#17213d;color:#fff;font-family:Figtree,Segoe UI,sans-serif}
.l{position:absolute;left:70px;top:64px;bottom:64px;width:${c.photo ? 600 : 570}px;display:flex;flex-direction:column}
.t{align-self:flex-start;padding:9px 22px;border-radius:99px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);font-size:25px;font-weight:600}
h1{margin:auto 0;font-size:${c.title.length > 46 ? 60 : 66}px;line-height:1.1;font-weight:750;letter-spacing:-.02em;text-wrap:balance}
.b{display:flex;align-items:center;gap:20px;font-size:30px;font-weight:700}.b small{display:block;font-size:23px;font-weight:400;color:#c9d3e6}
.b img{width:84px;height:84px;border-radius:50%;object-fit:cover;object-position:50% 15%;border:3px solid rgba(255,255,255,.85)}
.b i{flex:none;width:84px;height:84px;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:url("${img("bishwajit.jpg")}") 56% 14%/240%}
.p{position:absolute;right:70px;top:${c.photo ? 64 : 160}px;width:${c.photo ? 400 : 465}px;height:${c.photo ? 502 : 310}px;object-fit:cover;object-position:50% 20%;border-radius:36px;border:1px solid rgba(255,255,255,.4);box-shadow:0 30px 70px rgba(4,9,28,.5)}
</style><div class="l"><span class="t">${esc(c.tag || "SEO specialist")}</span><h1>${esc(c.title)}</h1>
<div class="b">${c.photo ? "" : `<i></i>`}<span>Bishwajit Roy<small>${c.photo ? "Technical, local and AI search" : "SEO notes"}</small></span></div></div><img class="p" src="${c.pic}">`;
  const page = path.join(tmp, c.file + ".html");
  const png = path.join(OUT, c.file + ".png");
  fs.writeFileSync(page, html);
  execFileSync(browser, ["--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--user-data-dir=" + path.join(tmp, "profile"), "--window-size=1200,630", "--virtual-time-budget=6000", "--screenshot=" + png, pathToFileURL(page).href], { stdio: "ignore", timeout: 60000 });
  const b = fs.readFileSync(png);
  console.log(c.file, b.readUInt32BE(16) + "x" + b.readUInt32BE(20), Math.round(b.length / 1024) + " KB");
}
try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }); } catch {}
