(() => {
  const hasGsap = typeof window.gsap !== "undefined";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const allWorks = (window.PORTFOLIO_WORKS || []).map((w, idx) => ({
    ...w,
    code: `ARC-${String(idx + 1).padStart(2, "0")}`,
    trackLabel:
      w.track === "mio"
        ? "七濑澪"
        : w.track === "gbc"
          ? "GBC 视觉"
          : w.track === "amv"
            ? "B 站剪辑"
            : "AI 翻唱"
  }));

  let activeFilter = "all";
  let activeView = "corridor";
  let filtered = [...allWorks];
  let activeIdx = 0;

  const corridorTrack = document.getElementById("corridorTrack");
  const wheelTrack = document.getElementById("wheelTrack");
  const indexList = document.getElementById("indexList");
  const gridList = document.getElementById("gridList");

  const corridorCode = document.getElementById("corridorCode");
  const corridorTitle = document.getElementById("corridorTitle");
  const corridorSub = document.getElementById("corridorSub");
  const corridorCounter = document.getElementById("corridorCounter");

  const wheelCode = document.getElementById("wheelCode");
  const wheelTitle = document.getElementById("wheelTitle");
  const wheelSub = document.getElementById("wheelSub");
  const wheelCounter = document.getElementById("wheelCounter");

  const previewImg = document.getElementById("indexPreviewImg");
  const previewBadge = document.getElementById("indexPreviewBadge");
  const previewCode = document.getElementById("indexPreviewCode");
  const previewTitle = document.getElementById("indexPreviewTitle");
  const previewNote = document.getElementById("indexPreviewNote");

  function primaryMetric(w) {
    if (w.video) return `1080P · ${w.duration}`;
    if (w.stats.likes && w.stats.plays) return `${w.stats.likes} 赞 · ${w.stats.plays} 播`;
    if (w.stats.likes) return `${w.stats.likes} 赞`;
    if (w.stats.plays) return `${w.stats.plays} 播放`;
    return w.date;
  }

  function rebuildStage() {
    filtered = activeFilter === "all" ? [...allWorks] : allWorks.filter((w) => w.track === activeFilter);
    activeIdx = 0;

    // 1. Build 3D Corridor cards
    corridorTrack.innerHTML = "";
    filtered.forEach((w, i) => {
      const el = document.createElement("article");
      el.className = "spatial-card";
      el.dataset.idx = String(i);
      el.innerHTML = `
        <img src="${w.image}" alt="${w.title}" loading="${i < 6 ? "eager" : "lazy"}" />
        <span class="spatial-card-tag">${w.code}</span>
        ${w.duration ? `<span class="spatial-card-dur">${w.duration}</span>` : ""}
      `;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (i === activeIdx) {
          openDetail(i);
        } else {
          setActiveIndex(i);
        }
      });
      corridorTrack.appendChild(el);
    });

    // 2. Build Turntable Wheel cards
    wheelTrack.innerHTML = "";
    filtered.forEach((w, i) => {
      const el = document.createElement("article");
      el.className = "wheel-card";
      el.dataset.idx = String(i);
      el.innerHTML = `
        <img src="${w.image}" alt="${w.title}" loading="${i < 6 ? "eager" : "lazy"}" />
        <span class="spatial-card-tag">${w.code}</span>
        ${w.duration ? `<span class="spatial-card-dur">${w.duration}</span>` : ""}
      `;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (i === activeIdx) {
          openDetail(i);
        } else {
          setActiveIndex(i);
        }
      });
      wheelTrack.appendChild(el);
    });

    // 3. Build Archive Index rows
    indexList.innerHTML = "";
    filtered.forEach((w, i) => {
      const row = document.createElement("div");
      row.className = "index-row";
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.innerHTML = `
        <span class="index-code">${w.code}</span>
        <span class="index-name">${w.title}</span>
        <span class="index-type">${w.trackLabel}</span>
        <span class="index-stat">${primaryMetric(w)}</span>
        <span class="index-date">${w.date}</span>
      `;
      row.addEventListener("mouseenter", () => updateIndexPreview(i, true));
      row.addEventListener("focus", () => updateIndexPreview(i, false));
      row.addEventListener("click", () => openDetail(i));
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetail(i);
        }
      });
      indexList.appendChild(row);
    });

    // 4. Build Grid cards
    gridList.innerHTML = "";
    filtered.forEach((w, i) => {
      const card = document.createElement("article");
      card.className = "grid-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div class="grid-media">
          <img src="${w.image}" alt="${w.title}" loading="lazy" />
          ${w.duration ? `<span class="spatial-card-dur">${w.duration}</span>` : ""}
        </div>
        <div class="grid-body">
          <div class="grid-top">
            <span class="code">${w.code}</span>
            <span>${w.trackLabel}</span>
          </div>
          <h3 class="grid-title">${w.title}</h3>
          <div class="grid-stat">${primaryMetric(w)}</div>
        </div>
      `;
      card.addEventListener("click", () => openDetail(i));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetail(i);
        }
      });
      gridList.appendChild(card);
    });

    layoutSpatial(true);
    updateIndexPreview(0, false);
  }

  function setActiveIndex(nextIdx) {
    if (!filtered.length) return;
    activeIdx = (nextIdx + filtered.length) % filtered.length;
    layoutSpatial(false);
  }

  function layoutSpatial(immediate) {
    if (!filtered.length) return;
    const isMobile = window.innerWidth <= 768;
    const dur = immediate || reduceMotion ? 0 : 0.56;

    // 3D Corridor layout via local GSAP
    const cCards = corridorTrack.querySelectorAll(".spatial-card");
    cCards.forEach((card, i) => {
      const offset = i - activeIdx;
      const abs = Math.abs(offset);
      const visible = abs <= 4;
      const x = offset * (isMobile ? 215 : 315);
      const z = -abs * (isMobile ? 115 : 155);
      const rotY = Math.max(-34, Math.min(34, -offset * 15));
      const scale = offset === 0 ? 1.06 : Math.max(0.76, 1 - abs * 0.09);
      const opacity = visible ? (offset === 0 ? 1 : Math.max(0.3, 1 - abs * 0.22)) : 0;

      card.style.zIndex = String(20 - abs);
      card.style.pointerEvents = visible ? "auto" : "none";

      if (hasGsap) {
        window.gsap.to(card, {
          x,
          y: 0,
          z,
          rotationY: rotY,
          scale,
          opacity,
          duration: dur,
          ease: "power3.out",
          overwrite: "auto"
        });
      } else {
        card.style.opacity = String(opacity);
        card.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${rotY}deg) scale(${scale})`;
      }
    });

    // Turntable Wheel layout via local GSAP (tuned arc: zero dead top space, zero bottom clip, clear badges)
    const wCards = wheelTrack.querySelectorAll(".wheel-card");
    const radius = isMobile ? 460 : 780;
    const stepDeg = isMobile ? 26 : 22.5;
    wCards.forEach((card, i) => {
      const offset = i - activeIdx;
      const abs = Math.abs(offset);
      const visible = abs <= 3;
      const angleDeg = offset * stepDeg;
      const rad = (angleDeg * Math.PI) / 180;
      const x = Math.sin(rad) * radius;
      const y = (1 - Math.cos(rad)) * radius * 0.52;
      const scale = offset === 0 ? 1.1 : Math.max(0.78, 1 - abs * 0.09);
      const opacity = visible ? (offset === 0 ? 1 : Math.max(0.32, 1 - abs * 0.24)) : 0;

      card.style.zIndex = String(20 - abs);
      card.style.pointerEvents = visible ? "auto" : "none";

      if (hasGsap) {
        window.gsap.to(card, {
          x,
          y,
          rotation: angleDeg * 0.72,
          scale,
          opacity,
          duration: dur,
          ease: "power3.out",
          overwrite: "auto"
        });
      } else {
        card.style.opacity = String(opacity);
        card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angleDeg * 0.72}deg) scale(${scale})`;
      }
    });

    const cur = filtered[activeIdx];
    const counterText = `${String(activeIdx + 1).padStart(2, "0")} / ${String(filtered.length).padStart(2, "0")}`;
    const subText = `${cur.trackLabel} · ${primaryMetric(cur)} · ${cur.date}`;

    corridorCode.textContent = cur.code;
    corridorTitle.textContent = cur.title;
    corridorSub.textContent = subText;
    corridorCounter.textContent = counterText;

    wheelCode.textContent = cur.code;
    wheelTitle.textContent = cur.title;
    wheelSub.textContent = subText;
    wheelCounter.textContent = counterText;
  }

  function updateIndexPreview(idx, animate) {
    const w = filtered[idx];
    if (!w) return;
    indexList.querySelectorAll(".index-row").forEach((r, i) => {
      r.classList.toggle("is-focused", i === idx);
    });
    if (previewImg.getAttribute("src") !== w.image) {
      previewImg.src = w.image;
      previewImg.alt = w.title;
      if (animate && hasGsap && !reduceMotion) {
        window.gsap.fromTo(
          previewImg,
          { opacity: 0.45, scale: 1.03 },
          { opacity: 1, scale: 1, duration: 0.28, ease: "power2.out", overwrite: "auto" }
        );
      }
    }
    previewBadge.textContent = w.badge;
    previewCode.textContent = w.code;
    previewTitle.textContent = w.title;
    previewNote.textContent = w.note;
  }

  // View Switcher
  const viewBtns = document.querySelectorAll(".view-btn");
  const viewPanels = document.querySelectorAll(".view-panel");
  const stageHint = document.getElementById("stageHint");
  const hintMap = {
    corridor: "滚轮 / 拖拽 / 方向键切换 · 点击焦点卡片查看详情",
    wheel: "滚轮 / 拖拽 / 方向键旋转转盘 · 点击焦点查看详情",
    index: "悬停目录行实时预览封面 · 点击进入作品详情",
    grid: "点击任意卡片查看高清原图或播放短片"
  };

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeView = btn.dataset.view;
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      viewPanels.forEach((p) => {
        p.classList.toggle("is-active", p.id === `view-${activeView}`);
      });
      stageHint.textContent = hintMap[activeView] || "";
      if (activeView === "index") {
        updateIndexPreview(activeIdx, false);
      } else {
        layoutSpatial(true);
      }
    });
  });

  // Category Filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      rebuildStage();
    });
  });

  // Prev / Next / Open buttons
  document.getElementById("corridorPrev").addEventListener("click", (e) => {
    e.stopPropagation();
    setActiveIndex(activeIdx - 1);
  });
  document.getElementById("corridorNext").addEventListener("click", (e) => {
    e.stopPropagation();
    setActiveIndex(activeIdx + 1);
  });
  document.getElementById("corridorOpen").addEventListener("click", (e) => {
    e.stopPropagation();
    openDetail(activeIdx);
  });
  document.getElementById("wheelPrev").addEventListener("click", (e) => {
    e.stopPropagation();
    setActiveIndex(activeIdx - 1);
  });
  document.getElementById("wheelNext").addEventListener("click", (e) => {
    e.stopPropagation();
    setActiveIndex(activeIdx + 1);
  });
  document.getElementById("wheelOpen").addEventListener("click", (e) => {
    e.stopPropagation();
    openDetail(activeIdx);
  });

  // Wheel & Drag interactions on Spatial Viewports
  let wheelLock = false;
  function attachSpatialGestures(el) {
    el.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) < 8 && Math.abs(e.deltaX) < 8) return;
        e.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        setActiveIndex(activeIdx + (delta > 0 ? 1 : -1));
        setTimeout(() => {
          wheelLock = false;
        }, 190);
      },
      { passive: false }
    );

    let startX = null;
    el.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
    });
    el.addEventListener("pointerup", (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) {
        setActiveIndex(activeIdx + (dx < 0 ? 1 : -1));
      }
    });
  }

  attachSpatialGestures(document.getElementById("corridorViewport"));
  attachSpatialGestures(document.getElementById("wheelViewport"));

  // Detail Modal
  const detailModal = document.getElementById("detailModal");
  const detailShell = detailModal.querySelector(".detail-shell");
  const detailCode = document.getElementById("detailCode");
  const detailImg = document.getElementById("detailImg");
  const detailVideo = document.getElementById("detailVideo");
  const detailBadge = document.getElementById("detailBadge");
  const detailDate = document.getElementById("detailDate");
  const detailTitle = document.getElementById("detailTitle");
  const detailCaption = document.getElementById("detailCaption");
  const detailStats = document.getElementById("detailStats");
  const detailNote = document.getElementById("detailNote");
  const detailTags = document.getElementById("detailTags");
  const detailLink = document.getElementById("detailLink");

  let detailIdx = 0;

  function renderDetail(idx) {
    detailIdx = (idx + filtered.length) % filtered.length;
    const w = filtered[detailIdx];
    detailCode.textContent = `${w.code} · ${String(detailIdx + 1).padStart(2, "0")}/${String(filtered.length).padStart(2, "0")}`;
    detailBadge.textContent = w.badge;
    detailDate.textContent = `${w.account} · ${w.date}`;
    detailTitle.textContent = w.title;
    detailCaption.textContent = w.caption;
    detailNote.textContent = w.note;
    detailTags.innerHTML = (w.tags || []).map((t) => `<span>${t}</span>`).join("");

    detailVideo.pause();
    if (w.video) {
      detailImg.hidden = true;
      detailVideo.hidden = false;
      detailVideo.poster = w.image;
      if (detailVideo.getAttribute("src") !== w.video) {
        detailVideo.setAttribute("src", w.video);
      }
    } else {
      detailVideo.hidden = true;
      detailImg.hidden = false;
      detailImg.src = w.image;
      detailImg.alt = w.title;
    }

    const statEntries = [];
    if (w.stats.resolution) statEntries.push(`画质 ${w.stats.resolution}`);
    if (w.stats.likes) statEntries.push(`获赞 ${w.stats.likes}`);
    if (w.stats.plays) statEntries.push(`播放 ${w.stats.plays}`);
    if (w.stats.favorites) statEntries.push(`收藏 ${w.stats.favorites}`);
    if (w.stats.shares) statEntries.push(`转发 ${w.stats.shares}`);
    if (w.stats.comments) statEntries.push(`评论 ${w.stats.comments}`);
    if (w.duration) statEntries.push(`时长 ${w.duration}`);
    detailStats.innerHTML = statEntries.map((s) => `<span>${s}</span>`).join("");

    if (w.url) {
      detailLink.hidden = false;
      detailLink.href = w.url;
      detailLink.textContent = w.url.includes("bilibili.com") ? "在 B 站观看原视频" : "在抖音查看原作品";
    } else {
      detailLink.hidden = true;
    }
  }

  function openDetail(idx) {
    renderDetail(idx);
    detailModal.classList.add("is-open");
    detailModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (hasGsap && !reduceMotion && detailShell) {
      window.gsap.fromTo(
        detailShell,
        { opacity: 0, y: 14, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: "power2.out", overwrite: "auto" }
      );
    }
  }

  function closeDetail() {
    detailVideo.pause();
    detailModal.classList.remove("is-open");
    detailModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.getElementById("detailClose").addEventListener("click", closeDetail);
  document.getElementById("detailPrev").addEventListener("click", () => renderDetail(detailIdx - 1));
  document.getElementById("detailNext").addEventListener("click", () => renderDetail(detailIdx + 1));
  detailModal.addEventListener("click", (e) => {
    if (e.target.dataset.close === "true") closeDetail();
  });

  // Global keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (detailModal.classList.contains("is-open")) {
      if (e.key === "Escape") closeDetail();
      if (e.key === "ArrowLeft") renderDetail(detailIdx - 1);
      if (e.key === "ArrowRight") renderDetail(detailIdx + 1);
      return;
    }
    if (activeView === "corridor" || activeView === "wheel") {
      if (e.key === "ArrowLeft") setActiveIndex(activeIdx - 1);
      if (e.key === "ArrowRight") setActiveIndex(activeIdx + 1);
      if (
        e.key === "Enter" &&
        (document.activeElement === document.body ||
          document.activeElement.classList.contains("spatial-viewport") ||
          document.activeElement.classList.contains("wheel-viewport"))
      ) {
        openDetail(activeIdx);
      }
    }
  });

  // Theme Toggle
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    themeLabel.textContent = t === "dark" ? "画册" : "暗房";
    try {
      localStorage.setItem("portfolio-v2-theme", t);
    } catch (_) {}
  }
  try {
    if (localStorage.getItem("portfolio-v2-theme") === "dark") applyTheme("dark");
  } catch (_) {}
  themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  // Copy Toast
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      const label = btn.dataset.copyLabel || "内容";
      try {
        await navigator.clipboard.writeText(val);
        showToast(`已复制${label}：${val}`);
      } catch (_) {
        showToast(`${label}：${val}`);
      }
    });
  });

  window.addEventListener("resize", () => layoutSpatial(true));
  rebuildStage();
})();
