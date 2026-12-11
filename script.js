/* ==========================================================
   Abdul Hayi, portfolio behaviour (plain JavaScript)
   Boot screen, scrambling name, typing roles, HUD readouts,
   cursor reticle, scroll reveals, and the 3D globe that
   replaces the photo as you scroll.
   ========================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  document.documentElement.classList.add("js");

  /* ---------- skills ticker ---------- */
  var skills = ["Python", "Java", "C", "HTML5", "CSS3", "JavaScript", "Git", "GitHub", "VS Code", "Data Structures", "Algorithms", "Full Stack", "Software Engineering"];
  var track = $("#track");
  var items = skills.map(function (s) { return "<span>" + s + "</span>"; }).join("");
  track.innerHTML = items + items;

  /* ---------- IST clock and session timer ---------- */
  var clock = $("#clock"), upEl = $("#up"), t0 = Date.now();
  var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  function tick() {
    clock.textContent = fmt.format(new Date());
    var s = Math.floor((Date.now() - t0) / 1000);
    upEl.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  tick(); setInterval(tick, 1000);

  /* ---------- mobile menu ---------- */
  var sheet = $("#sheet"), menuBtn = $("#menuBtn");
  function setMenu(open) {
    sheet.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
  }
  menuBtn.addEventListener("click", function () { setMenu(!sheet.classList.contains("open")); });
  $$("a", sheet).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- active nav link ---------- */
  var navLinks = $$(".links a");
  if ("IntersectionObserver" in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- scroll reveals and counters ---------- */
  function countUp(el) {
    var end = +el.dataset.count, start = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - start) / 1200);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var rvIO = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        $$("[data-count]", en.target).forEach(countUp);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    $$(".rv").forEach(function (el) { rvIO.observe(el); });
  } else {
    $$(".rv").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- mouse glow on project tiles ---------- */
  $$(".tile").forEach(function (t) {
    t.addEventListener("pointermove", function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- certificate viewer ---------- */
  var lb = $("#lb"), lbImg = $("#lbImg"), lbTitle = $("#lbTitle"), lastFocus = null;
  function openLb(src, title) {
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = title; lbTitle.textContent = title;
    lb.classList.add("open"); document.body.style.overflow = "hidden";
    $("#lbClose").focus();
  }
  function closeLb() {
    lb.classList.remove("open"); document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $$("[data-cert]").forEach(function (b) { b.addEventListener("click", function () { openLb(b.dataset.cert, b.dataset.title); }); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.id === "lbClose") closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) closeLb(); });

  /* ---------- copy email ---------- */
  var copyBtn = $("#copyMail");
  copyBtn.addEventListener("click", function () {
    var email = "syed1234kashan@gmail.com";
    function done(ok) { copyBtn.textContent = ok ? "Copied" : "Press Ctrl+C"; setTimeout(function () { copyBtn.textContent = "Copy"; }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });

  /* ---------- cursor: reticle, glow, coordinates ---------- */
  var ret = $("#ret"), glow = $("#glow"), curEl = $("#cur");
  var mx = 0.7, my = 0.4, tx = 0.7, ty = 0.4;
  addEventListener("pointermove", function (e) {
    tx = e.clientX / innerWidth; ty = e.clientY / innerHeight;
    curEl.textContent = String(Math.round(e.clientX)).padStart(3, "0") + " : " + String(Math.round(e.clientY)).padStart(3, "0");
    glow.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
    ret.classList.add("on");
    ret.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
    ret.classList.toggle("big", !!e.target.closest("a, button, .tile"));
  });
  document.addEventListener("pointerleave", function () { ret.classList.remove("on"); });

  /* ---------- scrambling name ---------- */
  var n1 = $("#n1"), n2 = $("#n2");
  var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/";
  var scrambling = false;
  function scramble() {
    if (reduce || scrambling) return;
    scrambling = true;
    var frame = 0, total = 34;
    var t = setInterval(function () {
      frame++;
      [n1, n2].forEach(function (el) {
        var txt = el.dataset.text, reveal = Math.floor((frame / total) * txt.length), out = "";
        for (var i = 0; i < txt.length; i++) out += i < reveal ? txt[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
        el.textContent = out;
      });
      if (frame >= total) {
        clearInterval(t);
        n1.textContent = n1.dataset.text; n2.textContent = n2.dataset.text;
        scrambling = false;
      }
    }, 40);
  }
  $("#name").addEventListener("pointerenter", scramble);

  /* ---------- fit the name to its column, whatever the font ---------- */
  var hero = $("#home"), copy = $(".hero-copy"), nameEl = $("#name");
  function fitName() {
    var avail = copy.clientWidth;
    nameEl.style.fontSize = "100px";
    nameEl.style.display = "inline-block";
    var w = Math.max(n1.scrollWidth, n2.scrollWidth, nameEl.scrollWidth);
    nameEl.style.display = "";
    if (w > 0) nameEl.style.fontSize = Math.min(100 * avail / w * 0.97, 150) + "px";
  }
  fitName(); addEventListener("resize", fitName);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);

  /* ---------- typing roles ---------- */
  var roles = ["full stack web apps", "Python tools", "software that solves problems", "clean, responsive interfaces"];
  var roleEl = $("#role"), ri = 0, ci = 0, del = false;
  function type() {
    var w = roles[ri];
    if (reduce) { roleEl.textContent = w; return; }
    roleEl.textContent = w.slice(0, ci);
    if (!del && ci === w.length) { del = true; return setTimeout(type, 1600); }
    if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
    ci += del ? -1 : 1;
    setTimeout(type, del ? 26 : 62);
  }
  type();

  /* ---------- boot sequence ---------- */
  var bootEl = $("#boot"), logEl = $("#bootlog");
  function endBoot() { bootEl.classList.add("off"); setTimeout(function () { bootEl.remove(); }, 700); scramble(); }
  if (reduce) { bootEl.remove(); }
  else {
    var lines = ["> PORTFOLIO.OS v2.6  cold start", "> mounting render core ........ <b>OK</b>", "> loading identity ............ <b>OK</b>", "> calibrating globe ........... <b>OK</b>", "> <b>ACCESS GRANTED</b>"];
    var li = 0;
    var bt = setInterval(function () {
      logEl.innerHTML += lines[li] + "\n"; li++;
      if (li >= lines.length) { clearInterval(bt); setTimeout(endBoot, 280); }
    }, 170);
  }

  /* ---------- photo fades out, globe fades in ---------- */
  var photo = $("#photo"), cv = $("#space"), ctx = cv.getContext("2d");
  var W, H, dpr, R, cx, cy, narrow;
  var fade = 0;   // 0 = photo fully visible, 1 = fully replaced by the globe

  function readScroll() {
    var p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.8)));
    fade = p;
    photo.style.opacity = String(1 - p);
    photo.style.transform = "translateY(" + (-p * 50) + "px) scale(" + (1 + p * 0.08) + ")";
    photo.style.filter = "blur(" + (p * 10).toFixed(1) + "px)";
    photo.style.visibility = p >= 1 ? "hidden" : "visible";
    var g = Math.min(1, Math.max(0, (p - 0.3) / 0.6));
    cv.style.opacity = String((g * 0.9).toFixed(3));
  }
  addEventListener("scroll", readScroll, { passive: true });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    narrow = W < 860;
    R = Math.min(W, H) * (narrow ? 0.38 : 0.33);
    cx = narrow ? W * 0.5 : W - Math.max(W * 0.04, 16) - Math.min(W * 0.36, 470) / 2;
    cy = H * (narrow ? 0.42 : 0.5);
    var vx = ((cx / W) * 100).toFixed(1) + "%", vy = ((cy / H) * 100).toFixed(1) + "%";
    document.querySelector(".vignette").style.setProperty("--vx", vx);
    document.querySelector(".vignette").style.setProperty("--vy", vy);
  }
  resize(); addEventListener("resize", function () { resize(); readScroll(); });
  readScroll();

  /* globe + stars */
  var N = 300, pts = [], ga = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
    pts.push({ x: Math.cos(th) * r, y: y, z: Math.sin(th) * r });
  }
  var stars = [];
  for (var s = 0; s < 140; s++) stars.push({ x: Math.random(), y: Math.random(), z: Math.random() * 0.8 + 0.2 });
  var ang = 0, last = performance.now(), frames = 0, fpsT = last, fpsEl = $("#fps");
  var proj = new Array(N);

  function draw(now) {
    var dt = Math.min(50, now - last); last = now;
    frames++; if (now - fpsT > 1000) { fpsEl.textContent = Math.min(120, frames); frames = 0; fpsT = now; }
    requestAnimationFrame(draw);
    if (fade < 0.28) return;                        // globe not visible yet, save work

    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    if (!reduce) ang += dt * 0.00018;
    var yaw = ang + (mx - 0.5) * 1.2, pitch = (my - 0.5) * 0.9 + 0.35;
    var cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    ctx.clearRect(0, 0, W, H);

    for (var k = 0; k < stars.length; k++) {
      var st = stars[k];
      var sx = ((st.x * W - (mx - 0.5) * 40 * st.z) % W + W) % W, sy = ((st.y * H - (my - 0.5) * 40 * st.z) % H + H) % H;
      ctx.fillStyle = "rgba(255,255,255," + (0.15 + st.z * 0.45) + ")";
      ctx.fillRect(sx, sy, st.z * 1.6, st.z * 1.6);
    }
    for (var j = 0; j < N; j++) {
      var p = pts[j];
      var x1 = p.x * cyw + p.z * syw, z1 = -p.x * syw + p.z * cyw;
      var y2 = p.y * cp - z1 * sp, z2 = p.y * sp + z1 * cp;
      var persp = 1 / (1.9 - z2 * 0.55);
      proj[j] = { x: cx + x1 * R * persp * 1.5, y: cy + y2 * R * persp * 1.5, z: z2 };
    }
    ctx.lineWidth = 0.6;
    var maxD = R * 0.2;
    for (var a = 0; a < N; a++) {
      var A = proj[a];
      for (var b = a + 1; b < N; b++) {
        var B = proj[b], dx = A.x - B.x, dy = A.y - B.y;
        if (dx > maxD || dx < -maxD || dy > maxD || dy < -maxD) continue;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < maxD) {
          ctx.strokeStyle = "rgba(255,255,255," + ((1 - d / maxD) * 0.32 * (0.4 + (A.z + B.z + 2) / 4)) + ")";
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
        }
      }
    }
    for (var m = 0; m < N; m++) {
      var Q = proj[m], depth = (Q.z + 1) / 2, sz = 0.8 + depth * 2.2;
      ctx.fillStyle = m % 9 === 0 ? "rgba(255,255,255,1)" : "rgba(190,190,190," + (0.22 + depth * 0.78) + ")";
      ctx.beginPath(); ctx.arc(Q.x, Q.y, sz, 0, 6.2832); ctx.fill();
    }
    /* latitude lines */
    ctx.lineWidth = 0.7;
    var lats = [-0.75, -0.4, 0, 0.4, 0.75];
    for (var la = 0; la < lats.length; la++) {
      var ly = lats[la], lr = Math.sqrt(1 - ly * ly);
      ctx.strokeStyle = "rgba(255,255,255,.13)";
      ctx.beginPath();
      for (var lq = 0; lq <= 72; lq++) {
        var lu = lq / 72 * 6.2832, px = Math.cos(lu) * lr, pz = Math.sin(lu) * lr;
        var qx = px * cyw + pz * syw, qz = -px * syw + pz * cyw;
        var qy = ly * cp - qz * sp, qd = ly * sp + qz * cp;
        var pf = 1 / (1.9 - qd * 0.55);
        var X = cx + qx * R * pf * 1.5, Y = cy + qy * R * pf * 1.5;
        if (lq) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
      }
      ctx.stroke();
    }
    /* scan line */
    var sy0 = cy + Math.sin(now * 0.0011) * R * 1.35;
    var sg = ctx.createLinearGradient(cx - R * 1.6, 0, cx + R * 1.6, 0);
    sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.55)"); sg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = sg; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R * 1.6, sy0); ctx.lineTo(cx + R * 1.6, sy0); ctx.stroke();
    /* orbit rings */
    for (var rg = 0; rg < 2; rg++) {
      ctx.strokeStyle = rg ? "rgba(255,255,255,.2)" : "rgba(255,255,255,.4)";
      ctx.beginPath();
      var rot = ang * (rg ? -1.6 : 2) + rg, tilt = rg ? 1.1 : 0.45;
      for (var q = 0; q <= 90; q++) {
        var u = q / 90 * 6.2832, ox = Math.cos(u) * R * 1.45, oy = Math.sin(u) * R * 1.45 * Math.sin(tilt);
        var rx = ox * Math.cos(rot) - oy * Math.sin(rot), ry = ox * Math.sin(rot) + oy * Math.cos(rot);
        if (q) ctx.lineTo(cx + rx, cy + ry * 0.55); else ctx.moveTo(cx + rx, cy + ry * 0.55);
      }
      ctx.stroke();
    }
  }
  requestAnimationFrame(draw);
})();
