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
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap">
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
  <div>
    <p class="poster foot-big">Let's get you found.</p>
    <a class="btn btn-peach" href="/contact/">Start a conversation</a>
    <form class="news" name="newsletter" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
      <input type="hidden" name="form-name" value="newsletter">
      <p hidden><label>Don't fill this out <input name="bot-field"></label></p>
      <label class="sr" for="news-email">Email for new SEO notes and tools</label>
      <input id="news-email" name="email" type="email" required placeholder="Email for new SEO notes and tools" autocomplete="email">
      <button class="btn" type="submit">Subscribe</button>
    </form>
  </div>
  <div class="foot-cols">
    <div><p class="tag">Pages</p>${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}</div>
    <div><p class="tag">Who I help</p>${FOR.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}</div>
    <div><p class="tag">Elsewhere</p><div class="foot-social"><a href="${SITE.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.84-2.06 3.8-2.06 4.06 0 4.8 2.67 4.8 6.14V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58V21h-4z"/></svg></a></div><a href="/sitemap.xml">Sitemap</a></div>
  </div>
  <p class="small">&copy; ${new Date().getFullYear()} Bishwajit Roy. Based in Dhaka, Bangladesh. Working with businesses in Australia and worldwide.</p>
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

const postCards3 = posts
  .slice(0, 3)
  .map((p) => `<a class="s-story" href="/blog/${p.slug}/"><img src="${imgFor(p)}" alt="" width="420" height="280" loading="lazy"><div><small>${esc(p.tags[0] || "Guide")} &middot; ${fmtDate(p.date)}</small><b>${esc(p.title)}</b><span>${esc(p.description)}</span></div></a>`)
  .join("");

const latestHtml = posts
  .slice(0, 3)
  .map(
    (p) => `<a class="post-card" href="/blog/${p.slug}/"><img class="post-thumb" src="${imgFor(p)}" alt="" width="420" height="280" loading="lazy"><span class="chip-s">${fmtDate(p.date)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><span class="more">Read more &rarr;</span></a>`
  )
  .join("");

const approachHtml = fs.readFileSync(path.join(SRC, "partials", "approach.html"), "utf8");

// Pages
const pagesDir = path.join(SRC, "pages");
for (const file of walk(pagesDir).filter((f) => f.endsWith(".html"))) {
  const rel = path.relative(pagesDir, file).replace(/\\/g, "/");
  const fm = frontMatter(fs.readFileSync(file, "utf8"));
  fm.body = fm.body.split("{{APPROACH}}").join(approachHtml);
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
    author: { "@type": "Person", name: SITE.name, url: SITE.url + "/about/" },
    mainEntityOfPage: SITE.url + urlPath,
  })}</script>`;
  const body = `<article class="post gut">
  <p class="tag"><a href="/blog/">&larr; Blog</a></p>
  <h1 class="poster post-title">${esc(p.title)}</h1>
  <p class="meta">${fmtDate(p.date)} &middot; ${mins} min read &middot; By Bishwajit Roy${p.tags.length ? " &middot; " + p.tags.map(esc).join(", ") : ""}</p>
  <img class="post-hero" src="${imgFor(p)}" alt="" width="420" height="280">
  <div class="prose">
${p.html}
  </div>
  ${p.tool ? `<aside class="callout"><p class="tag">Free tool</p><p>${esc(p.toolText || "Try the free tool that goes with this post.")}</p><a class="btn" href="${p.tool}">Open the tool</a></aside>` : ""}
  <div class="author"><span class="av">BR</span><p><strong>Bishwajit Roy</strong><br>SEO specialist helping businesses get found on Google, the map pack and in AI answers. <a href="/contact/">Work with me</a></p></div>
  ${(() => {
    const others = posts.filter((o) => o.slug !== p.slug).slice(0, 2);
    return others.length
      ? `<div class="related"><h2>Keep reading</h2><div class="blog-grid">${others
          .map((o) => `<a class="post-card" href="/blog/${o.slug}/"><span class="chip-s">${fmtDate(o.date)}</span><h3>${esc(o.title)}</h3><p>${esc(o.description)}</p><span class="more">Read more &rarr;</span></a>`)
          .join("")}</div></div>`
      : "";
  })()}
</article>`;
  write(path.join(DIST, "blog", p.slug, "index.html"), layout({ title: p.title, description: p.description, urlPath, body, jsonld: ld, ogType: "article" }));
  urls.push({ loc: urlPath, lastmod: p.date });
  searchIndex.push({ title: p.title, description: p.description, url: urlPath, type: "Guide", tags: p.tags.join(" ") });
}

const tagList = [...new Set(posts.flatMap((p) => p.tags))];
const tagChips = (p) => (p.tags.length ? `<div class="post-tags">${p.tags.map((t) => `<span class="chip-s navy">${esc(t)}</span>`).join("")}</div>` : "");
const [featuredPost, ...restPosts] = posts;
const featured = featuredPost
  ? `<a class="featured" href="/blog/${featuredPost.slug}/" data-tags="${esc(featuredPost.tags.join("|"))}"><div class="fv"><img src="${imgFor(featuredPost)}" alt="" width="420" height="280"></div><div class="fb"><span class="chip-s">Latest &middot; ${fmtDate(featuredPost.date)}</span><h2>${esc(featuredPost.title)}</h2><p>${esc(featuredPost.description)}</p><span class="more">Read the post &rarr;</span></div></a>`
  : "";
const list = restPosts
  .map(
    (p) => `<a class="post-card" href="/blog/${p.slug}/" data-tags="${esc(p.tags.join("|"))}"><img class="post-thumb" src="${imgFor(p)}" alt="" width="420" height="280" loading="lazy">${tagChips(p)}<span class="chip-s">${fmtDate(p.date)}</span><h2 style="font-size:1.3rem;margin-top:14px">${esc(p.title)}</h2><p>${esc(p.description)}</p><span class="more">Read more &rarr;</span></a>`
  )
  .join("\n");
const filterJs = `<script>(function(){var b=document.querySelectorAll('.filters button'),c=document.querySelectorAll('[data-tags]'),f=document.querySelector('.featured');b.forEach(function(x){x.addEventListener('click',function(){b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});var t=x.dataset.tag;c.forEach(function(e){var show=!t||e.dataset.tags.split('|').indexOf(t)>-1;e.hidden=!show;});});});})();</script>`;
write(
  path.join(DIST, "blog", "index.html"),
  layout({
    title: "SEO Blog",
    description: "Practical SEO notes on technical SEO, local search and AI search, plus free tools for SEOs.",
    urlPath: "/blog/",
    body: `<section class="page-head gut"><span class="tag">Blog</span><h1 class="page-title">SEO <span class="serif-em">notes</span></h1><p class="lede">Practical write-ups on technical SEO, local search and AI search. Free tools to go with them live in the <a href="/tools/">tools section</a>.</p></section>
<section class="gut" style="padding-bottom:8px"><div class="filters" role="group" aria-label="Filter posts by topic"><button type="button" aria-pressed="true" data-tag="">All</button>${tagList.map((t) => `<button type="button" aria-pressed="false" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>${featured}</section>
<section class="gut section" style="padding-top:20px"><div class="blog-grid">${list}</div></section>${filterJs}
<section class="section gut" style="padding-top:0"><div class="cta-band"><div><h2 class="poster">Want SEO help for your <span class="serif-em">business?</span></h2><p>Tell me about your site and goals. I'll suggest the simplest next step.</p></div><div class="btn-row"><a class="btn" href="/contact/">Get in touch</a><a class="btn btn-ghost" href="/tools/">Free tools</a></div></div></section>`,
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
