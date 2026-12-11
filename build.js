// Tiny static site builder. No dependencies. Run: node build.js
// src/pages/*.html  -> dist/<name>/index.html (index.html -> dist/index.html)
// src/posts/*.md    -> dist/blog/<slug>/index.html + dist/blog/index.html
const fs = require("fs");
const path = require("path");

const SITE = {
  name: "Bishwajit Roy",
  // TODO: replace with your real domain before launch (used for canonical URLs and sitemap)
  url: process.env.SITE_URL || "https://bishwajitroy.com",
  linkedin: "https://www.linkedin.com/in/bishwajit-roy/",
};

const SRC = path.join(__dirname, "src");
const DIST = path.join(__dirname, "dist");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function frontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  m[1].split(/\r?\n/).forEach((line) => {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  });
  return { meta, body: m[2] };
}

// Minimal markdown: headings, paragraphs, lists, bold/italic/code/links, blockquote, hr, fenced code
function inline(t) {
  return esc(t)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}
function markdown(md) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++;
      out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>");
    } else if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(l)) {
      const m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
      out.push(`<figure class="post-fig"><img src="${m[2]}" alt="${esc(m[1])}" width="2000" height="1125" loading="lazy"></figure>`);
      i++;
    } else if (/^#{2,4}\s/.test(l)) {
      const n = l.match(/^#+/)[0].length;
      out.push(`<h${n}>${inline(l.replace(/^#+\s/, ""))}</h${n}>`);
      i++;
    } else if (/^[-*]\s/.test(l)) {
      const items = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i])) items.push("<li>" + inline(lines[i++].replace(/^[-*]\s/, "")) + "</li>");
      out.push("<ul>" + items.join("") + "</ul>");
    } else if (/^\d+\.\s/.test(l)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) items.push("<li>" + inline(lines[i++].replace(/^\d+\.\s/, "")) + "</li>");
      out.push("<ol>" + items.join("") + "</ol>");
    } else if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
      out.push("<blockquote><p>" + inline(q.join(" ")) + "</p></blockquote>");
    } else if (/^---+$/.test(l)) {
      out.push("<hr>");
      i++;
    } else if (l.trim() === "") {
      i++;
    } else {
      const p = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^(#{2,4}\s|[-*]\s|\d+\.\s|>\s?|```|---+$|!\[)/.test(lines[i])) p.push(lines[i++]);
      out.push("<p>" + inline(p.join(" ")) + "</p>");
    }
  }
  return out.join("\n");
}

const FOR = [
  ["/for/local-businesses/", "Local businesses"],
  ["/for/ecommerce/", "E-commerce"],
  ["/for/agencies/", "Agencies"],
];
const NAV = [
  ["/services/", "Services"],
  ["/pricing/", "Pricing"],
  ["/about/", "About"],
  ["/blog/", "Blog"],
  ["/tools/", "Free tools"],
  ["/contact/", "Contact"],
];

function layout({ title, description, urlPath, body, bodyClass = "", jsonld = "", ogType = "website" }) {
  const full = title === SITE.name ? title : `${title} | ${SITE.name}`;
  const canonical = SITE.url + urlPath;
  // Picture shown when the page is shared. Made by og-images.js; posts without one use the default.
  const postSlug = (urlPath.match(/^\/blog\/([^/]+)\/$/) || [])[1];
  const ogName = postSlug && fs.existsSync(path.join(SRC, "static/img/og", postSlug + ".png")) ? postSlug : "default";
  const ogImage = `${SITE.url}/img/og/${ogName}.png`;
  const nav =
    NAV.filter(([href]) => href !== "/contact/")
      .map(([href, label]) => `<a href="${href}"${urlPath.startsWith(href) ? ' aria-current="page"' : ""}>${label}</a>`)
      .join("") + `<a class="btn" href="/contact/">Let's talk &nearr;</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogName === "default" ? SITE.name + ", SEO specialist" : title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..800;1,400..700&display=swap">
<link rel="stylesheet" href="/css/style.css">
<link rel="stylesheet" href="/css/extra.css">
<link rel="stylesheet" href="/css/extra2.css">
<link rel="stylesheet" href="/css/inner.css">
<link rel="stylesheet" href="/css/theme.css">
<link rel="stylesheet" href="/css/compact.css">
<link rel="stylesheet" href="/css/media.css">
<link rel="stylesheet" href="/css/bold.css">
<link rel="stylesheet" href="/css/editorial.css">
<link rel="stylesheet" href="/css/serp.css">
<link rel="stylesheet" href="/css/serp2.css">
<link rel="stylesheet" href="/css/hx.css">
<link rel="stylesheet" href="/css/ap.css">
<link rel="stylesheet" href="/css/pro.css">
<link rel="stylesheet" href="/css/glass.css">
<link rel="stylesheet" href="/css/fx.css">
<link rel="stylesheet" href="/css/bento.css">
<link rel="stylesheet" href="/css/showcase.css">
${jsonld}
<script>document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<script src="/js/site.js" defer></script>
<script src="/js/fx.js" defer></script>
</head>
<body class="${bodyClass}">
<div class="fluid" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="progress-top" id="progress-top" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head gut">
  <a class="brand" href="/" aria-label="Bishwajit Roy, home">Bishwajit Roy</a>
  <nav id="site-nav" aria-label="Main">${nav}</nav>
  <div class="head-actions">
    <button class="theme-btn" id="theme-btn" type="button" aria-label="Switch between light and dark theme"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
    <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-foot gut">
  <div class="ft-me">
    <a class="ft-name" href="/">Bishwajit Roy</a>
    <p>SEO help for Google, Maps and AI search, explained in plain English.</p>
    <div class="ft-links">
      <a href="/contact/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/></svg>Message me</a>
      <a href="${SITE.linkedin}" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.84-2.06 3.8-2.06 4.06 0 4.8 2.67 4.8 6.14V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58V21h-4z"/></svg>LinkedIn</a>
    </div>
  </div>
  <nav class="ft-nav" aria-label="Footer">
    <div class="ft-pages"><p>Pages</p><div>${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}</div></div>
    <div><p>Who I help</p><div>${FOR.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}</div></div>
  </nav>
  <form class="ft-news" name="newsletter" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
    <input type="hidden" name="form-name" value="newsletter">
    <p hidden><label>Don't fill this out <input name="bot-field"></label></p>
    <label class="ft-lab" for="news-email">SEO notes by email</label>
    <p>New guides and free tools, when I publish them.</p>
    <div class="ft-field"><input id="news-email" name="email" type="email" required placeholder="Your email" autocomplete="email"><button class="btn" type="submit">Subscribe</button></div>
  </form>
  <div class="ft-end"><span>&copy; ${new Date().getFullYear()} Bishwajit Roy. Based in Dhaka, working worldwide.</span><a href="/sitemap.xml">Sitemap</a></div>
</footer>
<a class="sticky-cta btn" href="/contact/">Let's talk &nearr;</a>
</body>
</html>`;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

fs.rmSync(DIST, { recursive: true, force: true });
copyDir(path.join(SRC, "static"), DIST);

const urls = [];
const searchIndex = [
  { title: "Technical SEO audit", description: "A prioritised fix list for crawl, indexation, speed and schema.", url: "/services/#technical", type: "Service", tags: "technical seo audit crawl indexation core web vitals" },
  { title: "Local SEO", description: "Google Business Profile, location pages, reviews and map pack visibility.", url: "/services/#local", type: "Service", tags: "local seo google business profile map pack reviews" },
  { title: "AI search (GEO/AEO)", description: "Make your content easy for ChatGPT, Perplexity and Google AI Overviews to understand and cite.", url: "/services/#ai-search", type: "Service", tags: "ai search geo aeo chatgpt citations" },
  { title: "Keyword & content strategy", description: "Keyword research, content briefs and on-page optimisation.", url: "/services/#content", type: "Service", tags: "keyword research content strategy briefs" },
  { title: "Link building", description: "Relevant, quality backlinks with no spammy shortcuts.", url: "/services/#links", type: "Service", tags: "link building backlinks outreach" },
  { title: "Reporting & analytics", description: "GA4, Search Console and Looker Studio reporting in plain English.", url: "/services/#reporting", type: "Service", tags: "reporting analytics ga4 search console looker studio" },
];

// Posts (parsed first so pages can show the latest ones)
const posts = fs
  .readdirSync(path.join(SRC, "posts"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const { meta, body } = frontMatter(fs.readFileSync(path.join(SRC, "posts", f), "utf8"));
    return { slug: f.replace(/\.md$/, ""), ...meta, tags: (meta.tags || "").split(",").map((s) => s.trim()).filter(Boolean), html: markdown(body), words: body.split(/\s+/).length };
  })
  .sort((a, b) => (a.date < b.date ? 1 : -1));

const fmtDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-AU", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

const IMG = { "Local SEO": "local", "AI search": "ai", Technical: "technical", Research: "content" };
const imgFor = (p) => p.image || `/img/illus-${IMG[p.tags[0]] || "content"}.svg`;

const postRows = posts
  .map((p, i) => `<a class="wl-row" href="/blog/${p.slug}/"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><span class="cat">${esc(p.tags[0] || "Guide")}</span><h3>${esc(p.title)}</h3></div><p>${esc(p.description)}</p><span class="arrow">Read guide &rarr;</span></a>`)
  .join("");

const postList = posts
  .map((p) => `<a href="/blog/${p.slug}/"><small>${fmtDate(p.date)}${p.tags[0] ? " · " + esc(p.tags[0]) : ""}</small><b>${esc(p.title)}</b><span>${esc(p.description)}</span></a>`)
  .join("");

const postCards = posts
  .map((p) => `<a class="s-story" href="/blog/${p.slug}/"><img src="${imgFor(p)}" alt="" width="420" height="280" loading="lazy"><div><small>${esc(p.tags[0] || "Guide")} &middot; ${fmtDate(p.date)}</small><b>${esc(p.title)}</b><span>${esc(p.description)}</span></div></a>`)
  .join("");

const helloHtml = fs.readFileSync(path.join(SRC, "partials", "hello.html"), "utf8").trim();

const guideCard = (p, latest) => `<a class="gd-card" href="/blog/${p.slug}/" data-tags="${esc(p.tags.join("|"))}"><span class="gd-img"><img src="${imgFor(p)}" alt="" width="420" height="280" loading="lazy">${latest ? '<em>Latest</em>' : ''}</span><span class="gd-txt"><span class="gd-tag">${esc(p.tags[0] || "Guide")}</span><b>${esc(p.title)}</b><span class="gd-meta">${fmtDate(p.date)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></a>`;
const postCards3 = posts.slice(0, 3).map((p, i) => guideCard(p, i === 0)).join("");

const latestHtml = posts
  .slice(0, 3)
  .map(
    (p) => `<a class="post-card" href="/blog/${p.slug}/"><img class="post-thumb" src="${imgFor(p)}" alt="" width="420" height="280" loading="lazy"><span class="chip-s">${fmtDate(p.date)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><span class="more">Read more &rarr;</span></a>`
  )
  .join("");



// Pages
const pagesDir = path.join(SRC, "pages");
for (const file of walk(pagesDir).filter((f) => f.endsWith(".html"))) {
  const rel = path.relative(pagesDir, file).replace(/\\/g, "/");
  const fm = frontMatter(fs.readFileSync(file, "utf8"));
  fm.body = fm.body.split("{{HELLO}}").join(helloHtml);
  const meta = fm.meta;
  // Drop your photo at src/static/img/bishwajit.jpg (or .png) and it shows automatically.
  const photoFile = ["bishwajit.jpg", "bishwajit.png"].find((n) => fs.existsSync(path.join(SRC, "static", "img", n)));
  const hasPhoto = !!photoFile;
  const portrait = hasPhoto ? `<img src="/img/${photoFile}" alt="Bishwajit Roy, SEO specialist" width="426" height="426">` : '<span class="initials" aria-hidden="true">BR</span>';
  const body = fm.body.split("{{PORTRAIT}}").join(portrait).replace("{{LATEST_POSTS}}", latestHtml).split("{{POST_COUNT}}").join(String(posts.length)).replace("{{POST_ROWS}}", postRows).replace("{{POST_LIST}}", postList).replace("{{POST_CARDS}}", postCards).replace("{{POST_CARDS3}}", postCards3).split("{{HOST}}").join(new URL(SITE.url).host);
  const dir = rel === "index.html" ? "" : rel.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
  const urlPath = "/" + (dir ? dir + "/" : "");
  const html = layout({ title: meta.title || SITE.name, description: meta.description || "", urlPath, body, bodyClass: meta.class || "" });
  write(path.join(DIST, dir, "index.html"), html);
  urls.push({ loc: urlPath });
  if (urlPath !== "/" && urlPath !== "/thanks/") {
    const type = urlPath.startsWith("/tools/") && urlPath !== "/tools/" ? "Tool" : urlPath.startsWith("/for/") ? "Who I help" : "Page";
    searchIndex.push({ title: meta.title || "", description: meta.description || "", url: urlPath, type });
  }
}

// Share links: plain links, so no third-party scripts or tracking.
const SHARE = [
  ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=URL", '<path d="M4.500 3A1.750 1.750 0 1 1 4.500 6.500 1.750 1.750 0 0 1 4.500 3zM3 8.500h3V21H3zM9 8.500h2.900v1.700c.6-1 1.800-2 3.700-2 3.900 0 4.400 2.600 4.400 5.700V21h-3v-6.200c0-1.600-.1-3.200-2-3.200s-2.600 1.400-2.600 3.100V21H9z"/>'],
  ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=URL", '<path d="M13.500 21v-8h2.700l.4-3.200h-3.100V7.800c0-.9.3-1.600 1.600-1.600h1.600V3.300C16.400 3.200 15.500 3 14.400 3c-2.400 0-4.100 1.500-4.100 4.200v2.600H7.500V13h2.800v8z"/>'],
  ["X", "https://twitter.com/intent/tweet?url=URL&text=TITLE", '<path d="M17.500 3h3.100l-6.800 7.800L21.800 21h-6.300l-4.900-6.400L5 21H1.900l7.300-8.300L1.500 3h6.400l4.400 5.900zm-1.100 16.200h1.700L7 4.700H5.200z"/>'],
  ["WhatsApp", "https://wa.me/?text=TITLE%20URL", '<path fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" d="M3.500 20.500l1.300-4.600a8.500 8.500 0 1 1 3.300 3.200z"/><path d="M9.300 7.300c-.3-.5-.5-.5-.8-.5-.6 0-1.600.7-1.600 2.100 0 2.600 3.900 7 7.400 7 1.600 0 2.600-1.100 2.600-2.100 0-.4-.1-.5-.4-.6l-1.900-.9c-.3-.1-.5-.1-.7.2l-.8 1c-.2.2-.3.2-.6.1-1.500-.7-2.600-1.600-3.400-3-.1-.3-.1-.4.1-.6l.6-.7c.1-.2.1-.4 0-.6z"/>'],
  ["Email", "mailto:?subject=TITLE&body=URL", '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3.500 5.500h17v13h-17zM4 6.500l8 6 8-6"/>'],
];
const shareHtml = (p, url, cls) => {
  const fill = (u) => esc(u.replace("URL", encodeURIComponent(url)).replace("TITLE", encodeURIComponent(p.title)));
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  return `<div class="share ${cls}" role="group" aria-label="Share this guide"><b>Share this guide</b><div>${SHARE.map(([n, u, d]) => `<a href="${fill(u)}" title="${n === "Email" ? "Share by email" : "Share on " + n}" aria-label="${n === "Email" ? "Share by email" : "Share on " + n}"${n === "Email" ? "" : ' target="_blank" rel="noopener"'}>${svg(d)}</a>`).join("")}<button type="button" data-copy="${esc(url)}" title="Copy link" aria-label="Copy link">${svg('<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3a4.500 4.500 0 0 0-6.400-6.400l-1 1M14 10a4.500 4.500 0 0 0-6.400 0l-3 3a4.500 4.500 0 0 0 6.400 6.400l1-1"/>')}</button></div><span class="share-ok" role="status"></span></div>`;
};
const shareJs = `<script>document.querySelectorAll("[data-copy]").forEach(function(b){b.addEventListener("click",function(){var u=b.dataset.copy,m=b.closest(".share").querySelector(".share-ok");(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){m.textContent="Link copied"},function(){prompt("Copy this link:",u)}).then(function(){setTimeout(function(){m.textContent=""},2500)})})});</script>`;

// Post pages
for (const p of posts) {
  const urlPath = `/blog/${p.slug}/`;
  const mins = Math.max(1, Math.round(p.words / 220));
  const ld = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    image: `${SITE.url}/img/og/${fs.existsSync(path.join(SRC, "static/img/og", p.slug + ".png")) ? p.slug : "default"}.png`,
    author: { "@type": "Person", name: SITE.name, url: SITE.url + "/about/" },
    mainEntityOfPage: SITE.url + urlPath,
  })}</script>`;
  // Give each section an id for the contents list; "1. Title" becomes a number badge.
  const toc = [];
  const prose = p.html.replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
    const [, n, label] = t.match(/^(?:(\d+)\.\s)?(.*)$/);
    const id = label.replace(/<[^>]+>|&[a-z0-9#]+;/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    toc.push(`<li><a href="#${id}">${label}</a></li>`);
    return `<h2 id="${id}">${n ? `<span class="po-n">${n}</span>` : ""}${label}</h2>`;
  });
  const others = posts.filter((o) => o.slug !== p.slug).slice(0, 3);
  const body = `<article class="po">
  <header class="page-head gut po-head">
    <div>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/blog/">Blog</a></nav>
      ${p.tags.length ? `<p class="po-tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</p>` : ""}
      <h1 class="page-title">${esc(p.title)}</h1>
      <p class="lede">${esc(p.description)}</p>
      <p class="po-by"><img src="/img/bishwajit.jpg" alt="" width="46" height="46"><span><b>Bishwajit Roy</b><span><time datetime="${p.date}">${fmtDate(p.date)}</time> &middot; ${mins} min read</span></span></p>
    </div>
    <img class="po-pic" src="${imgFor(p)}" alt="" width="420" height="280" fetchpriority="high">
  </header>
  <div class="po-grid gut">
    <aside class="po-side" aria-label="About this guide">
      <details class="po-toc" open><summary>In this guide</summary><ol>${toc.join("")}</ol></details>
      ${shareHtml(p, SITE.url + urlPath, "share-side")}
    </aside>
    <div class="po-main">
      <div class="prose">
${prose}
      </div>
      ${shareHtml(p, SITE.url + urlPath, "share-end")}
      <div class="po-end">
        ${p.tool ? `<aside class="po-card po-try"><span class="po-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.700 6.300a4 4 0 0 0-5.200 5.200L3.500 17.500l3 3 6-6a4 4 0 0 0 5.200-5.200l-2.700 2.700-2.500-.5-.5-2.500z"/></svg></span><b>Try it yourself</b><p>${esc(p.toolText || "Try the free tool that goes with this post.")}</p><a class="btn" href="${p.tool}">Open the free tool</a></aside>` : ""}
        <div class="po-card po-me"><span class="hello-pic"><img src="/img/bishwajit.jpg" alt="" width="56" height="56" loading="lazy"></span><b>Got a question?</b><p>I'm Bishwajit, and I write these notes from my day-to-day SEO work. If anything is unclear, just ask.</p><a class="btn" href="/contact/">Ask me</a></div>
      </div>
    </div>
  </div>
</article>
${others.length ? `<section class="po-more gut"><h2>Keep reading</h2><div class="gd">${others.map((o) => guideCard(o)).join("")}</div></section>` : ""}
<script>(function(){var d=document.querySelector(".po-toc"),m=matchMedia("(max-width:980px)");function f(){d.open=!m.matches}f();m.addEventListener("change",f);var L=[].slice.call(d.querySelectorAll("a")),H=L.map(function(a){return document.getElementById(a.hash.slice(1))});L.forEach(function(a){a.addEventListener("click",function(){if(m.matches)d.open=false})});function u(){var k=-1;H.forEach(function(h,i){if(h.getBoundingClientRect().top<170)k=i});L.forEach(function(a,i){if(i===k)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")})}addEventListener("scroll",u,{passive:true});u()})();</script>${shareJs}`;
  write(path.join(DIST, "blog", p.slug, "index.html"), layout({ title: p.title, description: p.description, urlPath, body, bodyClass: "inner", jsonld: ld, ogType: "article" }));
  urls.push({ loc: urlPath, lastmod: p.date });
  searchIndex.push({ title: p.title, description: p.description, url: urlPath, type: "Guide", tags: p.tags.join(" ") });
}

const tagList = [...new Set(posts.flatMap((p) => p.tags))];
// Blog page: newest guide large, the rest as rows, with topic buttons.
const list = posts
  .map((p, i) => `<a class="bl${i === 0 ? " bl-top" : ""}" href="/blog/${p.slug}/" data-tags="${esc(p.tags.join("|"))}"><span class="bl-pic"><img src="${imgFor(p)}" alt="" width="420" height="280"${i > 2 ? ' loading="lazy"' : ""}></span><span class="bl-t"><span class="bl-tags">${i === 0 ? '<em>Newest</em>' : ""}<i>${esc(p.tags[0] || "Guide")}</i></span><h2>${esc(p.title)}</h2><span class="bl-d">${esc(p.description)}</span><span class="bl-m">${fmtDate(p.date)} &middot; ${Math.max(1, Math.round(p.words / 220))} min read</span></span></a>`)
  .join("\n");
const filterJs = `<script>(function(){var b=document.querySelectorAll('.bl-f button'),c=document.querySelectorAll('[data-tags]'),s=document.getElementById('bl-n');b.forEach(function(x){x.addEventListener('click',function(){b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});var t=x.dataset.tag,n=0;c.forEach(function(e){var show=!t||e.dataset.tags.split('|').indexOf(t)>-1;e.hidden=!show;if(show)n++});s.textContent=n+(n===1?' guide':' guides')+' shown'})})})();</script>`;
write(
  path.join(DIST, "blog", "index.html"),
  layout({
    title: "SEO Blog",
    description: "Practical SEO notes on technical SEO, local search and AI search, plus free tools for SEOs.",
    urlPath: "/blog/",
    bodyClass: "inner",
    body: `<section class="page-head gut"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Blog</span></nav><h1 class="page-title">SEO <span class="serif-em">notes</span></h1><p class="lede">Short, plain-English guides you can use today. No jargon, and most take about two minutes to read.</p>
<div class="bl-f" role="group" aria-label="Filter guides by topic"><button type="button" aria-pressed="true" data-tag="">All <small>${posts.length}</small></button>${tagList.map((t) => `<button type="button" aria-pressed="false" data-tag="${esc(t)}">${esc(t)} <small>${posts.filter((p) => p.tags.includes(t)).length}</small></button>`).join("")}</div><span class="bl-n" id="bl-n" role="status"></span></section>
<section class="bl-list gut" aria-label="Guides">${list}</section>${filterJs}
${helloHtml}`,
  })
);
urls.push({ loc: "/blog/" });

write(
  path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${SITE.url}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n") +
    `\n</urlset>\n`
);
write(path.join(DIST, "search-index.json"), JSON.stringify(searchIndex));
write(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);

// Optional sub-folder hosting (e.g. GitHub Pages at /bishwajit/): BASE_PATH=/bishwajit node build.js
// Rewrites root-relative links in the built files so they work under that folder.
const BASE = (process.env.BASE_PATH || "").replace(/\/+$/, "");
function rebase(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { rebase(f); continue; }
    const ext = path.extname(e.name);
    if (![".html", ".css", ".js", ".json"].includes(ext)) continue;
    let s = fs.readFileSync(f, "utf8");
    const before = s;
    s = s.replace(/url\((['"]?)\/(?!\/)/g, `url($1${BASE}/`);
    if (ext === ".html" || ext === ".js") s = s.replace(/\b(href|src|srcset|action|poster)=(["'])\/(?!\/)/g, `$1=$2${BASE}/`);
    if (ext === ".js") s = s.replace(/(['"`])\/(search-index\.json)/g, `$1${BASE}/$2`);
    if (ext === ".json") s = s.replace(/"url":"\/(?!\/)/g, `"url":"${BASE}/`);
    if (s !== before) fs.writeFileSync(f, s);
  }
}
if (BASE) rebase(DIST);

console.log(`Built ${urls.length} pages (${posts.length} posts) -> dist/${BASE ? ` (base path ${BASE})` : ""}`);
