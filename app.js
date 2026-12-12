// Aman & Shaziya Bano - Walima invitation.
(() => {
  const body = document.body;
  const gate = document.getElementById("gate");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // "Shukran Allah" (Kurbaan). It opens on the chant, so it fades in fast. Phones only allow sound after a tap, so it starts with the seal.
  const song = new Audio("art/shukran-allah.m4a");
  song.loop = true; song.preload = "auto"; song.volume = 0;
  const musicBtn = document.getElementById("music");
  let musicOn = true;
  const fadeTo = (v, ms) => {
    const from = song.volume, t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / ms); song.volume = from + (v - from) * k; if (k < 1) requestAnimationFrame(step); else if (v === 0) song.pause(); };
    requestAnimationFrame(step);
  };
  const play = () => { song.play().then(() => fadeTo(0.6, 900)).catch(() => {}); };
  musicBtn.addEventListener("click", () => {
    musicOn = !musicOn;
    musicBtn.setAttribute("aria-pressed", musicOn);
    musicBtn.querySelector("b").textContent = musicOn ? "on" : "off";
    musicOn ? play() : fadeTo(0, 600);
  });
  document.addEventListener("visibilitychange", () => {
    if (!musicOn || !gate.classList.contains("opening")) return;
    document.hidden ? song.pause() : song.play().catch(() => {});
  });

  // Break the seal: envelope opens, the card rises out, the camera moves into it.
  const open = () => {
    if (gate.classList.contains("opening")) return;
    gate.classList.add("opening");
    play();
    setTimeout(() => {
      gate.classList.add("done");
      body.classList.remove("is-locked");
      musicBtn.classList.add("show");
      reveal();
      startDust();
    }, reduce ? 0 : 3000);
    setTimeout(() => gate.remove(), reduce ? 50 : 4600);
  };
  document.getElementById("seal").addEventListener("click", open);
  gate.addEventListener("click", (e) => { if (e.target === gate) open(); });

  // Cards settle onto the velvet as they come into view.
  function reveal() {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.1 });
    document.querySelectorAll(".card").forEach((c) => io.observe(c));
  }

  // The invitation card turns over to its Urdu side.
  const flip = document.getElementById("flip");
  const turn = document.getElementById("turn");
  const toggle = () => {
    const on = flip.classList.toggle("flipped");
    turn.classList.toggle("flipped", on);
    flip.setAttribute("aria-label", on ? "Invitation in Urdu. Tap to read it in English." : "Invitation. Tap to read it in Urdu.");
  };
  flip.addEventListener("click", toggle);
  flip.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle()));

  // Drifting gold dust over the page.
  function startDust() {
    const c = document.getElementById("dust");
    const ctx = c.getContext("2d");
    if (!ctx || reduce) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let w = 0, h = 0;
    const size = () => { w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.1,
      v: 0.000025 + Math.random() * 0.00005, p: Math.random() * 6.28, s: 0.5 + Math.random(),
    }));
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(now - last, 50); last = now;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.y -= m.v * dt; m.p += 0.0012 * dt * m.s;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        const a = 0.08 + 0.3 * Math.max(0, Math.sin(m.p));
        const x = m.x * w + Math.sin(m.p * 0.7) * 10, y = m.y * h;
        const g = ctx.createRadialGradient(x, y, 0, x, y, m.r * 3);
        g.addColorStop(0, `rgba(255,236,180,${a})`); g.addColorStop(1, "rgba(255,210,120,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, m.r * 3, 0, 6.283); ctx.fill();
      }
      if (!document.hidden) requestAnimationFrame(tick); else document.addEventListener("visibilitychange", () => requestAnimationFrame(tick), { once: true });
    };
    requestAnimationFrame(tick);
  }

  // Countdown to the Walima: days, hours, minutes, seconds.
  const end = new Date("2027-01-03T19:00:00+05:30").getTime();
  const cells = [...document.querySelectorAll("#clock b")];
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60]
      .forEach((n, i) => { cells[i].textContent = String(n).padStart(2, "0"); });
  };
  tick(); setInterval(tick, 1000);

  // Android has no .ics handler, so it gets Google Calendar.
  document.getElementById("cal").addEventListener("click", (e) => {
    if (!/android/i.test(navigator.userAgent)) return;
    e.preventDefault();
    const q = new URLSearchParams({
      action: "TEMPLATE",
      text: "Walima of Aman & Shaziya Bano",
      dates: "20270103T133000Z/20270103T173000Z",
      location: "Premier Marriage Ground 1, Behind Premier Exotica, Kurla West, Mumbai 400070",
      details: "Dawat-e-Walima, Insha Allah. 7:00 pm to 11:00 pm.",
    });
    window.open("https://calendar.google.com/calendar/render?" + q, "_blank", "noopener");
  });

  // Share: the phone's share sheet, or WhatsApp where there is none.
  document.getElementById("share").addEventListener("click", async (e) => {
    e.preventDefault();
    const data = { title: "Walima of Aman & Shaziya Bano", text: "You are invited to the Walima of Aman & Shaziya Bano, Sunday 3rd January 2027.", url: location.href.split("#")[0] };
    if (navigator.share) { try { await navigator.share(data); } catch {} return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(data.text + " " + data.url), "_blank", "noopener");
  });
})();
