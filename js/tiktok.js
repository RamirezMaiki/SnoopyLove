(function () {
  function resolveVideoSrc(folder, fileOrPath) {
    const clean = String(fileOrPath || "").trim();
    if (!clean) return "";
    if (clean.includes("/") || /^https?:\/\//i.test(clean)) return clean;
    const base = String(folder || "assets/tiktok").replace(/\/+$/, "");
    return `${base}/${clean}`;
  }

  function initTikTokFeed(options) {
    const feed = document.getElementById("tiktok-feed");
    const counter = document.getElementById("tiktok-counter");
    const prevBtn = document.getElementById("tiktok-prev-btn");
    const nextBtn = document.getElementById("tiktok-next-btn");
    if (!feed) return null;

    const folder = (options && options.folder) || "assets/tiktok";
    const list = Array.isArray(options && options.videos) ? options.videos : [];
    const onBurst = typeof (options && options.onBurst) === "function" ? options.onBurst : () => {};

    let activeIndex = 0;
    let isActiveSection = false;
    let isMuted = false;
    const slides = [];

    if (!list.length) {
      const empty = document.createElement("div");
      empty.className = "tiktok-slide tiktok-missing-slide";
      empty.innerHTML = `<p>Agrega nombres de videos en <code>js/config.js</code> → <code>tiktokFeed.videos</code></p>`;
      feed.appendChild(empty);
      if (counter) counter.textContent = "0 / 0";
      return {
        activate() {},
        deactivate() {}
      };
    }

    list.forEach((item, idx) => {
      const src = resolveVideoSrc(folder, item.file || item.src);
      const slide = document.createElement("article");
      slide.className = "tiktok-slide";
      slide.dataset.index = String(idx);

      const video = document.createElement("video");
      video.className = "tiktok-video";
      video.src = src;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.muted = isMuted;

      const missing = document.createElement("div");
      missing.className = "tiktok-missing hidden";
      missing.innerHTML = `
        <span class="tiktok-missing-icon">🎬</span>
        <strong>Video pendiente</strong>
        <small>Coloca tu archivo descargado en:<br><code>${src}</code></small>
      `;

      const pauseBadge = document.createElement("span");
      pauseBadge.className = "tiktok-pause-badge hidden";
      pauseBadge.textContent = "▶";

      const scrim = document.createElement("div");
      scrim.className = "tiktok-scrim";

      const meta = document.createElement("div");
      meta.className = "tiktok-meta";
      meta.innerHTML = `
        <strong class="tiktok-author">${item.author || "@nosotros"}</strong>
        <p class="tiktok-caption">${item.caption || ""}</p>
        <span class="tiktok-sound">♪ ${item.sound || "Sonido original"}</span>
      `;

      const actions = document.createElement("div");
      actions.className = "tiktok-actions";

      const likeBtn = document.createElement("button");
      likeBtn.type = "button";
      likeBtn.className = "tiktok-action-btn";
      likeBtn.setAttribute("aria-pressed", "false");
      likeBtn.innerHTML = `<span class="tk-ico">♥</span><small>Me gusta</small>`;
      likeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const liked = likeBtn.classList.toggle("is-liked");
        likeBtn.setAttribute("aria-pressed", String(liked));
        if (liked) onBurst(e.clientX, e.clientY, 12);
      });

      const muteBtn = document.createElement("button");
      muteBtn.type = "button";
      muteBtn.className = "tiktok-action-btn mute-sync-btn";
      muteBtn.innerHTML = `<span class="tk-ico">${isMuted ? "🔇" : "🔊"}</span><small>${isMuted ? "Silencio" : "Audio"}</small>`;
      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        isMuted = !isMuted;
        slides.forEach((s) => {
          s.video.muted = isMuted;
          const b = s.slide.querySelector(".mute-sync-btn");
          if (b) {
            b.innerHTML = `<span class="tk-ico">${isMuted ? "🔇" : "🔊"}</span><small>${isMuted ? "Silencio" : "Audio"}</small>`;
          }
        });
      });

      actions.appendChild(likeBtn);
      actions.appendChild(muteBtn);

      let failed = false;
      video.addEventListener("error", () => {
        failed = true;
        video.classList.add("hidden");
        pauseBadge.classList.add("hidden");
        missing.classList.remove("hidden");
      });

      slide.addEventListener("click", () => {
        if (failed) return;
        if (video.paused) {
          video.play().catch(() => {});
          pauseBadge.classList.add("hidden");
        } else {
          video.pause();
          pauseBadge.classList.remove("hidden");
        }
      });

      slide.appendChild(video);
      slide.appendChild(missing);
      slide.appendChild(pauseBadge);
      slide.appendChild(scrim);
      slide.appendChild(meta);
      slide.appendChild(actions);
      feed.appendChild(slide);

      slides.push({
        slide,
        video,
        pauseBadge,
        isFailed: () => failed
      });
    });

    function syncPlayback() {
      if (counter) counter.textContent = `${activeIndex + 1} / ${slides.length}`;
      if (prevBtn) prevBtn.disabled = activeIndex <= 0;
      if (nextBtn) nextBtn.disabled = activeIndex >= slides.length - 1;

      slides.forEach((entry, idx) => {
        if (isActiveSection && idx === activeIndex && !entry.isFailed()) {
          entry.video.muted = isMuted;
          entry.video.play().then(() => {
            entry.pauseBadge.classList.add("hidden");
          }).catch(() => {
            entry.pauseBadge.classList.remove("hidden");
          });
        } else {
          entry.video.pause();
        }
      });
    }

    function scrollToIndex(idx) {
      const clamped = Math.max(0, Math.min(slides.length - 1, idx));
      activeIndex = clamped;
      slides[clamped].slide.scrollIntoView({ behavior: "smooth", block: "start" });
      syncPlayback();
    }

    let scrollTimer = null;
    feed.addEventListener("scroll", () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const h = feed.clientHeight || 1;
        const nextIdx = Math.max(0, Math.min(slides.length - 1, Math.round(feed.scrollTop / h)));
        if (nextIdx !== activeIndex) {
          activeIndex = nextIdx;
          syncPlayback();
        }
      }, 90);
    }, { passive: true });

    if (prevBtn) prevBtn.addEventListener("click", () => scrollToIndex(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => scrollToIndex(activeIndex + 1));

    window.addEventListener("keydown", (e) => {
      if (!isActiveSection) return;
      if (e.code === "ArrowDown") {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.code === "ArrowUp") {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      }
    });

    syncPlayback();

    return {
      activate() {
        isActiveSection = true;
        syncPlayback();
      },
      deactivate() {
        isActiveSection = false;
        slides.forEach((entry) => entry.video.pause());
      }
    };
  }

  window.SnoopyTikTok = { initTikTokFeed };
})();
