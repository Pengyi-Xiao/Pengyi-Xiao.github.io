document.documentElement.classList.add("js");

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

if (window.lucide) {
  window.lucide.createIcons();
}

const pageTabs = [...document.querySelectorAll(".page-nav [data-page]")];
const pagePanels = [...document.querySelectorAll("[data-page-panel]")];
let activePanel;
let sectionObserver;

const setActiveLink = (id) => {
  const links = activePanel ? [...activePanel.querySelectorAll(".section-nav a")] : [];
  links.forEach((link) => {
    const active = link.hash === `#${id}`;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
};

const activatePage = (name, { updateHash = false, scrollTop = false } = {}) => {
  const panel = pagePanels.find((candidate) => candidate.dataset.pagePanel === name) || pagePanels[0];
  if (!panel) return;
  activePanel = panel;
  pagePanels.forEach((candidate) => { candidate.hidden = candidate !== panel; });
  panel.querySelectorAll('img[loading="lazy"]').forEach((image) => {
    image.loading = "eager";
    if (image.decode) image.decode().catch(() => {});
  });
  pageTabs.forEach((tab) => {
    const active = tab.dataset.page === panel.dataset.pagePanel;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  if (sectionObserver) sectionObserver.disconnect();
  const links = [...panel.querySelectorAll(".section-nav a")];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveLink(visible.target.id);
    }, { rootMargin: "-18% 0px -66% 0px", threshold: [0.05, 0.2, 0.5] });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  if (updateHash) history.pushState(null, "", `#${panel.dataset.pagePanel}`);
  if (scrollTop) document.querySelector(".page-nav")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const routeFromHash = () => {
  const key = decodeURIComponent(location.hash.slice(1));
  const target = key ? document.getElementById(key) : null;
  const targetPanel = target?.closest("[data-page-panel]");
  const pageName = targetPanel?.dataset.pagePanel || (pagePanels.some((panel) => panel.dataset.pagePanel === key) ? key : activePanel?.dataset.pagePanel || "about");
  activatePage(pageName);
  if (targetPanel && target !== targetPanel) {
    setActiveLink(target.id);
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }
};

pageTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activatePage(tab.dataset.page, { updateHash: true, scrollTop: true }));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? pageTabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + pageTabs.length) % pageTabs.length;
    pageTabs[nextIndex].focus();
    pageTabs[nextIndex].click();
  });
});
window.addEventListener("hashchange", routeFromHash);
routeFromHash();

const firstSectionLink = activePanel?.querySelector(".section-nav a");
setActiveLink(location.hash ? location.hash.slice(1) : firstSectionLink?.hash.slice(1));

const newsToggle = document.querySelector(".news-toggle");
const newsList = document.getElementById("news-list");
if (newsToggle && newsList) {
  const newsLabel = newsToggle.querySelector(".news-toggle-label");
  newsToggle.addEventListener("click", () => {
    const expanded = newsToggle.getAttribute("aria-expanded") === "true";
    newsToggle.setAttribute("aria-expanded", String(!expanded));
    newsList.classList.toggle("is-collapsed", expanded);
    if (newsLabel) newsLabel.textContent = expanded ? "Show all news" : "Collapse news";
  });
}

document.querySelectorAll(".car-project-video").forEach((figure) => {
  const video = figure.querySelector("video");
  const playButton = figure.querySelector(".video-play-button");
  if (!video || !playButton) return;
  playButton.addEventListener("click", () => {
    video.controls = true;
    video.play().catch(() => {
      video.load();
      video.play().catch(() => {});
    });
  });
  video.addEventListener("playing", () => figure.classList.add("has-played"), { once: true });
});

const waveCanvas = document.getElementById("particle-wave");
if (waveCanvas) {
  const context = waveCanvas.getContext("2d", { alpha: true });
  let waveWidth = 0;
  let waveHeight = 0;

  const sizeWave = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    waveWidth = window.innerWidth;
    waveHeight = window.innerHeight;
    waveCanvas.width = Math.round(waveWidth * ratio);
    waveCanvas.height = Math.round(waveHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const paintWaveLayer = (options) => {
    const mobile = waveWidth < 680;
    const columnGap = mobile ? 29 : 25;
    const rows = mobile ? 9 : 13;
    const columns = Math.ceil(waveWidth / columnGap) + 5;
    const scrollPhase = window.scrollY * .0015;

    for (let row = 0; row < rows; row += 1) {
      const depth = row / Math.max(rows - 1, 1);
      const perspective = .7 + depth * .72;
      const baseY = waveHeight * options.anchor + row * (mobile ? 11 : 13) * perspective;
      for (let column = -2; column < columns; column += 1) {
        const x = column * columnGap + Math.sin(row * .58) * 10;
        const broadWave = Math.sin(x * .0051 + row * .38 + scrollPhase) * options.amplitude;
        const fineWave = Math.cos(x * .009 + row * .64) * options.amplitude * .28;
        const y = baseY + (broadWave + fineWave) * (1 - depth * .2);
        const edgeFade = Math.min(1, Math.max(0, x / 90), Math.max(0, (waveWidth - x) / 90));
        const radius = (.85 + depth * .72) * options.scale;
        context.globalAlpha = options.alpha * (.55 + depth * .45) * edgeFade;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
    }
  };

  const paintWave = () => {
    context.clearRect(0, 0, waveWidth, waveHeight);
    context.fillStyle = "#8b5cf6";
    paintWaveLayer({ anchor: .52, amplitude: 48, alpha: .4, scale: 1.05 });
    context.fillStyle = "#6d28d9";
    paintWaveLayer({ anchor: .63, amplitude: 62, alpha: .76, scale: 1.38 });
  };

  sizeWave();
  paintWave();
  window.addEventListener("resize", () => {
    sizeWave();
    paintWave();
  }, { passive: true });
}

const qrWrapper = document.querySelector(".social-shortcuts");
const qrPopover = document.getElementById("social-qr-popover");
const qrImage = document.getElementById("social-qr-image");
const qrLink = document.getElementById("social-qr-link");
const qrName = document.getElementById("social-qr-name");
const qrTriggers = [...document.querySelectorAll(".social-trigger[data-qr]")];
const qrInfo = {
  wechat: { label: "WeChat", src: "assets/wechat-qr.jpg", alt: "WeChat QR code" },
  douyin: { label: "Douyin", src: "assets/douyin-qr.jpg", alt: "Douyin QR code" },
  bilibili: { label: "Bilibili", src: "assets/bilibili-qr.png", alt: "Bilibili QR code" },
  xiaohongshu: { label: "Xiaohongshu", src: "assets/xiaohongshu-qr.jpg", alt: "Xiaohongshu QR code" }
};
let qrCloseTimer;
let qrOpenSource = "";
const hoverCapable = window.matchMedia ? window.matchMedia("(hover: hover)").matches : true;

const closeQr = () => {
  if (!qrPopover) return;
  qrOpenSource = "";
  qrPopover.classList.remove("is-visible");
  qrPopover.hidden = true;
  qrPopover.dataset.key = "";
  qrTriggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
};

const openQr = (trigger, source = "click") => {
  if (!qrPopover || !qrImage || !qrLink || !qrName) return;
  const item = qrInfo[trigger.dataset.qr];
  if (!item) return;
  clearTimeout(qrCloseTimer);
  qrImage.src = item.src;
  qrImage.loading = "eager";
  qrImage.decoding = "async";
  qrImage.alt = item.alt;
  qrLink.href = item.src;
  qrName.textContent = item.label;
  qrPopover.dataset.key = trigger.dataset.qr;
  qrOpenSource = source;
  qrPopover.hidden = false;
  qrTriggers.forEach((button) => button.setAttribute("aria-expanded", button === trigger ? "true" : "false"));
  qrPopover.classList.add("is-visible");
};

const scheduleQrClose = () => {
  clearTimeout(qrCloseTimer);
  qrCloseTimer = window.setTimeout(closeQr, 180);
};

qrTriggers.forEach((trigger) => {
  if (hoverCapable) trigger.addEventListener("pointerenter", () => openQr(trigger, "hover"));
  trigger.addEventListener("focus", () => openQr(trigger, "focus"));
  if (hoverCapable) trigger.addEventListener("pointerleave", scheduleQrClose);
  trigger.addEventListener("blur", scheduleQrClose);
  trigger.addEventListener("click", () => {
    if (qrPopover?.classList.contains("is-visible") && qrPopover.dataset.key === trigger.dataset.qr) {
      if (qrOpenSource === "click") closeQr();
      else { qrOpenSource = "click"; clearTimeout(qrCloseTimer); }
    } else openQr(trigger, "click");
  });
});

if (hoverCapable) {
  qrPopover?.addEventListener("pointerenter", () => clearTimeout(qrCloseTimer));
  qrPopover?.addEventListener("pointerleave", scheduleQrClose);
}
document.addEventListener("click", (event) => {
  if (qrWrapper && !qrWrapper.contains(event.target)) closeQr();
});
