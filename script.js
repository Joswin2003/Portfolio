/* =========================================================
   Joswin C D — portfolio interactions
   GSAP + ScrollTrigger + Lenis when available, plain fallback
   ========================================================= */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);

  /* ---------- clock + year ---------- */
  var cardClock = $("#cardClock");
  var footClock = $("#footClock");
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  function tickClock() {
    var t = timeFmt.format(new Date()) + " IST";
    if (cardClock) cardClock.textContent = t;
    if (footClock) footClock.textContent = t;
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* ---------- header scroll state + progress ---------- */
  var head = $("#siteHead");
  var bar = $("#progressBar");
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (head) head.classList.toggle("scrolled", y > 30);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = $("#burger");
  var menu = $("#menu");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    if (burger) burger.setAttribute("aria-expanded", open ? "true" : "false");
    if (menu) menu.setAttribute("aria-hidden", open ? "false" : "true");
    if (window.__lenis) { open ? window.__lenis.stop() : window.__lenis.start(); }
  }
  if (burger) {
    burger.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
  }
  if (menu) $$("a", menu).forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });

  /* ---------- smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    window.__lenis = lenis;
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (hasGSAP) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.lagSmoothing(0);
    }
  }

  if (hasGSAP) window.gsap.registerPlugin(window.ScrollTrigger);

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -60, duration: 1.15 });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------- active nav link ---------- */
  var ids = ["home", "profile", "stack", "log", "labs", "projects", "credentials", "contact"];
  var secs = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var navLinks = $$(".nav a");
  if ("IntersectionObserver" in window && secs.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { navObs.observe(s); });
  }

  /* ---------- motion ---------- */
  if (hasGSAP && !reduce) {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    gsap.set(".display .line > span", { yPercent: 112, z: -90, rotationX: -18 });
    gsap.to(".display .line > span", {
      yPercent: 0,
      z: 0,
      rotationX: 0,
      duration: 1.4,
      ease: "expo.out",
      stagger: 0.1,
      delay: 0.15
    });
    gsap.set(".display .line", { z: function (i) { return 16 + i * 26; } });
    gsap.from("[data-hero]", {
      y: 26,
      opacity: 0,
      duration: 0.95,
      ease: "power3.out",
      stagger: 0.12,
      delay: 0.45
    });
    gsap.from(".stamp", { opacity: 0, scale: 0.8, duration: 1.1, ease: "power2.out", delay: 0.8 });
    gsap.from(".ticker", { opacity: 0, duration: 0.8, delay: 1.1 });

    /* section reveals */
    $$("[data-reveal]").forEach(function (el) {
      gsap.from(el, {
        y: 34,
        z: -70,
        rotationX: 8,
        transformOrigin: "50% 0%",
        transformPerspective: 1000,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { trigger: el, start: "top 92%", once: true }
      });
    });

    /* layered headline depth */
    $$(".display .line").forEach(function (line, i) {
      gsap.to(line, {
        y: -(14 + i * 9),
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.4 }
      });
    });

    /* horizontal labs */
    var mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", function () {
      var viewport = $("#labsViewport");
      var track = $("#labsTrack");
      if (!viewport || !track) return;
      viewport.classList.add("is-horiz");

      var distance = function () {
        return Math.max(0, track.scrollWidth - viewport.clientWidth + 8);
      };

      /* curve the row into a 3D shelf */
      var panels = $$(".lab-panel", track);
      var curve = function () {
        var mid = window.innerWidth / 2;
        panels.forEach(function (p) {
          var r = p.getBoundingClientRect();
          var off = (r.left + r.width / 2 - mid) / window.innerWidth;
          var n = Math.max(-1, Math.min(1, off));
          gsap.set(p, {
            rotationY: n * 20,
            z: -Math.abs(n) * 120,
            transformPerspective: 1400
          });
        });
      };
      curve();

      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: "none",
        onUpdate: curve,
        scrollTrigger: {
          trigger: ".labs",
          start: "top top",
          end: function () { return "+=" + (distance() + window.innerHeight * 0.55); },
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onRefresh: curve
        }
      });

      return function () {
        viewport.classList.remove("is-horiz");
        gsap.set(panels, { clearProps: "all" });
        gsap.set(track, { clearProps: "transform" });
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
      };
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  } else {
    /* no GSAP: keep everything visible */
    $$(".display .line > span").forEach(function (el) { el.style.transform = "none"; });
    $$("[data-reveal]").forEach(function (el) { el.style.opacity = "1"; });
  }

  /* ---------- custom cursor ---------- */
  var cursor = $("#cursor");
  var label = $("#cursorLabel");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (cursor && fine && !reduce) {
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2, tx = cx, ty = cy;
    document.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add("on");
    }, { passive: true });

    (function loop() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();

    var cursors = {
      mail: "write",
      call: "call",
      open: "open",
      go: "go",
      read: "read",
      top: "top"
    };
    $$("[data-cursor]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        var text = cursors[el.getAttribute("data-cursor")] || "";
        if (label) label.textContent = text;
        cursor.classList.add("active");
      });
      el.addEventListener("mouseleave", function () {
        cursor.classList.remove("active");
      });
    });

    $$('a[href^="mailto:"]').forEach(function (a) {
      if (a.hasAttribute("data-cursor")) return;
      a.setAttribute("data-cursor", "mail");
    });
  }

  /* ---------- minimal 3D tilt ---------- */
  var pointerFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (pointerFine && !reduce) {
    var bindTilt = function (el, max) {
      var raf = 0, nx = 0, ny = 0;
      var apply = function () {
        raf = 0;
        el.style.setProperty("--rx", (ny * -max).toFixed(2) + "deg");
        el.style.setProperty("--ry", (nx * max).toFixed(2) + "deg");
        el.style.setProperty("--mx", (50 + nx * 45).toFixed(1) + "%");
        el.style.setProperty("--my", (50 + ny * 45).toFixed(1) + "%");
      };
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        nx = 0; ny = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    };

    $$("[data-tilt]").forEach(function (el) {
      bindTilt(el, parseFloat(el.getAttribute("data-tilt")) || 6);
    });


    var heroEl = $(".hero");
    if (heroEl) {
      heroEl.addEventListener("pointermove", function (e) {
        var r = heroEl.getBoundingClientRect();
        var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        heroEl.style.setProperty("--gx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        heroEl.style.setProperty("--gy", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
        var stage = $(".hero-grid");
        if (stage) {
          stage.style.setProperty("--stage-ry", (nx * 4.5).toFixed(2) + "deg");
          stage.style.setProperty("--stage-rx", (-ny * 3).toFixed(2) + "deg");
        }
      }, { passive: true });
    }
  }

  /* ---------- one job open at a time ---------- */
  var jobs = $$(".job");
  jobs.forEach(function (job) {
    job.addEventListener("toggle", function () {
      if (!job.open) return;
      jobs.forEach(function (other) { if (other !== job) other.open = false; });
    });
  });
})();
