(function () {
  function initSnoopyGame(options) {
    const canvas = document.getElementById("snoopy-game-canvas");
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");

    const targetHearts = Math.max(3, Number(options.targetHearts) || 10);
    const maxLives = Math.max(1, Number(options.maxLives) || 3);
    const winMessage = options.winMessage || "¡Ganaste!";
    const onWin = typeof options.onWin === "function" ? options.onWin : () => {};

    const scorePill = document.getElementById("game-score-pill");
    const livesPill = document.getElementById("game-lives-pill");
    const overlay = document.getElementById("game-overlay");
    const overlayText = document.getElementById("game-overlay-text");
    const startBtn = document.getElementById("game-start-btn");
    const jumpBtn = document.getElementById("game-jump-btn");

    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - 52;

    let spriteImg = null;
    let spriteReady = false;
    if (options.snoopySprite) {
      spriteImg = new Image();
      spriteImg.src = options.snoopySprite;
      spriteImg.addEventListener("load", () => { spriteReady = true; });
    }

    const state = {
      running: false,
      won: false,
      score: 0,
      lives: maxLives,
      rafId: null,
      lastTime: 0,
      spawnTimer: 0,
      invuln: 0,
      scrollX: 0,
      player: {
        x: 112,
        y: groundY,
        vy: 0,
        jumpsLeft: 2,
        bob: 0
      },
      items: [],
      particles: []
    };

    function updateHud() {
      scorePill.textContent = `♥ ${state.score} / ${targetHearts}`;
      livesPill.textContent = `🐾 ${state.lives}`;
    }

    function addPop(x, y, text, color) {
      state.particles.push({ x, y, vy: -52, life: 0.65, text, color });
    }

    function jump() {
      if (!state.running) return;
      if (state.player.jumpsLeft > 0) {
        state.player.vy = state.player.jumpsLeft === 2 ? -510 : -455;
        state.player.jumpsLeft -= 1;
        addPop(state.player.x, state.player.y - 34, "♪", "#A98467");
      }
    }

    function resetRun() {
      state.running = true;
      state.score = 0;
      state.lives = maxLives;
      state.spawnTimer = 0.55;
      state.invuln = 0;
      state.items = [];
      state.particles = [];
      state.player.y = groundY;
      state.player.vy = 0;
      state.player.jumpsLeft = 2;
      overlay.classList.add("hidden");
      updateHud();
      state.lastTime = performance.now();
      if (state.rafId) cancelAnimationFrame(state.rafId);
      state.rafId = requestAnimationFrame(loop);
    }

    function stopRun(message, btnLabel) {
      state.running = false;
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      overlayText.textContent = message;
      startBtn.textContent = btnLabel;
      overlay.classList.remove("hidden");
    }

    function spawnEntity() {
      const isHeart = Math.random() < 0.68;
      if (isHeart) {
        const lanes = [groundY - 26, groundY - 92, groundY - 148];
        const y = lanes[Math.floor(Math.random() * lanes.length)];
        const isGolden = Math.random() < 0.2;
        state.items.push({
          type: isGolden ? "gold-heart" : "heart",
          x: W + 34,
          y,
          r: isGolden ? 18 : 15,
          vx: 225 + Math.min(95, state.score * 7)
        });
      } else {
        const highCloud = Math.random() < 0.35;
        state.items.push({
          type: "cloud",
          x: W + 44,
          y: highCloud ? groundY - 96 : groundY - 24,
          r: 22,
          vx: 250 + Math.min(115, state.score * 8)
        });
      }
    }

    function drawBackground() {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#FFF9F3");
      grad.addColorStop(0.75, "#FDECEF");
      grad.addColorStop(1, "#F6D5DC");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 230 - state.scrollX * 0.25) % (W + 180) + (W + 180)) % (W + 180) - 90;
        const cy = 54 + (i % 2) * 34;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.arc(cx + 20, cy - 6, 26, 0, Math.PI * 2);
        ctx.arc(cx + 42, cy, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#EFE3D2";
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.strokeStyle = "#A98467";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      const houseX = ((380 - state.scrollX * 0.35) % (W + 220) + (W + 220)) % (W + 220) - 90;
      ctx.fillStyle = "#C84B5B";
      ctx.fillRect(houseX, groundY - 42, 52, 42);
      ctx.fillStyle = "#3A2E2A";
      ctx.beginPath();
      ctx.moveTo(houseX - 6, groundY - 42);
      ctx.lineTo(houseX + 26, groundY - 64);
      ctx.lineTo(houseX + 58, groundY - 42);
      ctx.closePath();
      ctx.fill();
    }

    function drawSnoopy(x, feetY, bob) {
      if (state.invuln > 0 && Math.floor(state.invuln * 16) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }
      if (spriteReady && spriteImg) {
        ctx.drawImage(spriteImg, x - 30, feetY - 62, 60, 62);
        ctx.globalAlpha = 1;
        return;
      }

      const y = feetY - 26 + bob;
      ctx.save();
      ctx.fillStyle = "rgba(169, 132, 103, 0.25)";
      ctx.beginPath();
      ctx.ellipse(x, groundY + 4, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#3A2E2A";
      ctx.lineWidth = 3.5;
      const stride = state.player.y < groundY - 2 ? 6 : Math.sin(state.scrollX * 0.14) * 7;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 12);
      ctx.lineTo(x - 6 + stride, y + 25);
      ctx.moveTo(x + 6, y + 12);
      ctx.lineTo(x + 6 - stride, y + 25);
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#3A2E2A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 15, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#C84B5B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 6);
      ctx.lineTo(x + 11, y - 6);
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#3A2E2A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x + 6, y - 18, 19, 13, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#3A2E2A";
      ctx.beginPath();
      ctx.ellipse(x - 8, y - 14, 6.5, 13, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x + 25, y - 19, 3.8, 0, Math.PI * 2);
      ctx.arc(x + 11, y - 22, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F3C65F";
      ctx.beginPath();
      ctx.arc(x - 24, y - 34 - bob * 1.4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function drawHeartShape(x, y, size, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.35);
      ctx.bezierCurveTo(size * 0.9, -size * 0.45, size * 1.15, size * 0.65, 0, size * 1.25);
      ctx.bezierCurveTo(-size * 1.15, size * 0.65, -size * 0.9, -size * 0.45, 0, size * 0.35);
      ctx.fill();
      ctx.restore();
    }

    function drawStormCloud(x, y, r) {
      ctx.save();
      ctx.fillStyle = "#6E7A8A";
      ctx.beginPath();
      ctx.arc(x - r * 0.55, y + 3, r * 0.62, 0, Math.PI * 2);
      ctx.arc(x, y - 5, r * 0.78, 0, Math.PI * 2);
      ctx.arc(x + r * 0.58, y + 3, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawScene() {
      drawBackground();
      state.items.forEach((it) => {
        if (it.type === "heart") drawHeartShape(it.x, it.y - 8, 12, "#C84B5B");
        else if (it.type === "gold-heart") drawHeartShape(it.x, it.y - 10, 14, "#E9A93B");
        else drawStormCloud(it.x, it.y, it.r);
      });
      const bob = state.player.y >= groundY - 1 ? Math.sin(state.scrollX * 0.14) * 2.5 : 0;
      drawSnoopy(state.player.x, state.player.y, bob);

      state.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / 0.65);
        ctx.fillStyle = p.color;
        ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      });
    }

    function loop(now) {
      if (!state.running) return;
      const dt = Math.min(0.05, (now - state.lastTime) / 1000);
      state.lastTime = now;

      state.scrollX += 210 * dt;
      if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - dt);

      state.player.vy += 1260 * dt;
      state.player.y += state.player.vy * dt;
      if (state.player.y >= groundY) {
        state.player.y = groundY;
        state.player.vy = 0;
        state.player.jumpsLeft = 2;
      }

      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnEntity();
        state.spawnTimer = 0.78 + Math.random() * 0.52;
      }

      const px = state.player.x;
      const py = state.player.y - 26;

      for (let i = state.items.length - 1; i >= 0; i -= 1) {
        const it = state.items[i];
        it.x -= it.vx * dt;
        const dist = Math.hypot(it.x - px, it.y - py);

        if (dist < it.r + 22) {
          if (it.type === "heart" || it.type === "gold-heart") {
            const pts = it.type === "gold-heart" ? 2 : 1;
            state.score = Math.min(targetHearts, state.score + pts);
            addPop(it.x, it.y - 12, `+${pts} ♥`, it.type === "gold-heart" ? "#C98517" : "#C84B5B");
            state.items.splice(i, 1);
            updateHud();
            if (state.score >= targetHearts) {
              state.won = true;
              drawScene();
              stopRun(winMessage, "Jugar otra vez");
              onWin();
              return;
            }
            continue;
          }
          if (it.type === "cloud" && state.invuln <= 0) {
            state.lives -= 1;
            state.invuln = 1.1;
            addPop(px, py - 24, "¡Ups!", "#526071");
            state.items.splice(i, 1);
            updateHud();
            if (state.lives <= 0) {
              drawScene();
              stopRun("Casi lo logras, Amor. Intenta otra vez.", "Reintentar");
              return;
            }
            continue;
          }
        }

        if (it.x < -60) state.items.splice(i, 1);
      }

      for (let i = state.particles.length - 1; i >= 0; i -= 1) {
        const p = state.particles[i];
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) state.particles.splice(i, 1);
      }

      drawScene();
      state.rafId = requestAnimationFrame(loop);
    }

    startBtn.addEventListener("click", resetRun);
    jumpBtn.addEventListener("click", jump);
    canvas.addEventListener("pointerdown", () => {
      if (state.running) jump();
    });

    window.addEventListener("keydown", (e) => {
      const gameSection = document.getElementById("step-4");
      if (!gameSection || !gameSection.classList.contains("is-active")) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (!state.running) resetRun();
        else jump();
      }
    });

    updateHud();
    drawScene();

    return {
      pause() {
        if (state.running) {
          stopRun("Juego en pausa. Pulsa para seguir.", "Continuar / Reiniciar");
        }
      }
    };
  }

  window.SnoopyMiniGame = { initSnoopyGame };
})();
