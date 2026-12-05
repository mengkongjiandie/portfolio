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
  let filtered = [...allWorks];
  let detailIdx = 0;

  const gridList = document.getElementById("gridList");

  function primaryMetric(w) {
    if (w.video) return `1080P 短片 · ${w.duration}`;
    if (w.stats.likes && w.stats.plays) return `${w.stats.likes} 赞 · ${w.stats.plays} 播`;
    if (w.stats.likes) return `${w.stats.likes} 赞`;
    if (w.stats.plays) return `${w.stats.plays} 播放`;
    return w.date;
  }

  function renderGrid(animate) {
    filtered = activeFilter === "all" ? [...allWorks] : allWorks.filter((w) => w.track === activeFilter);
    gridList.innerHTML = "";

    filtered.forEach((w, i) => {
      const card = document.createElement("article");
      card.className = "grid-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `查看作品：${w.title}`);

      card.innerHTML = `
        <div class="grid-media">
          <img src="${w.image}" alt="${w.title}" loading="${i < 6 ? "eager" : "lazy"}" />
          ${w.duration ? `<span class="grid-dur">${w.duration}</span>` : ""}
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

    if (animate && hasGsap && !reduceMotion) {
      window.gsap.fromTo(
        gridList.querySelectorAll(".grid-card"),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.025, ease: "power2.out", overwrite: "auto" }
      );
    }
  }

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
      renderGrid(true);
    });
  });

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
      detailImg.removeAttribute("src");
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
        { opacity: 0, y: 12, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: "power2.out", overwrite: "auto" }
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

  document.addEventListener("keydown", (e) => {
    if (!detailModal.classList.contains("is-open")) return;
    if (e.key === "Escape") closeDetail();
    if (e.key === "ArrowLeft") renderDetail(detailIdx - 1);
    if (e.key === "ArrowRight") renderDetail(detailIdx + 1);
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

  renderGrid(false);
})();
