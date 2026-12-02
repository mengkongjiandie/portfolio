(() => {
  const works = window.PORTFOLIO_WORKS || [];
  let currentIndex = 0;

  // Render Chapters
  const mioGrid = document.getElementById("grid-mio");
  const gbcGrid = document.getElementById("grid-gbc");
  const amvGrid = document.getElementById("grid-amv");
  const audioGrid = document.getElementById("grid-audio");

  function createWorkCard(work) {
    const card = document.createElement("article");
    card.className = "work-card";
    card.dataset.workId = work.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `查看作品：${work.title}`);

    const flagText = work.pinned
      ? "置顶"
      : work.stats.plays
        ? `${work.stats.plays} 播放`
        : "";

    const primaryStat = work.stats.likes ? `<strong>${work.stats.likes}</strong> 赞` : "";
    const secondaryStat = work.stats.favorites
      ? `<span>${work.stats.favorites} 收藏</span>`
      : work.stats.plays
        ? `<span>${work.stats.plays} 播放</span>`
        : `<span>${work.date}</span>`;

    card.innerHTML = `
      <div class="work-media">
        <img src="${work.image}" alt="${work.title}" loading="lazy" />
        ${flagText ? `<span class="work-flag">${flagText}</span>` : ""}
      </div>
      <div class="work-info">
        <h4 class="work-title">${work.title}</h4>
        <p class="work-excerpt">${work.note}</p>
        <div class="work-metrics">
          <span>${primaryStat}</span>
          ${secondaryStat}
        </div>
      </div>
    `;
    return card;
  }

  function createAudioCard(work) {
    const card = document.createElement("article");
    card.className = "audio-card";
    card.dataset.workId = work.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `查看 AI 翻唱作品：${work.title}`);

    card.innerHTML = `
      <div class="audio-cover">
        <img src="${work.image}" alt="${work.title}" loading="lazy" />
        <span class="audio-duration">${work.duration || "VIDEO"}</span>
      </div>
      <div class="audio-body">
        <span class="pill pill-audio">${work.badge}</span>
        <h4>${work.title}</h4>
        <p>${work.note}</p>
        <div class="work-metrics">
          <span>${work.stats.likes ? `<strong>${work.stats.likes}</strong> 赞 · ` : ""}${work.stats.plays} 播放</span>
          <span>查看原视频</span>
        </div>
      </div>
    `;
    return card;
  }

  function createAmvCard(work) {
    const card = document.createElement("article");
    card.className = "amv-card";
    card.dataset.workId = work.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `查看 B 站剪辑作品：${work.title}`);

    card.innerHTML = `
      <div class="amv-media">
        <img src="${work.image}" alt="${work.title}" loading="lazy" />
        ${work.pinned ? `<span class="work-flag">自评最佳</span>` : ""}
        <span class="audio-duration">${work.duration || "AMV"}</span>
      </div>
      <div class="work-info">
        <h4 class="work-title">${work.title}</h4>
        <p class="work-excerpt">${work.note}</p>
        <div class="work-metrics">
          <span><strong>${work.stats.likes}</strong> 赞 · ${work.stats.plays} 播放</span>
          <span>${work.stats.favorites ? `${work.stats.favorites} 收藏` : work.date}</span>
        </div>
      </div>
    `;
    return card;
  }

  works.forEach((work) => {
    if (work.track === "mio" && !work.featured) {
      mioGrid.appendChild(createWorkCard(work));
    } else if (work.track === "gbc") {
      gbcGrid.appendChild(createWorkCard(work));
    } else if (work.track === "amv" && amvGrid) {
      amvGrid.appendChild(createAmvCard(work));
    } else if (work.track === "audio") {
      audioGrid.appendChild(createAudioCard(work));
    }
  });

  // Filter Tabs
  const filterBtns = document.querySelectorAll(".filter-btn");
  const chapters = document.querySelectorAll(".chapter-section");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      chapters.forEach((sec) => {
        const show = target === "all" || sec.dataset.chapter === target;
        sec.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbBadge = document.getElementById("lightboxBadge");
  const lbDate = document.getElementById("lightboxDate");
  const lbTitle = document.getElementById("lightboxTitle");
  const lbCaption = document.getElementById("lightboxCaption");
  const lbStats = document.getElementById("lightboxStats");
  const lbNote = document.getElementById("lightboxNote");
  const lbTags = document.getElementById("lightboxTags");
  const lbLink = document.getElementById("lightboxLink");

  function renderLightbox(index) {
    currentIndex = (index + works.length) % works.length;
    const w = works[currentIndex];
    lbImg.src = w.image;
    lbImg.alt = w.title;

    lbBadge.textContent = w.badge;
    lbBadge.className = `pill ${
      w.track === "mio"
        ? "pill-mio"
        : w.track === "gbc"
          ? "pill-nina"
          : w.track === "amv"
            ? "pill-amv"
            : "pill-audio"
    }`;
    lbDate.textContent = `${w.account} · ${w.date}`;
    lbTitle.textContent = w.title;
    lbCaption.textContent = w.caption;

    const statEntries = [];
    if (w.stats.likes) statEntries.push(`获赞 ${w.stats.likes}`);
    if (w.stats.plays) statEntries.push(`播放 ${w.stats.plays}`);
    if (w.stats.favorites) statEntries.push(`收藏 ${w.stats.favorites}`);
    if (w.stats.shares) statEntries.push(`转发 ${w.stats.shares}`);
    if (w.stats.comments) statEntries.push(`评论 ${w.stats.comments}`);
    if (w.duration) statEntries.push(`时长 ${w.duration}`);

    lbStats.innerHTML = statEntries.map((s) => `<span>${s}</span>`).join("");
    lbNote.textContent = `作品备注：${w.note}`;
    lbTags.innerHTML = (w.tags || []).map((t) => `<span>${t}</span>`).join("");
    lbLink.href = w.url;
    lbLink.textContent = w.url.includes("bilibili.com") ? "在 B 站观看原视频" : "在抖音查看原作品";
  }

  function openLightboxById(id) {
    const idx = works.findIndex((w) => w.id === id);
    if (idx === -1) return;
    renderLightbox(idx);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-work-id]");
    if (trigger) {
      openLightboxById(trigger.dataset.workId);
      return;
    }
    if (e.target.dataset.close === "true") {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const active = document.activeElement;
      if (active && active.dataset && active.dataset.workId) {
        e.preventDefault();
        openLightboxById(active.dataset.workId);
      }
    }
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") renderLightbox(currentIndex + 1);
  });

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => renderLightbox(currentIndex - 1));
  document.getElementById("lightboxNext").addEventListener("click", () => renderLightbox(currentIndex + 1));

  // Theme Toggle (Artbook Light <-> Film Darkroom Dark)
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeLabel.textContent = theme === "dark" ? "画册模式" : "暗房模式";
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (_) {}
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("portfolio-theme");
    } catch (_) {
      return null;
    }
  })();

  if (savedTheme === "dark") applyTheme("dark");

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // Copy Douyin ID with Toast Feedback
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  document.querySelectorAll(".copy-id-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.copy;
      const label = btn.dataset.copyLabel || "抖音号";
      try {
        await navigator.clipboard.writeText(id);
        showToast(`已复制${label}：${id}`);
      } catch (_) {
        showToast(`${label}：${id}`);
      }
    });
  });
})();
