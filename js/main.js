(function () {
  const pad = (n) => String(n).padStart(2, "0");
  const STEP_LABELS = [
    "1. Tiempo",
    "2. Cartitas",
    "3. Álbum",
    "4. Cielo",
    "5. Juego",
    "6. TikToks",
    "7. Sorpresa",
    "8. 16 Dic"
  ];

  function burstAt(x, y, count = 10) {
    const layer = document.getElementById("pop-layer");
    if (!layer) return;
    const glyphs = ["♥", "♡", "✦", "🐾"];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "burst-item";
      el.textContent = glyphs[i % glyphs.length];
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 42 + Math.random() * 58;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * dist - 18}px`);
      layer.appendChild(el);
      setTimeout(() => el.remove(), 850);
    }
  }

  function spawnHearts(count = 20) {
    const box = document.getElementById("pop-layer");
    if (!box) return;
    for (let i = 0; i < count; i += 1) {
      const s = document.createElement("span");
      s.className = "shower-heart";
      s.textContent = i % 3 === 0 ? "✦" : i % 2 === 0 ? "♥" : "♡";
      s.style.left = `${Math.random() * 94}%`;
      s.style.animationDelay = `${Math.random() * 0.4}s`;
      s.style.animationDuration = `${1.4 + Math.random() * 0.9}s`;
      box.appendChild(s);
      setTimeout(() => s.remove(), 2600);
    }
  }

  function addPersistentHearts(amount) {
    const fillLayer = document.getElementById("fill-layer");
    if (!fillLayer) return;
    const glyphs = ["♥", "♡", "💕", "💗"];
    for (let i = 0; i < amount; i += 1) {
      const h = document.createElement("span");
      h.className = "filled-heart";
      h.textContent = glyphs[i % glyphs.length];
      h.style.left = `${4 + Math.random() * 92}%`;
      h.style.top = `${6 + Math.random() * 88}%`;
      h.style.fontSize = `${1.5 + Math.random() * 2.1}rem`;
      h.style.setProperty("--rot", `${(Math.random() - 0.5) * 44}deg`);
      fillLayer.appendChild(h);
    }
  }

  function triggerHeartExplosion() {
    const fillLayer = document.getElementById("fill-layer");
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    if (fillLayer) {
      fillLayer.querySelectorAll(".filled-heart").forEach((h) => {
        const rect = h.getBoundingClientRect();
        const vx = rect.left + rect.width / 2 - cx;
        const vy = rect.top + rect.height / 2 - cy;
        const len = Math.hypot(vx, vy) || 1;
        const push = 260 + Math.random() * 260;
        h.style.setProperty("--ex", `${(vx / len) * push}px`);
        h.style.setProperty("--ey", `${(vy / len) * push}px`);
        h.classList.add("is-exploding");
      });
      setTimeout(() => { fillLayer.innerHTML = ""; }, 780);
    }

    const flash = document.createElement("div");
    flash.className = "boom-flash";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 550);

    burstAt(cx, cy, 34);
    spawnHearts(32);
  }

  function renderArtwork(config) {
    const map = config.artwork || {};
    let lineIdx = 0;
    const lines = config.mascotLines || [];

    document.querySelectorAll(".character-stage").forEach((stage) => {
      const spec = map[stage.dataset.artKey] || { variant: "snoopy", alt: "Snoopy" };
      const fill = spec.variant === "woodstock" ? "#F3C65F" : "#FFFFFF";
      const fallback = document.createElement("div");
      fallback.innerHTML = `
        <svg viewBox="0 0 120 96" class="art-svg" role="img" aria-label="${spec.alt}">
          <ellipse cx="60" cy="84" rx="36" ry="7" fill="#EFE3D2" />
          <circle cx="56" cy="46" r="20" fill="${fill}" stroke="#A98467" stroke-width="2.5" />
          <ellipse cx="39" cy="50" rx="7" ry="14" transform="rotate(18 39 50)" fill="${fill}" stroke="#A98467" stroke-width="2.5" />
          <circle cx="64" cy="43" r="2.4" fill="#3A2E2A" />
          <path d="M90 24 C90 19 97 19 97 24 C97 29 90 33 90 33 C90 33 83 29 83 24 C83 19 90 19 90 24 Z" fill="#C84B5B" />
        </svg>`;
      stage.appendChild(fallback);

      if (spec.src) {
        const img = document.createElement("img");
        img.src = spec.src;
        img.alt = spec.alt;
        img.className = "stage-img";
        img.addEventListener("load", () => {
          fallback.remove();
          stage.appendChild(img);
        });
        img.addEventListener("error", () => img.remove());
      }

      stage.addEventListener("click", (e) => {
        stage.classList.remove("wiggle");
        void stage.offsetWidth;
        stage.classList.add("wiggle");
        burstAt(e.clientX, e.clientY, 8);
        const whisper = document.getElementById("mascot-whisper");
        if (whisper && lines.length) {
          whisper.textContent = lines[lineIdx % lines.length];
          lineIdx += 1;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const cfg = window.SNOOPY_CONFIG;
    const totalSteps = STEP_LABELS.length;
    let maxUnlocked = 0;
    let currentStep = 0;
    let gameCtrl = null;
    let tiktokCtrl = null;
    let bgAudio = null;
    let resumeMusicAfterTikTok = false;

    document.getElementById("brand-name").textContent = cfg.brandName;
    document.getElementById("welcome-title").textContent = cfg.welcome.title;
    document.getElementById("welcome-subtitle").textContent = cfg.welcome.subtitle;
    document.getElementById("home-note").textContent = cfg.homeNote;

    renderArtwork(cfg);

    function updateProgressUI() {
      document.getElementById("step-indicator").textContent = `Paso ${currentStep + 1} de ${totalSteps}`;
      document.getElementById("progress-fill").style.width = `${((maxUnlocked + 1) / totalSteps) * 100}%`;

      document.querySelectorAll("#step-dots .dot-btn").forEach((btn, idx) => {
        const unlocked = idx <= maxUnlocked;
        btn.disabled = !unlocked;
        btn.textContent = unlocked ? STEP_LABELS[idx] : `🔒 ${STEP_LABELS[idx]}`;
        btn.classList.toggle("is-unlocked", unlocked);
        btn.classList.toggle("is-current", idx === currentStep);
      });
    }

    const musicBtn = document.getElementById("music-toggle-btn");
    function setMusicButtonState(playing) {
      musicBtn.textContent = playing ? "❚❚ Música" : "♪ Música";
      musicBtn.setAttribute("aria-pressed", String(playing));
    }
    function startBgMusic() {
      if (!bgAudio || !cfg.music.src) return;
      bgAudio.play().then(() => {
        setMusicButtonState(true);
      }).catch(() => {
        setMusicButtonState(false);
      });
    }
    if (cfg.music.src) {
      bgAudio = new Audio(cfg.music.src);
      bgAudio.loop = true;
      bgAudio.volume = cfg.music.volume;
      setMusicButtonState(false);
      musicBtn.addEventListener("click", () => {
        if (bgAudio.paused) {
          startBgMusic();
        } else {
          bgAudio.pause();
          setMusicButtonState(false);
        }
      });
      startBgMusic();
      const onFirstGesture = () => {
        if (bgAudio && bgAudio.paused && currentStep !== 5) {
          startBgMusic();
        }
      };
      document.addEventListener("pointerdown", onFirstGesture, { once: true });
      document.addEventListener("keydown", onFirstGesture, { once: true });
    } else {
      musicBtn.classList.add("hidden");
    }

    function goToStep(step) {
      if (step < 0 || step > maxUnlocked) return;
      const prevStep = currentStep;
      if (prevStep === 4 && step !== 4 && gameCtrl) gameCtrl.pause();
      if (prevStep === 5 && step !== 5) {
        if (tiktokCtrl) tiktokCtrl.deactivate();
        if (resumeMusicAfterTikTok && bgAudio) {
          bgAudio.play().catch(() => {});
          musicBtn.textContent = "❚❚ Música";
          musicBtn.setAttribute("aria-pressed", "true");
          resumeMusicAfterTikTok = false;
        }
      }

      currentStep = step;
      document.querySelectorAll(".page-section").forEach((sec, idx) => {
        sec.classList.toggle("is-active", idx === step);
      });
      updateProgressUI();

      if (step === 5) {
        if (bgAudio && !bgAudio.paused) {
          resumeMusicAfterTikTok = true;
          bgAudio.pause();
          musicBtn.textContent = "♪ Música";
          musicBtn.setAttribute("aria-pressed", "false");
        }
        if (tiktokCtrl) tiktokCtrl.activate();
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function unlockAndGo(step, event) {
      if (event) burstAt(event.clientX, event.clientY, 12);
      if (step > maxUnlocked) maxUnlocked = step;
      goToStep(step);
    }

    document.querySelectorAll("#step-dots .dot-btn").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.step)));
    });

    document.getElementById("brand-reset-btn").addEventListener("click", () => goToStep(0));

    document.querySelectorAll(".unlock-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => unlockAndGo(Number(btn.dataset.unlock), e));
    });

    document.querySelectorAll(".prev-btn").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.prev)));
    });

    // Bienvenida: arranca la música dentro del clic del usuario (política de autoplay)
    document.getElementById("open-gift-btn").addEventListener("click", (e) => {
      burstAt(e.clientX, e.clientY, 14);
      document.getElementById("welcome-screen").classList.add("is-dismissed");
      updateProgressUI();
      startBgMusic();
    });

    // Reloj desde el 16 de agosto de 2024
    const startDate = window.SnoopyTimer.parseLocalDate(cfg.startDate);
    function tick() {
      const now = new Date();
      const el = window.SnoopyTimer.computeElapsed(startDate, now);
      document.getElementById("el-years").textContent = el.years;
      document.getElementById("el-months").textContent = el.months;
      document.getElementById("el-days").textContent = el.days;
      document.getElementById("el-hours").textContent = pad(el.hours);
      document.getElementById("el-minutes").textContent = pad(el.minutes);
      document.getElementById("el-seconds").textContent = pad(el.seconds);
      document.getElementById("months-badge").textContent = `${el.totalMonths} meses juntos`;

      const next = window.SnoopyTimer.getNextAnniversary(startDate, now);
      const diff = Math.max(0, next.getTime() - now.getTime());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      document.getElementById("countdown-inline").textContent = `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
      syncDec16State(now);
    }

    // Paso 8: detalle especial bloqueado hasta el 16 de diciembre
    const dec16Cfg = cfg.dec16Special || {};
    const dec16Target = dec16Cfg.unlockAt
      ? new Date(dec16Cfg.unlockAt)
      : new Date("2026-12-16T00:00:00");
    const dec16Badge = document.getElementById("dec16-badge");
    const dec16Title = document.getElementById("dec16-title");
    const dec16Subtitle = document.getElementById("dec16-subtitle");
    const dec16LockedBox = document.getElementById("dec16-locked-box");
    const dec16UnlockedBox = document.getElementById("dec16-unlocked-box");
    const dec16Countdown = document.getElementById("dec16-countdown");
    const dec16LockedMsg = document.getElementById("dec16-locked-msg");
    const dec16UnlockedMsg = document.getElementById("dec16-unlocked-msg");
    const dec16Note = document.getElementById("dec16-note");
    const dec16HeartsBtn = document.getElementById("dec16-hearts-btn");
    if (dec16Badge && dec16Cfg.badge) dec16Badge.textContent = dec16Cfg.badge;
    if (dec16Title && dec16Cfg.title) dec16Title.textContent = dec16Cfg.title;
    if (dec16Subtitle) dec16Subtitle.textContent = dec16Cfg.subtitle || "";
    if (dec16LockedMsg) dec16LockedMsg.textContent = dec16Cfg.lockedMessage || "";
    if (dec16UnlockedMsg) dec16UnlockedMsg.textContent = dec16Cfg.unlockedMessage || "";
    if (dec16Note) dec16Note.textContent = dec16Cfg.note || "";
    if (dec16HeartsBtn && dec16Cfg.actionLabel) dec16HeartsBtn.textContent = dec16Cfg.actionLabel;

    function syncDec16State(now) {
      if (!dec16LockedBox || !dec16UnlockedBox) return;
      const diff = dec16Target.getTime() - now.getTime();
      const isUnlocked = diff <= 0;

      if (isUnlocked) {
        dec16LockedBox.classList.add("hidden");
        dec16UnlockedBox.classList.remove("hidden");
      } else {
        const rem = Math.max(0, diff);
        const dd = Math.floor(rem / 86400000);
        const hh = Math.floor((rem % 86400000) / 3600000);
        const mm = Math.floor((rem % 3600000) / 60000);
        const ss = Math.floor((rem % 60000) / 1000);
        if (dec16Countdown) {
          dec16Countdown.textContent = `${dd}d ${pad(hh)}h ${pad(mm)}m ${pad(ss)}s`;
        }
        dec16LockedBox.classList.remove("hidden");
        dec16UnlockedBox.classList.add("hidden");
      }
    }

    if (dec16HeartsBtn) {
      dec16HeartsBtn.addEventListener("click", (e) => {
        burstAt(e.clientX, e.clientY, 16);
        spawnHearts(24);
      });
    }

    tick();
    setInterval(tick, 1000);

    // Paso 2: Cartitas -> revela botón al álbum
    const envGrid = document.getElementById("envelopes-grid");
    const reader = document.getElementById("letter-reader");
    const unlockAlbumBtn = document.getElementById("unlock-album-btn");
    cfg.letters.forEach((l) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "envelope-card";
      b.innerHTML = `<span class="envelope-flap">✉</span><strong>${l.label}</strong>`;
      b.addEventListener("click", (e) => {
        b.classList.add("is-opened");
        burstAt(e.clientX, e.clientY, 10);
        document.getElementById("letter-title").textContent = l.title;
        document.getElementById("letter-body").textContent = l.body;
        reader.classList.remove("hidden");
        unlockAlbumBtn.classList.remove("hidden");
      });
      envGrid.appendChild(b);
    });
    document.getElementById("close-letter-btn").addEventListener("click", () => {
      reader.classList.add("hidden");
    });

    // Paso 3: Álbum
    const albumGrid = document.getElementById("album-grid");
    const modal = document.getElementById("photo-modal");
    const unlockSkyBtn = document.getElementById("unlock-sky-btn");
    cfg.photos.forEach((p) => {
      const card = document.createElement("article");
      card.className = "polaroid-card";
      let hasLoadedImage = false;

      const placeholder = document.createElement("div");
      placeholder.className = "photo-placeholder";
      placeholder.textContent = p.title;
      card.appendChild(placeholder);

      if (p.src) {
        const img = document.createElement("img");
        img.src = p.src;
        img.alt = p.title;
        img.className = "polaroid-img hidden";
        img.addEventListener("load", () => {
          hasLoadedImage = true;
          placeholder.classList.add("hidden");
          img.classList.remove("hidden");
        });
        img.addEventListener("error", () => img.remove());
        card.appendChild(img);
      }

      const meta = document.createElement("p");
      meta.className = "photo-date";
      meta.textContent = p.date;
      card.appendChild(meta);

      card.addEventListener("click", (e) => {
        burstAt(e.clientX, e.clientY, 8);
        const modalImg = document.getElementById("modal-photo-img");
        modalImg.classList.toggle("hidden", !hasLoadedImage);
        if (hasLoadedImage) modalImg.src = p.src;
        document.getElementById("modal-photo-date").textContent = p.date;
        document.getElementById("modal-photo-title").textContent = p.title;
        modal.classList.remove("hidden");
        unlockSkyBtn.classList.remove("hidden");
      });
      albumGrid.appendChild(card);
    });
    document.getElementById("close-modal-btn").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

    // Paso 4: Cielo -> estrella libera el juego de Snoopy
    const skyCanvas = document.getElementById("sky-canvas");
    const skyBgImg = document.getElementById("sky-bg-img");
    if (cfg.sky && cfg.sky.imageSrc) {
      skyBgImg.src = cfg.sky.imageSrc;
      skyBgImg.alt = cfg.sky.alt || "Nuestro cielo";
      skyBgImg.addEventListener("load", () => {
        skyBgImg.classList.remove("hidden");
        skyCanvas.classList.add("has-photo");
      });
      skyBgImg.addEventListener("error", () => {
        skyBgImg.classList.add("hidden");
      });
    }
    for (let i = 0; i < 28; i += 1) {
      const dot = document.createElement("span");
      dot.className = "bg-star";
      dot.style.left = `${(i * 23 + 9) % 95}%`;
      dot.style.top = `${(i * 31 + 13) % 86}%`;
      skyCanvas.appendChild(dot);
    }
    document.getElementById("special-star-btn").addEventListener("click", (e) => {
      burstAt(e.clientX, e.clientY, 14);
      document.getElementById("star-hint").classList.add("hidden");
      const msg = document.getElementById("star-message");
      msg.textContent = cfg.starMessage;
      msg.classList.remove("hidden");
      document.getElementById("unlock-game-btn").classList.remove("hidden");
    });

    // Paso 5: Juego de Snoopy -> ganar libera el paso 6 (TikToks)
    if (window.SnoopyMiniGame) {
      gameCtrl = window.SnoopyMiniGame.initSnoopyGame({
        ...(cfg.game || {}),
        onWin() {
          spawnHearts(26);
          if (maxUnlocked < 5) maxUnlocked = 5;
          document.getElementById("unlock-tiktok-btn").classList.remove("hidden");
          updateProgressUI();
        }
      });
    }

    // Paso 6: Feed estilo TikTok
    if (window.SnoopyTikTok) {
      tiktokCtrl = window.SnoopyTikTok.initTikTokFeed({
        ...(cfg.tiktokFeed || {}),
        onBurst: burstAt
      });
    }

    // Paso 7: Sorpresa + llenado progresivo de corazones -> explosión + imagen
    const boomCfg = cfg.surpriseBoom || { clicksToExplode: 12, imageSrc: "", caption: "" };
    const targetClicks = Math.max(2, Number(boomCfg.clicksToExplode) || 12);
    let heartClicks = 0;

    const meterFill = document.getElementById("heart-meter-fill");
    const meterLabel = document.getElementById("heart-meter-label");
    const boomBox = document.getElementById("surprise-boom-box");
    const boomImg = document.getElementById("surprise-boom-img");
    const boomPlaceholder = document.getElementById("surprise-boom-placeholder");
    const boomCaption = document.getElementById("surprise-boom-caption");

    if (boomCfg.imageSrc) {
      boomImg.src = boomCfg.imageSrc;
      boomImg.addEventListener("load", () => {
        boomImg.classList.remove("hidden");
        boomPlaceholder.classList.add("hidden");
      });
      boomImg.addEventListener("error", () => {
        boomImg.classList.add("hidden");
        boomPlaceholder.classList.remove("hidden");
      });
    }
    boomCaption.textContent = boomCfg.caption || "";
    meterLabel.textContent = `Llena la pantalla de corazones (0 / ${targetClicks})`;

    document.getElementById("open-surprise-btn").addEventListener("click", () => {
      document.getElementById("surprise-text").textContent = cfg.surpriseText;
      document.getElementById("surprise-reveal").classList.remove("hidden");
      spawnHearts(18);
    });

    document.getElementById("more-confetti-btn").addEventListener("click", () => {
      heartClicks += 1;
      const pct = Math.min(100, (heartClicks / targetClicks) * 100);
      meterFill.style.width = `${pct}%`;

      if (heartClicks < targetClicks) {
        addPersistentHearts(10 + heartClicks * 3);
        meterLabel.textContent = `Llena la pantalla de corazones (${heartClicks} / ${targetClicks})`;
      } else {
        triggerHeartExplosion();
        boomBox.classList.remove("hidden");
        heartClicks = 0;
        meterFill.style.width = "0%";
        meterLabel.textContent = `¡Explotó de amor! Puedes volver a llenarla (0 / ${targetClicks})`;
      }
    });

  });
})();
