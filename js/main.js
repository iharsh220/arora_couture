/* =========================================================
   ARORA COUTURE — main.js
   GSAP + ScrollTrigger + Lenis
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  $("#year").textContent = new Date().getFullYear();

  const compactLayout = window.matchMedia("(max-width: 1024px)");
  const desktopLayout = "(width > 1024px)";
  const burger = $("#burger");
  const menu = $("#menu");
  let lenis = null;

  const setMenuOpen = (open) => {
    document.body.classList.toggle("menu-open", open);
    menu.inert = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      menu.scrollTop = 0;
      lenis?.stop();
    } else {
      lenis?.start();
    }
  };

  burger.addEventListener("click", () => setMenuOpen(menu.inert));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenuOpen(false);
  }, { capture: true });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || menu.inert) return;
    setMenuOpen(false);
    burger.focus();
  });
  compactLayout.addEventListener("change", (e) => {
    if (!e.matches && !menu.inert) setMenuOpen(false);
  });

  // Fallback: if GSAP failed to load (offline), just show the page.
  if (!window.gsap || !window.ScrollTrigger) {
    window.addEventListener("load", () => {
      $("#loader").remove();
      document.body.classList.remove("is-loading");
      $$(".statement__text .w").forEach((w) => (w.style.opacity = 1));
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------------------------------------------------------
     THEME (system default + icon toggle)
     --------------------------------------------------------- */
  const root = document.documentElement;
  const metaTheme = $('meta[name="theme-color"]');
  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    metaTheme.setAttribute("content", t === "light" ? "#f8f2e9" : "#0f0709");
  };
  applyTheme(root.getAttribute("data-theme") || "dark");
  $("#themeBtn").addEventListener("click", (e) => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    localStorage.setItem("ac-theme", next);
    if (document.startViewTransition && !reduced) {
      const r = e.currentTarget.getBoundingClientRect();
      root.style.setProperty("--vt-x", r.left + r.width / 2 + "px");
      root.style.setProperty("--vt-y", r.top + r.height / 2 + "px");
      document.startViewTransition(() => applyTheme(next));
    } else applyTheme(next);
  });
  // follow the system when the user hasn't picked manually
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    if (!localStorage.getItem("ac-theme")) applyTheme(e.matches ? "light" : "dark");
  });

  /* ---------------------------------------------------------
     TEXT SPLITTING (no plugin needed)
     --------------------------------------------------------- */
  // split into characters (keeps nested <em>)
  function splitChars(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const word = document.createElement("span");
      word.className = "word";
      [...w].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "char";
        c.textContent = ch;
        word.appendChild(c);
      });
      el.appendChild(word);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return $$(".char", el);
  }

  // split into masked words, walking child nodes so <em> keeps its style
  function splitWords(el, cls = "wi", masked = true) {
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(" "));
            const inner = document.createElement("span");
            inner.className = cls;
            inner.textContent = part;
            if (masked) {
              const m = document.createElement("span");
              m.className = "wm";
              m.appendChild(inner);
              frag.appendChild(m);
            } else frag.appendChild(inner);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
      });
    };
    walk(el);
    return $$("." + cls, el);
  }

  $$(".split-lines").forEach((el) => splitWords(el));
  const statementWords = splitWords($("#statement"), "w", false);

  /* ---------------------------------------------------------
     SMOOTH SCROLL (Lenis)
     --------------------------------------------------------- */
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    else $(target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2 || !$(id)) return;
      e.preventDefault();
      scrollTo(id === "#top" ? 0 : id);
    })
  );

  /* ---------------------------------------------------------
     LOADER
     --------------------------------------------------------- */
  const loader = $("#loader");
  const countEl = $("#loaderCount");
  const loaderLogo = $(".loader__mono", loader);
  const loaderTrace = $(".mono-trace", loader);
  const heroImg = $("#heroImg");

  // prep the SVG strokes for drawing
  $$(".loader__mono path, .loader__mono .mono-ring").forEach((p) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
  });

  if (!reduced) {
    gsap.set(loaderTrace, { autoAlpha: 1 });
    gsap.set(".nav", { yPercent: -120 });
    gsap.set(heroImg, { scale: 1.2 });
  }

  // Give the hero image up to 2.2 seconds to load.
  const heroReady = new Promise((res) => {
    if (heroImg.complete) return res();
    heroImg.addEventListener("load", res, { once: true });
    heroImg.addEventListener("error", res, { once: true });
    setTimeout(res, 2200);
  });

  const progress = { v: 0 };
  const renderCount = () => {
    const v = Math.round(progress.v);
    countEl.textContent = String(v).padStart(3, "0");
    gsap.set(".loader__bar i", { scaleX: progress.v / 100 });
  };

  const intro = gsap.timeline({ defaults: { ease: "power3.inOut" } });
  intro
    .to(loaderTrace, { strokeDashoffset: 0, duration: 1.15, ease: "power2.inOut" }, 0)
    .to(".mono-ring", { strokeDashoffset: 0, duration: 0.68, stagger: 0.1 }, 0.35)
    .to(".mono-a", { strokeDashoffset: 0, duration: 0.8 }, 0.15)
    .to(".mono-thread", { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 0.5)
    .from(".mono-bead", { scale: 0, transformOrigin: "center", duration: 0.4, ease: "back.out(3)" }, 0.9)
    .from(".lw-main span", { yPercent: 120, duration: 0.7, stagger: 0.05, ease: "power4.out" }, 0.25)
    .from(".lw-sub", { autoAlpha: 0, letterSpacing: "1.2em", duration: 1, ease: "power3.out" }, 0.45)
    .from(".loader__foot", { autoAlpha: 0, y: 20, duration: 0.6 }, 0.1)
    .to(progress, { v: 90, duration: 1.1, ease: "power2.inOut", onUpdate: renderCount }, 0);
  if (reduced) intro.progress(1);

  Promise.all([heroReady, intro]).then(() => {
    if (reduced) {
      finishLoader();
      return;
    }
    gsap.to(progress, { v: 100, duration: 0.3, ease: "power2.out", onUpdate: renderCount, onComplete: exitLoader });
  });

  function finishLoader() {
    loader.remove();
    document.body.classList.remove("is-loading");
    lenis?.start();
    ScrollTrigger.refresh();
  }

  function exitLoader() {
    const logo = loaderLogo.getBoundingClientRect();
    const x = logo.left + logo.width / 2;
    const y = logo.top + logo.height / 2;
    const radius = Math.hypot(Math.max(x, loader.clientWidth - x), Math.max(y, loader.clientHeight - y)) + 2;
    gsap.set(loader, { "--reveal-x": x + "px", "--reveal-y": y + "px", "--reveal-radius": "0px" });
    loader.classList.add("is-revealing");

    const tl = gsap.timeline({ onComplete: finishLoader });
    tl.to(loaderTrace, { autoAlpha: 0, duration: 0.28 }, 0)
      .to(".lw-main span", { yPercent: -120, duration: 0.4, stagger: 0.025, ease: "power3.in" }, 0)
      .to([".lw-sub", ".loader__bar", ".loader__foot"], { autoAlpha: 0, duration: 0.3 }, 0)
      .to(loaderLogo, { scale: 0.82, autoAlpha: 0, duration: 0.38, ease: "power2.in" }, 0.08)
      .to(loader, { "--reveal-radius": radius + "px", duration: 1.05, ease: "power3.inOut" }, 0.18)
      .to(".loader__edge", { opacity: 0.85, duration: 0.3 }, 0.18)
      .to(".loader__edge", { opacity: 0, duration: 0.42 }, 0.8)
      .to(heroImg, { scale: 1, duration: 1.05, ease: "expo.out" }, 0.18)
      .to(".nav", { yPercent: 0, duration: 0.5, ease: "expo.out", clearProps: "transform" }, 0.73);
  }

  /* ---------------------------------------------------------
     SCROLL ANIMATIONS
     --------------------------------------------------------- */
  // Hero parallax out
  gsap.to(heroImg, { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__content", { y: -140, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: true } });

  // Statement — words light up while scrolling
  gsap.to(statementWords, {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: ".statement", start: "top 75%", end: "bottom 60%", scrub: 1 },
  });
  gsap.from(".statement__sign", { autoAlpha: 0, y: 30, duration: 1.2, scrollTrigger: { trigger: ".statement__sign", start: "top 90%" } });

  // Masked word titles
  $$(".split-lines").forEach((el) => {
    gsap.from($$(".wi", el), {
      yPercent: 115, rotate: 4, duration: 1.3, stagger: 0.05, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  // Generic fade-ups
  $$(".fade-up").forEach((el) => {
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  // Eyebrows: line grows
  $$(".eyebrow:not(.hero__eyebrow)").forEach((el) => {
    gsap.from($$(".line", el), { scaleX: 0, transformOrigin: "left", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } });
    gsap.from(el, { autoAlpha: 0, x: -20, duration: 1, scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  // Story image — arch reveal + inner parallax
  gsap.fromTo(".reveal-img", { clipPath: "inset(100% 0% 0% 0% round 300px 300px 6px 6px)" }, {
    clipPath: "inset(0% 0% 0% 0% round 300px 300px 6px 6px)", duration: 1.8, ease: "expo.inOut",
    scrollTrigger: { trigger: ".story", start: "top 75%" },
  });
  gsap.fromTo(".reveal-img img", { yPercent: -20 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".story__media", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".story__badge", { scale: 0, rotate: -120, duration: 1.4, ease: "back.out(1.6)", scrollTrigger: { trigger: ".story__media", start: "top 50%" } });

  // Counters
  $$("[data-count]").forEach((el) => {
    const end = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: end, duration: 2.2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" }, onUpdate: () => (el.textContent = Math.round(o.v)) });
  });

  // Collection — vertical page scrolling drives the horizontal track.
  const mm = gsap.matchMedia();
  const collection = $("#collection");
  const track = $("#hTrack");
  collection.classList.add("is-scroll-driven");

  mm.add({ desktop: desktopLayout, compact: compactLayout.media }, ({ conditions }) => {
    const dist = () => Math.max(0, track.offsetWidth - collection.clientWidth);
    const h = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: collection, start: "top top", end: () => "+=" + dist(),
        pin: true, scrub: conditions.desktop ? 1 : true,
        invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1,
        onUpdate: (st) => gsap.set("#hProgress", { scaleX: st.progress }),
      },
    });

    if (!conditions.desktop) return;
    $$(".look").forEach((look, i) => {
      gsap.fromTo($(".look__img img", look), { xPercent: -14 }, {
        xPercent: 0, ease: "none",
        scrollTrigger: { trigger: look, containerAnimation: h, start: "left right", end: "right left", scrub: true },
      });
      gsap.from(look, {
        y: i % 2 ? -80 : 80, rotate: i % 2 ? -3 : 3, autoAlpha: 0, duration: 1.2, ease: "power3.out",
        scrollTrigger: { trigger: look, containerAnimation: h, start: "left 95%" },
      });
    });
  });

  // Craft cards
  gsap.from(".card", {
    y: 80, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: "power3.out",
    scrollTrigger: { trigger: ".craft__grid", start: "top 82%" },
  });
  gsap.fromTo(".card svg *", { strokeDasharray: 200, strokeDashoffset: 200 }, {
    strokeDashoffset: 0, duration: 2.2, stagger: 0.04, ease: "power2.out",
    scrollTrigger: { trigger: ".craft__grid", start: "top 80%" },
  });

  // Film — window opens to full screen
  mm.add(desktopLayout, () => {
    const film = gsap.timeline({
      scrollTrigger: { trigger: ".film", start: "top top", end: "+=110%", pin: true, scrub: 1 },
    });
    film
      .to("#filmFrame", { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }, 0)
      .to("#filmFrame video", { scale: 1, ease: "none" }, 0)
      .from(".film__quote .script", { autoAlpha: 0, y: 40, ease: "power2.out", duration: 0.4 }, 0.35)
      .from(".film__quote p", { autoAlpha: 0, y: 60, ease: "power2.out", duration: 0.45 }, 0.45);
  });

  // Process — gold line draws, dots light up
  gsap.to("#processLine", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".process__list", start: "top 60%", end: "bottom 60%", scrub: true } });
  $$(".step").forEach((step) => {
    ScrollTrigger.create({ trigger: step, start: "top 62%", toggleClass: "is-on" });
    gsap.from(step, { x: 60, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: step, start: "top 85%" } });
  });

  // Appointment bg parallax + form
  gsap.fromTo(".appoint__bg img", { yPercent: -15 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".appoint", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".form", { y: 80, autoAlpha: 0, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: ".form", start: "top 88%" } });

  // Footer big wordmark
  $$(".footer__big > *").forEach((el) => splitChars(el));
  gsap.from(".footer__big .char", {
    yPercent: 100, autoAlpha: 0, duration: 1.2, stagger: 0.04, ease: "expo.out",
    scrollTrigger: { trigger: ".footer__big", start: "top 95%" },
  });

  /* ---------------------------------------------------------
     TESTIMONIALS
     --------------------------------------------------------- */
  const words = $$("#words .word"), dots = $$("#wordsDots button");
  let wi = 0, wTimer;
  const showWord = (n) => {
    if (n === wi) return;
    const prev = words[wi];
    wi = n;
    gsap.to(prev, { autoAlpha: 0, y: -20, duration: 0.6, ease: "power2.in" });
    gsap.fromTo(words[wi], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.5, ease: "power3.out" });
    words.forEach((w, i) => w.classList.toggle("is-active", i === wi));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === wi));
  };
  const autoplay = () => { clearInterval(wTimer); wTimer = setInterval(() => showWord((wi + 1) % words.length), 5500); };
  dots.forEach((d, i) => d.addEventListener("click", () => { showWord(i); autoplay(); }));
  autoplay();

  /* ---------------------------------------------------------
     NAV + MENU
     --------------------------------------------------------- */
  const nav = $("#nav");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 60);
    nav.classList.toggle("is-hidden", y > lastY && y > 400 && !document.body.classList.contains("menu-open"));
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  burger.addEventListener("click", () => {
    if (!menu.inert && !reduced) {
      gsap.fromTo(".menu a", { yPercent: 80 }, { yPercent: 0, stagger: 0.07, duration: 0.9, ease: "expo.out", overwrite: true });
    }
  });

  /* ---------------------------------------------------------
     CURSOR + MAGNETIC BUTTONS
     --------------------------------------------------------- */
  if (!isTouch) {
    const cursor = $(".cursor");
    const dx = gsap.quickTo(".cursor__dot", "x", { duration: 0.1 }), dy = gsap.quickTo(".cursor__dot", "y", { duration: 0.1 });
    const rx = gsap.quickTo(".cursor__ring", "x", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(".cursor__ring", "y", { duration: 0.5, ease: "power3" });
    window.addEventListener("mousemove", (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$("[data-cursor='view']").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-view"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-view"));
    });
    $$("a, button, input, select, textarea").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-link"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-link"));
    });

    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.6, ease: "power3.out" });
      });
      el.addEventListener("mouseleave", () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.35)" }));
    });
  }

  /* ---------------------------------------------------------
     GOLD DUST (hero canvas)
     --------------------------------------------------------- */
  const canvas = $("#dust"), ctx = canvas.getContext("2d");
  let W, H, dpr, parts = [], dustOn = true;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const spawn = (anyY) => ({
    x: Math.random() * W, y: anyY ? Math.random() * H : H + 10,
    r: Math.random() * 1.6 + 0.3, vy: Math.random() * 0.35 + 0.08, vx: (Math.random() - 0.5) * 0.2,
    a: Math.random() * Math.PI * 2, s: Math.random() * 0.02 + 0.006,
  });
  // pre-rendered glowing dot: drawing an image is far cheaper than shadowBlur
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const sg = sprite.getContext("2d"), grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,240,200,1)");
  grad.addColorStop(0.25, "rgba(232,207,148,0.8)");
  grad.addColorStop(1, "rgba(232,190,110,0)");
  sg.fillStyle = grad; sg.fillRect(0, 0, 32, 32);
  resize();
  parts = Array.from({ length: W < 700 ? 22 : 45 }, () => spawn(true));
  window.addEventListener("resize", resize);
  const draw = () => {
    if (dustOn && !reduced && !document.hidden) {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y -= p.vy; p.x += p.vx + Math.sin(p.a) * 0.15; p.a += p.s;
        if (p.y < -10) Object.assign(p, spawn(false));
        ctx.globalAlpha = 0.4 + Math.sin(p.a * 2) * 0.3;
        const d = p.r * 7;
        ctx.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  };
  draw();

  /* play/pause videos & dust only when visible (performance) */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const v = en.target.tagName === "VIDEO" ? en.target : $("video", en.target);
      if (en.target.classList.contains("hero")) dustOn = en.isIntersecting;
      if (!v) return;
      if (en.isIntersecting) v.play?.().catch(() => {});
      else v.pause?.();
    });
  });
  io.observe($(".hero"));
  io.observe($(".film video"));

  /* ---------------------------------------------------------
     FORM (front-end only — connect to your backend / WhatsApp)
     --------------------------------------------------------- */
  $("#form").addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = $("#formOk");
    ok.style.display = "block";
    gsap.from(ok, { autoAlpha: 0, y: 20, duration: 0.8 });
    e.target.reset();
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
