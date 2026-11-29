(() => {
  const S = window.SITE || {};
  const BASE = document.documentElement.dataset.base || ""; // "../" on case-study pages
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)").matches;
  const L = S.links || {};

  /*  ── Analytics (loaded only after consent) ────────────────────────────  */
  const A = S.analytics || {};
  const temAnalytics = Boolean(A.ga4 || A.clarity);
  const CHAVE_CONSENT = "pablux-analytics";
  let consentido = false;

  const track = (evento, params = {}) => {
    if (!consentido) return;
    if (window.gtag) window.gtag("event", evento, params);
    if (window.clarity) window.clarity("event", evento);
  };
  window.pabluxTrack = track;

  const carregarAnalytics = () => {
    consentido = true;
    if (A.ga4) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(A.ga4)}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", A.ga4, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    }
    if (A.clarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", A.clarity);
    }
  };

  if (temAnalytics) {
    let escolha = null;
    try { escolha = localStorage.getItem(CHAVE_CONSENT); } catch (e) {}
    if (escolha === "yes") carregarAnalytics();
    else if (escolha !== "no") {
      const aviso = document.querySelector("[data-consentimento]");
      if (aviso) {
        aviso.hidden = false;
        const fechar = (v) => { try { localStorage.setItem(CHAVE_CONSENT, v); } catch (e) {} aviso.hidden = true; if (v === "yes") carregarAnalytics(); };
        aviso.querySelector("[data-aceitar]").addEventListener("click", () => fechar("yes"));
        aviso.querySelector("[data-recusar]").addEventListener("click", () => fechar("no"));
      }
    }
  }

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-track]");
    if (!el) return;
    track(el.dataset.track, { label: el.dataset.label || el.textContent.trim().slice(0, 60), link_url: el.href || undefined });
  });

  /*  ── Light / dark mode ────────────────────────────────────────────────  */
  const raiz = document.documentElement;
  const botaoTema = document.querySelector("[data-tema-botao]");
  const rotularTema = () => {
    if (!botaoTema) return;
    const claro = raiz.dataset.theme === "light";
    botaoTema.setAttribute("aria-label", claro ? "Switch to dark mode" : "Switch to light mode");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = claro ? "#EEF2F7" : "#030712";
  };
  if (botaoTema) {
    botaoTema.addEventListener("click", () => {
      raiz.dataset.theme = raiz.dataset.theme === "light" ? "dark" : "light";
      try { localStorage.setItem("pablux-theme", raiz.dataset.theme); } catch (e) {}
      rotularTema();
      track("theme_toggle", { theme: raiz.dataset.theme });
    });
    rotularTema();
  }

  /*  ── Links from config.js (hidden while empty) ────────────────────────  */
  const ligar = (chave, url) => {
    document.querySelectorAll(`[data-link="${chave}"]`).forEach((box) => {
      if (!url) return;
      box.hidden = false;
      const a = box.matches("a") ? box : box.querySelector("a");
      if (a) a.href = url;
    });
  };
  ligar("linkedin", L.linkedin);
  ligar("github", L.github);
  if (L.curriculo) {
    const url = /^https?:/.test(L.curriculo) ? L.curriculo : BASE + L.curriculo;
    document.querySelectorAll("[data-curriculo]").forEach((a) => { a.href = url; a.hidden = false; a.setAttribute("download", ""); });
    document.querySelectorAll("[data-curriculo-item]").forEach((li) => (li.hidden = false));
  }
  if (L.foto) {
    const fig = document.querySelector("[data-foto]");
    if (fig) { fig.querySelector("img").src = BASE + L.foto; fig.hidden = false; }
  }

  /*  ── Scroll-driven video ──────────────────────────────────────────────  */
  const cine = document.querySelector(".cine");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = BASE + (celular ? S.frames.mobile : S.frames.desktop);
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = [...cine.querySelectorAll(".momento")];
    const hud = cine.querySelector(".cine-hud-barra");
    let alvo = 0, atual = 0, desenhado = -1;

    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };

    // Load in passes (every 8th, then every 4th…) so the whole film is covered early
    carregar(0);
    if (!reduzir) {
      const fila = [];
      const vistos = new Set();
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!vistos.has(i)) { vistos.add(i); fila.push(i); }
      let k = 0;
      const lote = () => { for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); };
      lote();
    }

    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (pronto(i - d)) return i - d;
        if (pronto(i + d)) return i + d;
      }
      return -1;
    };

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1;
      desenhar(Math.round(atual), true);
    };

    function desenhar(i, forcar) {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j];
      const cw = canvas.width, ch = canvas.height;
      const escala = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // "cover"
      const w = img.naturalWidth * escala, h = img.naturalHeight * escala;
      // On narrow screens, keep the astronaut in frame: the focus starts right of centre and drifts to the centre
      const foco = cw / ch < 1 ? 0.68 - 0.18 * (j / (total - 1)) : 0.5; // must match the hero layers (app.js · Hero)
      ctx.drawImage(img, (cw - w) * foco, (ch - h) / 2, w, h);
      desenhado = j;
    }

    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (curso || 1)));
    };

    const atualizarMomentos = (p) => {
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
        m.classList.toggle("ativo", p >= de && (p < ate || (ate >= 1 && p >= 1)));
      }
      cine.classList.toggle("andou", p > 0.02);
      if (hud) hud.style.setProperty("--p", p.toFixed(3));
    };

    const quadro = () => {
      // With the layered hero, the film holds on frame 1 while the layers cross-fade into it (first 5% of the scroll)
      const ESPERA = document.querySelector("[data-heroi]") && !reduzir ? 0.05 : 0;
      const pr = progresso();
      alvo = Math.max(0, (pr - ESPERA) / (1 - ESPERA)) * (total - 1);
      atual += (alvo - atual) * 0.18; // smoothing: feels like film, not slides
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      atualizarMomentos(pr);
      requestAnimationFrame(quadro);
    };

    addEventListener("resize", ajustar);
    ajustar();
    if (reduzir) atualizarMomentos(0);
    else requestAnimationFrame(quadro);
  }


  /*  ── Hero · Digital Explorer idle + orbiting software tiles  ───────────
     The layers (plate + transparent character + tiles) are an exact copy of frame 1 of the film.
     While the visitor is at the top they float/orbit; as scrolling starts (p 0 → FASE) the float
     eases to zero, the tiles drift outwards and fade, and the layers cross-fade into the film.  */
  const heroi = document.querySelector("[data-heroi]");
  if (heroi && cine) {
    const FASE = 0.05;                       // share of the film's scroll used for the hand-off
    const IMG_R = 1920 / 1080;               // aspect ratio of the hero master
    const CENTRO = [0.72, 0.5];            // orbit centre in image fractions (the explorer's torso)
    const personagem = heroi.querySelector(".heroi-personagem");
    const tras = heroi.querySelector(".heroi-orbitas--tras");
    const frente = heroi.querySelector(".heroi-orbitas--frente");
    const todos = [...heroi.querySelectorAll(".orb-tile")];
    const estreito = () => innerWidth / innerHeight < 1;
    // three inclined orbits: radii in fractions of the image height, tilt in degrees, angular speed (rad/ms)
    const ORBITAS = [
      { rx: 0.40, ry: 0.10, tilt: -14, v: 0.00013 },
      { rx: 0.55, ry: 0.15, tilt: 8, v: -0.00009 },
      { rx: 0.30, ry: 0.08, tilt: -34, v: 0.00018 },
    ];
    let tiles = [];
    const distribuir = () => {
      const ativos = estreito() ? todos.filter((_, i) => i % 2 === 0) : todos;
      todos.forEach((t) => (t.style.display = ativos.includes(t) ? "" : "none"));
      tiles = ativos.map((el, i) => {
        const o = i % ORBITAS.length, nOrb = Math.ceil(ativos.length / ORBITAS.length);
        return { el, o, a0: (Math.floor(i / ORBITAS.length) / nOrb) * Math.PI * 2 + o * 0.9 };
      });
    };
    let W = 0, H = 0, esc = 1, offX = 0, offY = 0, foco = 0.5;
    const medir = () => {
      W = heroi.clientWidth; H = heroi.clientHeight;
      foco = estreito() ? 0.68 : 0.5;          // same framing rule as the film canvas
      heroi.style.setProperty("--foco-x", `${foco * 100}%`);
      const iw = H * IMG_R > W ? H * IMG_R : W, ih = iw / IMG_R;
      esc = ih; offX = (W - iw) * foco; offY = (H - ih) / 2;
      const cx = offX + CENTRO[0] * iw, cy = offY + CENTRO[1] * ih;
      personagem.style.setProperty("--ox", `${cx}px`); personagem.style.setProperty("--oy", `${cy}px`);
      // orbit paths: back half behind the explorer, front half in front of him
      const arco = (ob, de, ate) => {
        const r = (ob.tilt * Math.PI) / 180, pts = [];
        for (let k = 0; k <= 48; k++) {
          const t = de + ((ate - de) * k) / 48;
          const x = ob.rx * esc * Math.cos(t), y = ob.ry * esc * Math.sin(t);
          pts.push(`${(cx + x * Math.cos(r) - y * Math.sin(r)).toFixed(1)},${(cy + x * Math.sin(r) + y * Math.cos(r)).toFixed(1)}`);
        }
        return `<path d="M${pts.join(" L")}"/>`;
      };
      tras.setAttribute("viewBox", `0 0 ${W} ${H}`); frente.setAttribute("viewBox", `0 0 ${W} ${H}`);
      tras.innerHTML = ORBITAS.map((ob) => arco(ob, Math.PI, Math.PI * 2)).join("");
      frente.innerHTML = ORBITAS.map((ob) => arco(ob, 0, Math.PI)).join("");
      return { cx, cy };
    };
    let centro = { cx: 0, cy: 0 };
    const reposicionar = () => { distribuir(); centro = medir(); };
    reposicionar();
    addEventListener("resize", reposicionar);

    let visivel = true, relogio = 0, ultimo = 0;
    new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(heroi);
    const quadroHeroi = (agora) => {
      const dt = Math.min(64, agora - (ultimo || agora)); ultimo = agora;
      const r = cine.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / ((cine.offsetHeight - innerHeight) || 1)));
      const t = reduzir ? 0 : Math.min(1, p / FASE);
      const suave = t * t * (3 - 2 * t);           // smoothstep
      const fade = Math.max(0, (t - 0.35) / 0.65);  // cross-fade starts once the explorer is aligned with frame 1
      heroi.style.setProperty("--t", (fade * fade * (3 - 2 * fade)).toFixed(3));
      if (visivel && t < 1 && !document.hidden) {
        if (!reduzir) relogio += dt;
        const amp = 1 - Math.min(1, t * 2);        // idle float settles in the first half of the hand-off, so the layers align before fading
        const ciclo = (relogio / 7000) * Math.PI * 2;
        personagem.style.setProperty("--fy", `${(Math.sin(ciclo) * 12 * amp).toFixed(2)}px`);
        personagem.style.setProperty("--fr", `${(Math.sin(ciclo + 1.2) * 1.4 * amp).toFixed(3)}deg`);
        const expandir = 1 + suave * 0.7;          // tiles drift outwards…
        for (const tl of tiles) {
          const ob = ORBITAS[tl.o], ang = tl.a0 + relogio * ob.v, rad = (ob.tilt * Math.PI) / 180;
          const x = ob.rx * esc * expandir * Math.cos(ang), y = ob.ry * esc * expandir * Math.sin(ang);
          const px = centro.cx + x * Math.cos(rad) - y * Math.sin(rad);
          const py = centro.cy + x * Math.sin(rad) + y * Math.cos(rad) + Math.sin(ciclo) * 12 * amp;
          const frenteDe = Math.sin(ang) > 0;      // lower half of the inclined ring = nearer to camera
          const prof = (Math.sin(ang) + 1) / 2;
          tl.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${(0.72 + prof * 0.4).toFixed(3)})`;
          tl.el.style.zIndex = frenteDe ? 4 : 1;
          tl.el.style.opacity = ((0.55 + prof * 0.45) * (1 - suave)).toFixed(3);   // …and fade out
        }
      }
      requestAnimationFrame(quadroHeroi);
    };
    requestAnimationFrame(quadroHeroi);
  }

  /*  ── Light parallax on the art ────────────────────────────────────────  */
  const artes = reduzir ? [] : [...document.querySelectorAll(".arte")];
  if (artes.length) {
    const mover = () => {
      for (const a of artes) {
        const r = a.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        a.style.transform = `translate3d(0, ${(c * -60).toFixed(1)}px, 0) scale(1.08)`;
      }
    };
    addEventListener("scroll", () => requestAnimationFrame(mover), { passive: true });
    mover();
  }

  /*  ── Header, reveal and year ──────────────────────────────────────────  */
  const topo = document.querySelector(".topo");
  const whats = document.querySelector(".whats");
  const temCine = Boolean(cine);
  let formNaTela = false; // the floating button steps aside so it never covers "Send"
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 40);
    whats && whats.classList.toggle("visivel", scrollY > (temCine ? innerHeight * 0.6 : 200) && !formNaTela);
  };
  const formEl = document.querySelector(".form");
  if (formEl) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; aoRolar(); }).observe(formEl);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".revelar, .arte").forEach((el) => io.observe(el));
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /*  ── Mission brief: digital ecosystem (nodes orbit "Pablux", names on hover/focus)  */
  const eco = document.querySelector("[data-eco]");
  if (eco) {
    const nos = [...eco.querySelectorAll(".eco-no")];
    const raios = [...eco.querySelectorAll(".eco-raios line")];
    const legenda = document.querySelector("[data-eco-legenda]");
    const padrao = legenda ? legenda.textContent : "";
    const orb = [[72, 30], [128, 62]]; // matches the SVG ellipses (viewBox 300x200)
    const base = nos.map((_, i) => ({ o: orb[i % 2], a: (i * Math.PI * 2) / nos.length + (i % 2) * 0.5, v: i % 2 ? 0.00006 : 0.0001 }));
    let visivel = false, pausa = false;
    new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(eco);
    const posicionar = (t) => {
      nos.forEach((no, i) => {
        const b = base[i], ang = b.a + (reduzir ? 0 : t * b.v);
        const x = 150 + b.o[0] * Math.cos(ang), y = 100 + b.o[1] * Math.sin(ang);
        const frente = (Math.sin(ang) + 1) / 2;
        no.style.left = `${x / 3}%`; no.style.top = `${y / 2}%`;
        no.style.setProperty("--s", (0.8 + frente * 0.35).toFixed(3));
        no.style.setProperty("--o", (0.6 + frente * 0.4).toFixed(3));
        no.style.setProperty("--z", frente > 0.5 ? 3 : 1);
        const r = raios[i];
        if (r) { r.setAttribute("x1", 150); r.setAttribute("y1", 100); r.setAttribute("x2", x.toFixed(1)); r.setAttribute("y2", y.toFixed(1)); }
      });
    };
    let tempo = 0, ultimo = 0;
    const girar = (t) => { const dt = t - (ultimo || t); ultimo = t; if (visivel && !pausa) { tempo += dt; posicionar(tempo); } requestAnimationFrame(girar); };
    posicionar(0);
    if (!reduzir) requestAnimationFrame(girar);
    const mostrar = (no, on) => {
      const i = nos.indexOf(no);
      no.classList.toggle("ativo", on);
      raios[i] && raios[i].classList.toggle("ativo", on);
      pausa = on;
      if (legenda) legenda.textContent = on ? no.dataset.nome : padrao;
    };
    nos.forEach((no) => {
      no.addEventListener("pointerenter", () => mostrar(no, true));
      no.addEventListener("pointerleave", () => mostrar(no, false));
      no.addEventListener("focus", () => mostrar(no, true));
      no.addEventListener("blur", () => mostrar(no, false));
    });
  }

  /*  ── Mission brief: the explorer follows the pointer a little (parallax)  */
  if (!reduzir && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll("[data-parallax]").forEach((card) => {
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--px", `${(((ev.clientX - r.left) / r.width - 0.5) * -14).toFixed(1)}px`);
        card.style.setProperty("--py", `${(((ev.clientY - r.top) / r.height - 0.5) * -10).toFixed(1)}px`);
      });
      card.addEventListener("pointerleave", () => { card.style.removeProperty("--px"); card.style.removeProperty("--py"); });
    });
  }

  /*  ── Starfield: slow drift, depth parallax with the scroll ─────────────  */
  const ceu = document.querySelector(".estrelas");
  if (ceu) {
    const c2 = ceu.getContext("2d");
    let estrelas = [], W = 0, H = 0, ativo = true, dpr = 1;
    const semear = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = ceu.width = Math.round(innerWidth * dpr); H = ceu.height = Math.round(innerHeight * dpr);
      const n = Math.round(Math.min(220, (innerWidth * innerHeight) / 7000));
      estrelas = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, z: Math.random(), // z = depth (0 far … 1 near)
        f: Math.random() * Math.PI * 2,
      }));
    };
    const pintar = (t) => {
      c2.clearRect(0, 0, W, H);
      const rgb = getComputedStyle(raiz).getPropertyValue("--estrela").trim() || "224, 242, 254";
      const sy = scrollY * dpr;
      for (const e of estrelas) {
        const y = (((e.y - sy * (0.02 + e.z * 0.08)) % H) + H) % H;
        const x = reduzir ? e.x : (e.x + t * 0.004 * (0.2 + e.z)) % W;
        const brilho = 0.25 + e.z * 0.55 + (reduzir ? 0 : Math.sin(t * 0.0012 + e.f) * 0.12);
        c2.fillStyle = `rgba(${rgb}, ${Math.max(0, brilho).toFixed(2)})`;
        const r = (0.4 + e.z * 1.1) * dpr;
        c2.fillRect(x, y, r, r);
      }
    };
    const loop = (t) => { if (ativo) pintar(t); requestAnimationFrame(loop); };
    semear();
    addEventListener("resize", () => { semear(); pintar(performance.now()); });
    document.addEventListener("visibilitychange", () => (ativo = !document.hidden));
    if (reduzir) { pintar(0); addEventListener("scroll", () => pintar(0), { passive: true }); }
    else requestAnimationFrame(loop);
  }

  /*  ── Universe of expertise: planets on slow orbits, linked to the cards  */
  const universo = document.querySelector(".universo");
  if (universo) {
    const planetas = [...universo.querySelectorAll(".planeta")];
    const orbitas = [[200, 62], [320, 100], [440, 138]]; // matches the SVG ellipses (viewBox 1000x500)
    const base = planetas.map((_, i) => ({ o: orbitas[i % 3], a: (i * Math.PI) / 3 + (i % 3) * 0.7, v: [0.00011, 0.00007, 0.00005][i % 3] }));
    let visivel = false;
    new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(universo);
    const posicionar = (t) => {
      planetas.forEach((pl, i) => {
        const b = base[i], ang = b.a + (reduzir ? 0 : t * b.v);
        const x = 500 + b.o[0] * Math.cos(ang), y = 250 + b.o[1] * Math.sin(ang);
        const frente = (Math.sin(ang) + 1) / 2; // 0 behind the core … 1 in front
        pl.style.left = `${x / 10}%`; pl.style.top = `${y / 5}%`;
        pl.style.setProperty("--s", (0.78 + frente * 0.32).toFixed(3));
        pl.style.setProperty("--o", (0.55 + frente * 0.45).toFixed(3));
        pl.style.setProperty("--z", frente > 0.5 ? 3 : 1);
      });
    };
    const girar = (t) => { if (visivel) posicionar(t); requestAnimationFrame(girar); };
    posicionar(0);
    if (!reduzir) requestAnimationFrame(girar);
    const destacar = (chave, on) => {
      universo.querySelector(`[data-planeta="${chave}"]`)?.classList.toggle("ativo", on);
      document.querySelector(`[data-disciplina="${chave}"]`)?.classList.toggle("ativo", on);
    };
    document.querySelectorAll("[data-disciplina]").forEach((card) => {
      const k = card.dataset.disciplina;
      card.addEventListener("pointerenter", () => destacar(k, true));
      card.addEventListener("pointerleave", () => destacar(k, false));
    });
    planetas.forEach((pl) => {
      const k = pl.dataset.planeta;
      pl.addEventListener("pointerenter", () => destacar(k, true));
      pl.addEventListener("pointerleave", () => destacar(k, false));
    });
  }

  /*  ── Missions: real screenshots + gentle 3D tilt ──────────────────────  */
  const capturas = S.capturas || {};
  document.querySelectorAll("[data-captura]").forEach((disp) => {
    const c = capturas[disp.dataset.captura] || {};
    const titulo = disp.closest(".missao")?.querySelector("h3")?.textContent || "Project";
    [["desktop", ".laptop .tela"], ["mobile", ".celular .tela"]].forEach(([k, sel]) => {
      if (!c[k]) return;
      const tela = disp.querySelector(sel);
      tela.innerHTML = "";
      const img = new Image();
      img.loading = "lazy"; img.decoding = "async";
      img.src = BASE + c[k]; img.alt = `${titulo}, ${k} screenshot`;
      tela.appendChild(img);
    });
    if (!c.desktop && !c.mobile) disp.setAttribute("aria-hidden", "true");
  });
  if (!reduzir && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((d) => {
      const lap = d.querySelector(".laptop"), cel = d.querySelector(".celular");
      const par = d.closest(".missao:nth-child(even)") ? 1 : -1;
      d.addEventListener("pointermove", (ev) => {
        const r = d.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        for (const el of [lap, cel]) if (el) { el.style.setProperty("--ry", `${(par * 8 + x * 10).toFixed(2)}deg`); el.style.setProperty("--rx", `${(4 - y * 8).toFixed(2)}deg`); }
      });
      d.addEventListener("pointerleave", () => { for (const el of [lap, cel]) if (el) { el.style.removeProperty("--ry"); el.style.removeProperty("--rx"); } });
    });
  }

  /*  ── Exploration process: the constellation draws itself with the scroll  */
  const constelacao = document.querySelector(".constelacao");
  if (constelacao && !reduzir) {
    const estrelasC = [...constelacao.querySelectorAll(".constelacao-estrelas g")];
    const secaoP = constelacao.closest(".secao");
    const tracar = () => {
      const r = secaoP.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height * 0.85)));
      constelacao.style.setProperty("--p", p.toFixed(3));
      estrelasC.forEach((g, i) => g.classList.toggle("aceso", p >= i / (estrelasC.length - 1) - 0.001));
    };
    addEventListener("scroll", () => requestAnimationFrame(tracar), { passive: true });
    tracar();
  } else if (constelacao) {
    constelacao.querySelectorAll(".constelacao-estrelas g").forEach((g) => g.classList.add("aceso"));
  }

  /*  ── WhatsApp ─────────────────────────────────────────────────────────  */
  if (S.whatsapp && S.whatsapp.numero) {
    const num = String(S.whatsapp.numero).replace(/\D/g, "");
    const url = `https://wa.me/${num}?text=${encodeURIComponent(S.whatsapp.mensagem || "")}`;
    document.querySelectorAll("[data-whats]").forEach((a) => (a.href = url));
  } else {
    document.querySelectorAll("[data-whats]").forEach((a) => (a.closest("li") || a).setAttribute("hidden", ""));
  }

  /*  ── Form → email ─────────────────────────────────────────────────────  */
  const form = formEl;
  if (form && S.contato) {
    const status = form.querySelector(".form-status");
    const botao = form.querySelector("button[type=submit]");
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status campo--inteiro ${tipo || ""}`; };

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (form.elements._honey.value) return; // bot
      let valido = true, primeiro = null;
      form.querySelectorAll("[required]").forEach((c) => {
        const ok = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value.trim()) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !ok);
        c.setAttribute("aria-invalid", String(!ok));
        if (!ok) { valido = false; primeiro = primeiro || c; }
      });
      if (!valido) { primeiro && primeiro.focus(); return avisar("Please check the highlighted fields.", "falha"); }

      const dados = Object.fromEntries(new FormData(form));
      delete dados._honey;
      const assunto = S.contato.assunto || `New contact from ${S.nome || "the website"}`;
      let url, corpo;
      if (S.contato.web3formsChave) {
        url = "https://api.web3forms.com/submit";
        corpo = { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados };
      } else {
        url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
        corpo = { _subject: assunto, _template: "table", _captcha: "false", _replyto: dados.email, ...dados };
      }

      botao.disabled = true;
      avisar("Sending…");
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(corpo),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        form.reset();
        avisar("Thanks, your message is on its way. I'll get back to you soon.", "ok");
        track("contact_submit", { opportunity: dados.opportunity || "" });
      } catch (e) {
        console.warn("Form submission failed:", e);
        avisar(`Couldn't send right now. Please email ${S.contato.email} directly.`, "falha");
      } finally {
        botao.disabled = false;
      }
    });
  }

  /*  ── UI v2 · headline reveal: split titles into words that rise out of a mask  */
  const fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const dividir = (el) => {
    let w = 0;
    const andar = (no) => {
      [...no.childNodes].forEach((filho) => {
        if (filho.nodeType === 3) {
          const partes = filho.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          partes.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const pal = document.createElement("span"); pal.className = "pal";
            const dentro = document.createElement("span"); dentro.textContent = p; dentro.style.setProperty("--w", w++);
            pal.appendChild(dentro); frag.appendChild(pal);
          });
          filho.replaceWith(frag);
        } else if (filho.nodeType === 1 && !filho.classList.contains("sr-only")) andar(filho);
      });
    };
    andar(el);
  };
  const titulos = [...document.querySelectorAll("[data-letreiro], main h2, .caso-cabeca h1")];
  titulos.forEach((el) => { el.setAttribute("data-letreiro", ""); dividir(el); });
  const ioTitulo = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("ligado"); ioTitulo.unobserve(e.target); }
  }), { threshold: 0.3 });
  titulos.filter((el) => !el.closest(".momento")).forEach((el) => (reduzir ? el.classList.add("ligado") : ioTitulo.observe(el)));

  /*  ── Decode: readouts resolve from random glyphs, left to right  */
  const GLIFOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#";
  const decodificar = (el) => {
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    if (reduzir) return;
    const dur = 650 + final.length * 18, t0 = performance.now();
    el.classList.add("decodificando");
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / dur), n = Math.floor(k * final.length);
      el.textContent = final.slice(0, n) + [...final.slice(n)].map((c) => (c === " " || c === "·" ? c : GLIFOS[(Math.random() * GLIFOS.length) | 0])).join("");
      if (k < 1) requestAnimationFrame(passo); else { el.textContent = final; el.classList.remove("decodificando"); }
    };
    requestAnimationFrame(passo);
  };
  const leituras = [...document.querySelectorAll("[data-decodificar], .cine-hud > span:not(.cine-hud-barra), .missao-id b")];
  const ioLeitura = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { setTimeout(() => decodificar(e.target), 250); ioLeitura.unobserve(e.target); }
  }), { threshold: 0.5 });
  leituras.forEach((el) => ioLeitura.observe(el));

  /*  ── Pointer light for every surface + slightly magnetic buttons  */
  if (fino) {
    const SUPERFICIES = ".painel, .b-card, .botao, .heroi-cartao > *";
    document.addEventListener("pointermove", (ev) => {
      const s = ev.target.closest && ev.target.closest(SUPERFICIES);
      if (!s) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty("--mx", `${ev.clientX - r.left}px`);
      s.style.setProperty("--my", `${ev.clientY - r.top}px`);
      if (!reduzir && s.classList.contains("botao")) {
        s.style.setProperty("--bx", `${((ev.clientX - r.left) / r.width - 0.5) * 8}px`);
        s.style.setProperty("--by", `${((ev.clientY - r.top) / r.height - 0.5) * 6}px`);
      }
    }, { passive: true });
    document.addEventListener("pointerout", (ev) => {
      const b = ev.target.closest && ev.target.closest(".botao");
      if (b && !b.contains(ev.relatedTarget)) { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); }
    });
  }

  /*  ── Custom cursor: a cyan reticle that locks onto interactive elements  */
  if (fino) {
    const cur = document.createElement("div");
    cur.className = "cursor"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<span class="cursor-anel"><i></i><b></b><b></b><b></b><b></b><em></em></span><span class="cursor-ponto"></span>';
    document.body.appendChild(cur);
    document.documentElement.classList.add("cursor-ativo");
    const anel = cur.querySelector(".cursor-anel"), ponto = cur.querySelector(".cursor-ponto"), rotulo = cur.querySelector("em");
    let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y, rodando = false;
    const ALVOS = "a, button, select, label[for], [data-cursor], .eco-no, .ferr, summary";
    const TEXTO = "input:not([type=checkbox]):not([type=radio]), textarea, [contenteditable]";
    const mover = () => {
      ax += (x - ax) * (reduzir ? 1 : 0.2); ay += (y - ay) * (reduzir ? 1 : 0.2);
      anel.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
      if (Math.abs(x - ax) > 0.1 || Math.abs(y - ay) > 0.1) requestAnimationFrame(mover); else rodando = false;
    };
    document.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse") return;
      x = ev.clientX; y = ev.clientY;
      ponto.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cur.classList.add("visivel");
      if (!rodando) { rodando = true; requestAnimationFrame(mover); }
      const alvo = ev.target.closest && ev.target.closest(ALVOS);
      cur.classList.toggle("alvo", Boolean(alvo));
      cur.classList.toggle("texto", Boolean(ev.target.closest && ev.target.closest(TEXTO)));
      const r = alvo && alvo.closest("[data-cursor]");
      cur.classList.toggle("rotulado", Boolean(r));
      if (r) rotulo.textContent = r.dataset.cursor;
    }, { passive: true });
    document.addEventListener("pointerdown", () => cur.classList.add("apertado"));
    document.addEventListener("pointerup", () => cur.classList.remove("apertado"));
    document.documentElement.addEventListener("mouseleave", () => cur.classList.remove("visivel"));
    document.documentElement.addEventListener("mouseenter", () => cur.classList.add("visivel"));
  }

  /*  ── Navigation: mark the section on screen  */
  const linksMenu = [...document.querySelectorAll('.menu a[href^="#"]')].filter((a) => a.getAttribute("href").length > 1);
  const alvosMenu = linksMenu.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (alvosMenu.length) {
    const ioMenu = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      linksMenu.forEach((a) => a.classList.toggle("atual", a.getAttribute("href") === `#${e.target.id}`));
    }), { rootMargin: "-45% 0px -50% 0px" });
    alvosMenu.forEach((s) => ioMenu.observe(s));
  }
})();
