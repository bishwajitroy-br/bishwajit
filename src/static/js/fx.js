// Interactive glass: cursor-following background, soft glow, card tilt and spotlight, button ripples.
// Everything is skipped for visitors who prefer reduced motion; pointer effects are skipped on touch screens.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fluid = document.querySelector(".fluid");
  var fine = window.matchMedia("(pointer: fine)").matches;
  var root = document.documentElement;

  // ----- Background: parallax from pointer and scroll, plus a soft glow that follows the cursor -----
  var glow = null;
  if (fluid && fine) {
    glow = document.createElement("div");
    glow.className = "fx-glow";
    fluid.appendChild(glow);
  }
  var tx = 0, ty = 0, cx = 0, cy = 0;           // target / current pointer (-1..1)
  var gx = window.innerWidth / 2, gy = window.innerHeight / 2, gcx = gx, gcy = gy;
  var sy = 0, csy = 0, running = false;
  function maxScroll() { return Math.max(1, root.scrollHeight - root.clientHeight); }
  function loop() {
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    csy += (sy - csy) * 0.08;
    gcx += (gx - gcx) * 0.12; gcy += (gy - gcy) * 0.12;
    if (fluid) {
      fluid.style.setProperty("--px", cx.toFixed(3));
      fluid.style.setProperty("--py", cy.toFixed(3));
      fluid.style.setProperty("--sy", csy.toFixed(3));
    }
    if (glow) glow.style.transform = "translate3d(" + (gcx - 210).toFixed(1) + "px," + (gcy - 210).toFixed(1) + "px,0)";
    var settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002 && Math.abs(sy - csy) < 0.002 && Math.abs(gx - gcx) < 0.5 && Math.abs(gy - gcy) < 0.5;
    if (settled) { running = false; return; }
    requestAnimationFrame(loop);
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
  function onScroll() { sy = window.scrollY / maxScroll(); kick(); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!fine) return; // touch: scroll parallax only

  window.addEventListener("pointermove", function (e) {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
    gx = e.clientX; gy = e.clientY;
    if (glow) glow.classList.add("on");
    kick();
  }, { passive: true });
  document.addEventListener("pointerleave", function () { if (glow) glow.classList.remove("on"); });

  // ----- Glass cards: tilt toward the pointer and a moving highlight -----
  var SEL = ".sh-tile,.sh-about-img,.sh-media,.sc,.b-copy,.b-mosaic figure,.m4,.p-card,.p-tool,.card,.s-story,.post-card,.plan,.svc,.glance,.p-journey,.p-stats,.tiles a,.info-card,.gcard,.numcards>div,.hx-chip,.author,.faq details,.p-faq details,.panel,.work-card,.featured";
  var hot = null;
  function cool(el) { if (!el) return; el.classList.remove("fx-hot"); el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); }
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest ? e.target.closest(SEL) : null;
    if (el !== hot) { cool(hot); hot = el; if (el) { el.classList.add("fx-card", "fx-hot"); } }
    if (!el) return;
    var r = el.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    var big = r.width > 520 || r.height > 420;
    var amp = big ? 2 : 6;
    el.style.setProperty("--mx", x.toFixed(0) + "px");
    el.style.setProperty("--my", y.toFixed(0) + "px");
    el.style.setProperty("--ry", (((x / r.width) - 0.5) * 2 * amp).toFixed(2) + "deg");
    el.style.setProperty("--rx", (((y / r.height) - 0.5) * -2 * amp).toFixed(2) + "deg");
  }, { passive: true });
  document.addEventListener("pointerleave", function () { cool(hot); hot = null; });

  // ----- Buttons: soft ripple on click and a small magnetic pull -----
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".btn") : null;
    if (!b) return;
    var r = b.getBoundingClientRect();
    var s = document.createElement("span");
    s.className = "fx-rip";
    var d = Math.max(r.width, r.height) * 1.6;
    s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  });
  document.addEventListener("pointermove", function (e) {
    var b = e.target.closest ? e.target.closest(".btn:not(.site-head .btn)") : null;
    document.querySelectorAll(".btn.fx-mag").forEach(function (n) { if (n !== b) { n.classList.remove("fx-mag"); n.style.removeProperty("--bx"); n.style.removeProperty("--by"); } });
    if (!b) return;
    var r = b.getBoundingClientRect();
    b.classList.add("fx-mag");
    b.style.setProperty("--bx", (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(1) + "px");
    b.style.setProperty("--by", (((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(1) + "px");
  }, { passive: true });
})();
