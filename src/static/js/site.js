// Scroll-reveal, theme toggle and mobile menu. Everything degrades gracefully without JS.
(function () {
  // Scroll reveal: content stays visible if IntersectionObserver is unavailable.
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach(function (e) { e.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  // Theme toggle (light/dark). The saved choice is applied early by an inline script in <head>.
  var root = document.documentElement;
  var tbtn = document.getElementById("theme-btn");
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  if (tbtn) {
    tbtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Mobile menu
  var mbtn = document.getElementById("menu-btn");
  var nav = document.getElementById("site-nav");
  if (mbtn && nav) {
    mbtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      mbtn.setAttribute("aria-expanded", open ? "true" : "false");
      mbtn.textContent = open ? "Close" : "Menu";
    });
  }
})();

// Site search (home page): searches /search-index.json built from pages, tools and guides.
(function () {
  var input = document.getElementById('s-input');
  if (!input) return;
  var form = input.form, box = document.getElementById('s-results'), index = null, loading = null, active = -1, items = [];
  var ph = (input.getAttribute('data-placeholders') || '').split('|').filter(Boolean);

  // Animated placeholder (only while the field is empty and unfocused)
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ph.length && !calm) {
    var pi = 0, ci = 0, del = false, timer;
    var tick = function () {
      if (document.activeElement === input || input.value) { timer = setTimeout(tick, 600); return; }
      var q = ph[pi];
      if (!del) { ci++; input.placeholder = q.slice(0, ci); if (ci === q.length) { del = true; timer = setTimeout(tick, 1600); return; } timer = setTimeout(tick, 50); return; }
      ci--; input.placeholder = q.slice(0, ci) || ' ';
      if (ci === 0) { del = false; pi = (pi + 1) % ph.length; timer = setTimeout(tick, 300); return; }
      timer = setTimeout(tick, 25);
    };
    timer = setTimeout(tick, 800);
  } else if (ph.length) { input.placeholder = ph[0]; }

  function load() {
    if (index) return Promise.resolve(index);
    if (!loading) loading = fetch('/search-index.json').then(function (r) { return r.json(); }).then(function (d) { index = d; return d; }).catch(function () { index = []; return index; });
    return loading;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function score(e, terms) {
    var t = e.title.toLowerCase(), d = (e.description + ' ' + (e.tags || '')).toLowerCase(), s = 0;
    for (var i = 0; i < terms.length; i++) {
      var w = terms[i];
      if (t.indexOf(w) > -1) s += 3; else if (d.indexOf(w) > -1) s += 1; else return 0;
    }
    return s;
  }
  function render(q) {
    q = q.trim().toLowerCase();
    if (!q) { box.hidden = true; items = []; return; }
    var terms = q.split(/\s+/).filter(Boolean);
    items = (index || []).map(function (e) { return { e: e, s: score(e, terms) }; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 6).map(function (x) { return x.e; });
    active = items.length ? 0 : -1;
    if (!items.length) {
      box.innerHTML = '<p class="none">No match for <b>' + esc(q) + '</b>. <a href="/contact/">Ask me directly</a> or browse the <a href="/services/">services</a>, <a href="/tools/">tools</a> and <a href="/blog/">blog</a>.</p>';
    } else {
      box.innerHTML = items.map(function (e, i) {
        return '<a role="option" href="' + e.url + '" class="' + (i === 0 ? 'on' : '') + '"><span class="ty">' + esc(e.type) + '</span><b>' + esc(e.title) + '</b><span>' + esc(e.description) + '</span></a>';
      }).join('');
    }
    box.hidden = false;
  }
  function move(d) {
    var a = box.querySelectorAll('a[role=option]'); if (!a.length) return;
    active = (active + d + a.length) % a.length;
    a.forEach(function (n, i) { n.classList.toggle('on', i === active); });
  }
  input.addEventListener('focus', load);
  input.addEventListener('input', function () { load().then(function () { render(input.value); }); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Escape') { box.hidden = true; }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    load().then(function () {
      render(input.value);
      var a = box.querySelectorAll('a[role=option]');
      if (a.length && active > -1) window.location.href = a[active].getAttribute('href');
    });
  });
  document.addEventListener('click', function (e) { if (!form.parentNode.contains(e.target)) box.hidden = true; });
})();

// Scroll progress bar and count-up numbers.
(function () {
  var bar = document.getElementById('progress-top');
  if (bar) {
    var ticking = false;
    var upd = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + '%';
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nums = document.querySelectorAll('.sp-stats b, .p-stats b, .sh-stats .cnt');
  if (!nums.length || calm || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var el = en.target, m = el.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      var end = parseInt(m[1], 10), suffix = m[2], start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / 900);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  nums.forEach(function (n) { io.observe(n); });
})();

// Service list: hovering a row swaps the large image.
(function () {
  var img = document.getElementById('sv-img'), cap = document.getElementById('sv-cap');
  if (!img) return;
  var rows = document.querySelectorAll('.sv-row');
  function set(r) {
    rows.forEach(function (x) { x.classList.toggle('on', x === r); });
    if (img.getAttribute('src') === r.dataset.img) return;
    img.style.opacity = 0;
    setTimeout(function () { img.src = r.dataset.img; img.alt = r.dataset.alt; cap.textContent = r.querySelector('b').textContent; img.style.opacity = 1; }, 170);
  }
  rows.forEach(function (r) { r.addEventListener('mouseenter', function () { set(r); }); r.addEventListener('focus', function () { set(r); }); });
})();
