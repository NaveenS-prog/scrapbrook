const content = window.scrapbookContent || {};
const ASSET_V = "20261230";
const withAssetVersion = (url) => {
  if (!url || !String(url).startsWith("./assets/")) return url;
  return String(url).includes("?") ? url : `${url}?v=${ASSET_V}`;
};
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch];
  });
}

// ---------- Ambient Starfield Canvas ----------
(function initStarfield() {
  const canvas = document.getElementById("starfield-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let stars = [];
  let rafId = null;
  let hidden = false;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(115, Math.max(46, Math.floor((width * height) / 14500)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() < 0.75 ? 0.7 + Math.random() * 0.8 : 1.5 + Math.random() * 0.7,
      baseAlpha: 0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0005 + Math.random() * 0.0012,
      drift: (Math.random() - 0.5) * 0.06,
      tint: Math.random() < 0.45 ? "246, 224, 174" : "255, 252, 244",
    }));
  }

  function render(now) {
    if (hidden) return;
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      if (!prefersReducedMotion) {
        s.y -= s.drift;
        if (s.y < -4) s.y = height + 4;
        if (s.y > height + 4) s.y = -4;
      }
      const twinkle = prefersReducedMotion ? 0 : Math.sin(now * s.speed + s.phase) * 0.25;
      const alpha = Math.max(0.08, Math.min(0.92, s.baseAlpha + twinkle));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.tint}, ${alpha})`;
      ctx.fill();
    }
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(render);
    }
  }

  resize();
  window.addEventListener("resize", () => {
    const newW = window.innerWidth;
    const newH = window.innerHeight;
    // Ignore tiny mobile URL-bar height shifts so stars don't flicker while scrolling
    if (Math.abs(newW - width) > 2 || Math.abs(newH - height) > 140) {
      resize();
      if (prefersReducedMotion) render(0);
    }
  });

  document.addEventListener("visibilitychange", () => {
    hidden = document.hidden;
    if (hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!hidden && !prefersReducedMotion && !rafId) {
      rafId = requestAnimationFrame(render);
    }
  });

  if (prefersReducedMotion) {
    render(0);
  } else {
    rafId = requestAnimationFrame(render);
  }
})();

// ---------- Champagne Gold Sparkler Canvas ----------
const sparklerCanvas = document.getElementById("sparkler-canvas");
const sparklerCtx = sparklerCanvas ? sparklerCanvas.getContext("2d") : null;
let sparks = [];
let sparkRafId = null;

function resizeSparkler() {
  if (!sparklerCanvas || !sparklerCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  sparklerCanvas.width = Math.floor(window.innerWidth * dpr);
  sparklerCanvas.height = Math.floor(window.innerHeight * dpr);
  sparklerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeSparkler();
window.addEventListener("resize", resizeSparkler);

function launchSparklers(originX = window.innerWidth / 2, originY = window.innerHeight * 0.45, count = 72) {
  if (!sparklerCtx || prefersReducedMotion) return;
  const palette = ["#f7e3a8", "#e6b85c", "#fff9ea", "#d99b38", "#f3c778"];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.2 + Math.random() * 6.8;
    sparks.push({
      x: originX + (Math.random() - 0.5) * 40,
      y: originY + (Math.random() - 0.5) * 24,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (1.8 + Math.random() * 2.4),
      size: 1.5 + Math.random() * 2.4,
      life: 1,
      decay: 0.011 + Math.random() * 0.012,
      color: palette[i % palette.length],
    });
  }
  if (!sparkRafId) sparkRafId = requestAnimationFrame(tickSparklers);
}

function tickSparklers() {
  if (!sparklerCtx || !sparklerCanvas) return;
  sparklerCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  sparks = sparks.filter((p) => p.life > 0.02);

  for (const p of sparks) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.11;
    p.vx *= 0.985;
    p.life -= p.decay;

    sparklerCtx.globalAlpha = Math.max(0, p.life);
    sparklerCtx.fillStyle = p.color;
    sparklerCtx.beginPath();
    sparklerCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    sparklerCtx.fill();
  }
  sparklerCtx.globalAlpha = 1;

  if (sparks.length > 0) {
    sparkRafId = requestAnimationFrame(tickSparklers);
  } else {
    sparkRafId = null;
    sparklerCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

// ---------- Vinyl Player (Frangipani) with Smooth Fade & Ring ----------
const cdButton = document.getElementById("cd-button");
const bgMusic = document.getElementById("bg-music");
const cdInfoLabel = document.getElementById("cd-info-label");
const cdProgressRing = document.getElementById("cd-progress-ring");
const RING_CIRCUMFERENCE = 207.35;
const TARGET_VOLUME = 0.82;
let fadeTimer = null;

function clearFade() {
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function showMissingAudioState() {
  cdButton?.classList.remove("playing");
  cdButton?.classList.add("audio-missing");
  if (cdInfoLabel) cdInfoLabel.textContent = "Add assets/audio/frangipani.mp3";
}

function fadeAudioIn() {
  if (!bgMusic) return;
  clearFade();
  bgMusic.volume = 0.04;
  return bgMusic
    .play()
    .then(() => {
      cdButton?.classList.remove("audio-missing");
      cdButton?.classList.add("playing");
      if (cdInfoLabel) cdInfoLabel.textContent = "Frangipani — Kaber Vasuki";
      const start = performance.now();
      const duration = 1200;
      fadeTimer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - start) / duration);
        bgMusic.volume = 0.04 + (TARGET_VOLUME - 0.04) * progress;
        if (progress >= 1) clearFade();
      }, 40);
    })
    .catch(() => {
      showMissingAudioState();
    });
}

function fadeAudioOut() {
  if (!bgMusic) return;
  clearFade();
  const initial = bgMusic.volume || TARGET_VOLUME;
  const start = performance.now();
  const duration = 380;
  fadeTimer = setInterval(() => {
    const progress = Math.min(1, (performance.now() - start) / duration);
    bgMusic.volume = initial * (1 - progress);
    if (progress >= 1) {
      clearFade();
      bgMusic.pause();
      bgMusic.volume = TARGET_VOLUME;
      cdButton?.classList.remove("playing");
    }
  }, 30);
}

if (cdButton && bgMusic) {
  cdButton.addEventListener("click", () => {
    if (bgMusic.paused) {
      fadeAudioIn();
    } else {
      fadeAudioOut();
    }
  });

  bgMusic.addEventListener("timeupdate", () => {
    if (!cdProgressRing || !bgMusic.duration) return;
    const ratio = Math.min(1, bgMusic.currentTime / bgMusic.duration);
    cdProgressRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
  });

  bgMusic.addEventListener("error", showMissingAudioState, true);
}

// ---------- Folio Opener Sequence ----------
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("scrapbook-locked");

  const openEnvBtn = document.getElementById("open-envelope-btn");
  const envWrapper = document.getElementById("envelope-wrapper");
  const enterBtn = document.getElementById("enter-scrapbook-btn");
  const scrollCue = document.getElementById("scroll-cue");
  const soundOnOpen = document.getElementById("sound-on-open");

  if (openEnvBtn && envWrapper) {
    openEnvBtn.addEventListener("click", () => {
      if (envWrapper.classList.contains("untying")) return;

      if (soundOnOpen?.checked && bgMusic?.paused) {
        fadeAudioIn();
      }

      envWrapper.classList.add("untying");

      setTimeout(() => {
        envWrapper.classList.add("opening");
      }, 650);

      setTimeout(() => {
        envWrapper.classList.add("revealed");
        document.body.classList.remove("scrapbook-locked");
        document.body.classList.add("scrapbook-unlocked");
        const rect = envWrapper.getBoundingClientRect();
        launchSparklers(rect.left + rect.width / 2, rect.top + rect.height / 2, 64);
        updateReadingProgress();
      }, 1350);
    });
  }

  const scrollToIntro = (event) => {
    event?.preventDefault();
    document.querySelector("#intro")?.scrollIntoView({ behavior: "smooth" });
  };
  enterBtn?.addEventListener("click", scrollToIntro);
  scrollCue?.addEventListener("click", scrollToIntro);
});

// ---------- Hydrate Content ----------
document.querySelectorAll("[data-content]").forEach((node) => {
  const key = node.dataset.content;
  if (Object.prototype.hasOwnProperty.call(content, key)) {
    node.textContent = content[key];
  }
});

// Dynamic images + videos + Smart Portrait/Landscape Detection
function isVideoSrc(src) {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(String(src || ""));
}

function applyOrientationFromDims(el, w, h) {
  const frame = el.closest(".photo-frame");
  if (!frame || !w || !h) return;
  const isLandscape = w > h * 1.05;
  frame.classList.toggle("is-landscape", isLandscape);
  frame.classList.toggle("is-portrait", !isLandscape);
}

function applyOrientation(img) {
  applyOrientationFromDims(img, img.naturalWidth, img.naturalHeight);
}

document.querySelectorAll("[data-image]").forEach((img) => {
  const key = img.dataset.image;
  const src = withAssetVersion(content[key]);
  const poster = withAssetVersion(content[`${key}Poster`]);
  const caption = img.closest("figure")?.querySelector("figcaption")?.textContent || "2026 memory";

  if (src && isVideoSrc(src)) {
    const frame = img.closest(".photo-frame");
    const video = document.createElement("video");
    video.className = "card-video";
    video.src = src;
    if (poster) video.poster = poster;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("aria-label", caption);
    video.dataset.video = key;

    img.replaceWith(video);

    if (frame) {
      frame.classList.add("is-video-frame");
      if (poster) {
        frame.style.setProperty("--video-poster", `url("${poster}")`);
      }
    }

    video.play().catch(() => {});
    return;
  }

  if (src && img.getAttribute("src") !== src) {
    img.src = src;
  }
  img.loading = "eager";
  img.alt = caption;

  if (img.complete && img.naturalWidth) {
    applyOrientation(img);
  } else {
    img.addEventListener("load", () => applyOrientation(img), { once: true });
  }
});

// Warm-decode every photo + wishlist image right after opener paints so scrolling is instant
let imagesPreloaded = false;
function warmAllImages() {
  if (imagesPreloaded) return;
  imagesPreloaded = true;
  const urls = new Set();
  Object.entries(content).forEach(([k, v]) => {
    if (typeof v === "string" && (k.includes("Photo") || k.includes("Poster")) && !isVideoSrc(v) && v.startsWith("./assets/")) {
      urls.add(withAssetVersion(v));
    }
  });
  (content.wishlistItems || []).forEach((item) => {
    if (item.image && !isVideoSrc(item.image)) urls.add(withAssetVersion(item.image));
  });
  urls.forEach((url) => {
    const pre = new Image();
    pre.decoding = "async";
    pre.src = url;
    if (typeof pre.decode === "function") {
      pre.decode().catch(() => {});
    }
  });
}
window.addEventListener("load", () => setTimeout(warmAllImages, 150), { once: true });

// Appreciation flip cards
const appreciationCards = document.querySelector("[data-appreciation-cards]");
if (appreciationCards) {
  appreciationCards.innerHTML = (content.appreciationCards || [])
    .map(
      (card, index) => `
        <button class="flip-card" type="button" aria-pressed="false">
          <span class="flip-card-inner">
            <span class="flip-face flip-front">
              <span class="card-number">${String(index + 1).padStart(2, "0")}</span>
              <strong>${escapeHtml(card.front)}</strong>
              <small>Tap to reveal</small>
            </span>
            <span class="flip-face flip-back">
              <span>${escapeHtml(card.back)}</span>
            </span>
          </span>
        </button>
      `
    )
    .join("");

  appreciationCards.querySelectorAll(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      const isOpen = card.classList.toggle("is-open");
      card.setAttribute("aria-pressed", String(isOpen));
    });
  });
}

// Chaos Board sticky notes
const funnyNotes = document.querySelector("[data-funny-notes]");
if (funnyNotes) {
  funnyNotes.innerHTML = (content.funnyNotes || [])
    .map((note, index) => `<p class="sticky-note note-${(index % 5) + 1}">${escapeHtml(note)}</p>`)
    .join("");
}

// 2027 Promises & Predictions
const futureItems = document.querySelector("[data-future-items]");
if (futureItems) {
  futureItems.innerHTML = (content.futureItems || [])
    .map(
      (item) => `
        <article class="future-item">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.text)}</p>
        </article>
      `
    )
    .join("");
}

// ---------- Reading Progress & Chapter Rail ----------
const progressBar = document.getElementById("reading-progress-bar");
const pages = Array.from(document.querySelectorAll(".page"));
const chapterDotsWrap = document.getElementById("chapter-dots");
const chapterCounter = document.getElementById("chapter-counter");

if (chapterDotsWrap && pages.length) {
  chapterDotsWrap.innerHTML = pages
    .map(
      (page, idx) =>
        `<button class="chapter-dot ${idx === 0 ? "is-active" : ""}" type="button" data-target="#${page.id}" data-tooltip="${String(idx + 1).padStart(2, "0")} — ${escapeHtml(page.dataset.label || page.id)}" aria-label="Jump to page ${idx + 1}"></button>`
    )
    .join("");

  chapterDotsWrap.querySelectorAll(".chapter-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = document.querySelector(dot.dataset.target);
      target?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

const chapterDots = Array.from(document.querySelectorAll(".chapter-dot"));

let progressTicking = false;
function updateReadingProgress() {
  if (!progressBar) return;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100));
  progressBar.style.width = `${pct}%`;
  progressTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!progressTicking) {
      progressTicking = true;
      requestAnimationFrame(updateReadingProgress);
    }
  },
  { passive: true }
);

// Visibility & active chapter observers
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.14 }
);

const activeChapterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const idx = pages.indexOf(entry.target);
      if (idx === -1) return;
      if (chapterCounter) {
        chapterCounter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}`;
      }
      chapterDots.forEach((dot, dIdx) => dot.classList.toggle("is-active", dIdx === idx));
    });
  },
  { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
);

pages.forEach((page) => {
  revealObserver.observe(page);
  activeChapterObserver.observe(page);
});

// ---------- Swipeable Gallery Lightbox (Photos + Videos) ----------
const zoomModal = document.getElementById("zoom-modal");
const zoomImg = document.getElementById("zoom-img");
const zoomVideo = document.getElementById("zoom-video");
const zoomCaption = document.getElementById("zoom-caption");
const zoomCounter = document.getElementById("zoom-counter");
const zoomClose = document.getElementById("zoom-close");
const zoomPrev = document.getElementById("zoom-prev");
const zoomNext = document.getElementById("zoom-next");

const galleryItems = Array.from(document.querySelectorAll(".photo-card img, .photo-card video"));
let currentGalleryIndex = 0;
let resumeMusicAfterVideo = false;

function stopLightboxVideo() {
  if (!zoomVideo) return;
  zoomVideo.pause();
  zoomVideo.removeAttribute("src");
  zoomVideo.removeAttribute("poster");
  zoomVideo.load();
  zoomVideo.hidden = true;
  if (resumeMusicAfterVideo && bgMusic && bgMusic.paused) {
    resumeMusicAfterVideo = false;
    fadeAudioIn();
  }
}

function showGalleryItem(index) {
  if (!galleryItems.length || !zoomImg || !zoomCaption) return;
  currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
  const media = galleryItems[currentGalleryIndex];
  const caption = media.closest("figure")?.querySelector("figcaption")?.textContent || "2026 Memory";

  if (media.tagName === "VIDEO" && zoomVideo) {
    if (bgMusic && !bgMusic.paused) {
      resumeMusicAfterVideo = true;
      fadeAudioOut();
    }
    zoomImg.hidden = true;
    zoomImg.src = "";
    zoomVideo.hidden = false;
    zoomVideo.src = media.currentSrc || media.src;
    if (media.poster) zoomVideo.poster = media.poster;
    zoomVideo.muted = false;
    zoomVideo.play().catch(() => {});
  } else {
    stopLightboxVideo();
    zoomImg.hidden = false;
    zoomImg.src = media.src;
    zoomImg.alt = caption;
  }

  zoomCaption.textContent = caption;
  if (zoomCounter) {
    zoomCounter.textContent = `${currentGalleryIndex + 1} / ${galleryItems.length}`;
  }
}

function openLightbox(index) {
  if (!zoomModal) return;
  showGalleryItem(index);
  zoomModal.classList.add("active");
  zoomModal.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  if (!zoomModal) return;
  stopLightboxVideo();
  zoomModal.classList.remove("active");
  zoomModal.setAttribute("aria-hidden", "true");
}

galleryItems.forEach((media, index) => {
  media.addEventListener("click", () => openLightbox(index));
});

zoomClose?.addEventListener("click", closeLightbox);
zoomPrev?.addEventListener("click", () => showGalleryItem(currentGalleryIndex - 1));
zoomNext?.addEventListener("click", () => showGalleryItem(currentGalleryIndex + 1));

zoomModal?.addEventListener("click", (event) => {
  if (event.target === zoomModal) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!zoomModal?.classList.contains("active")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showGalleryItem(currentGalleryIndex - 1);
  if (event.key === "ArrowRight") showGalleryItem(currentGalleryIndex + 1);
});

// Touch swipe support on mobile (ignore swipes on video scrubber controls)
let touchStartX = 0;
let touchOnVideo = false;
zoomModal?.addEventListener(
  "touchstart",
  (event) => {
    touchOnVideo = event.target === zoomVideo || Boolean(event.target?.closest?.("video"));
    touchStartX = event.changedTouches[0]?.screenX || 0;
  },
  { passive: true }
);
zoomModal?.addEventListener(
  "touchend",
  (event) => {
    if (touchOnVideo) return;
    const endX = event.changedTouches[0]?.screenX || 0;
    const delta = endX - touchStartX;
    if (Math.abs(delta) > 48) {
      showGalleryItem(delta > 0 ? currentGalleryIndex - 1 : currentGalleryIndex + 1);
    }
  },
  { passive: true }
);

// ---------- Page 10: Seal Our 2027 Pact ----------
const pactButton = document.getElementById("pact-button");
const pactBadge = document.getElementById("pact-badge");
const pactBadgeText = document.getElementById("pact-badge-text");
const pactStampDate = document.getElementById("pact-stamp-date");
const finalPage = document.getElementById("final");

pactButton?.addEventListener("click", (event) => {
  pactButton.disabled = true;
  const rect = event.currentTarget.getBoundingClientRect();
  launchSparklers(rect.left + rect.width / 2, rect.top, 88);

  if (finalPage && !finalPage.classList.contains("pact-sealed")) {
    const stampLabel = "JAN 2027";
    finalPage.classList.add("pact-sealed");
    if (pactStampDate) pactStampDate.textContent = stampLabel;
    if (pactBadgeText) pactBadgeText.textContent = `2027 Best Friends Pact • Sealed ${stampLabel}`;
    pactBadge?.classList.add("is-visible");
    pactButton.textContent = "Celebrate 2027 Again";
  }

  window.setTimeout(() => {
    pactButton.disabled = false;
  }, 900);
});

// ---------- Page 11: Gift Wishlist & Compulsory 2027 Meetup ----------
const wishlistContainer = document.querySelector("[data-wishlist-items]");
const wishlistNote = document.getElementById("wishlist-note");
const wishlistSubmitBtn = document.getElementById("wishlist-submit-btn");
const wishlistCopyBtn = document.getElementById("wishlist-copy-btn");
const wishlistWaBtn = document.getElementById("wishlist-wa-btn");
const wishlistSummary = document.getElementById("wishlist-summary");

const wishlistData = Array.isArray(content.wishlistItems) ? content.wishlistItems : [];
let noteTimer = null;

function showWishlistNote(message) {
  if (!wishlistNote) return;
  wishlistNote.textContent = message;
  wishlistNote.classList.add("is-visible");
  if (noteTimer) clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    wishlistNote.classList.remove("is-visible");
  }, 2600);
}

if (wishlistContainer && wishlistData.length) {
  wishlistContainer.innerHTML = wishlistData
    .map((item) => {
      const isRequired = Boolean(item.required);
      const badgeText = item.badge || (isRequired ? "Required" : "");
      return `
        <article class="wishlist-item ${isRequired ? "is-required is-selected" : ""}" data-wishlist-id="${escapeHtml(item.id)}">
          <label class="wishlist-label">
            <input
              type="checkbox"
              class="wishlist-checkbox"
              value="${escapeHtml(item.id)}"
              ${isRequired ? 'checked data-required="true"' : ""}
            />
            ${
              item.image
                ? `<div class="wishlist-media">
                     <img src="${escapeHtml(withAssetVersion(item.image))}" alt="${escapeHtml(item.title)}" loading="eager" decoding="async" />
                     <span class="wishlist-check" aria-hidden="true">✓</span>
                   </div>`
                : `<span class="wishlist-check" aria-hidden="true">✓</span>`
            }
            <div class="wishlist-body">
              <span class="wishlist-title-row">
                <strong>${escapeHtml(item.title)}</strong>
                ${badgeText ? `<span class="wishlist-badge ${isRequired ? "is-required" : ""}">${escapeHtml(badgeText)}</span>` : ""}
              </span>
              ${item.detail ? `<span class="wishlist-detail">${escapeHtml(item.detail)}</span>` : ""}
            </div>
          </label>
          ${
            Array.isArray(item.links) && item.links.length
              ? `<div class="wishlist-footer has-multi-links">
                   ${item.links
                     .map(
                       (l) =>
                         `<a class="wishlist-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label || "View ↗")}</a>`
                     )
                     .join("")}
                 </div>`
              : item.link
                ? `<div class="wishlist-footer">
                     <a class="wishlist-link" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.linkLabel || "View link ↗")}</a>
                   </div>`
                : ""
          }
        </article>
      `;
    })
    .join("");

  wishlistContainer.querySelectorAll(".wishlist-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const row = checkbox.closest(".wishlist-item");
      if (checkbox.dataset.required === "true" && !checkbox.checked) {
        checkbox.checked = true;
        row?.classList.add("is-selected");
        row?.classList.remove("shake");
        void row?.offsetWidth;
        row?.classList.add("shake");
        showWishlistNote("Nice try—meeting me twice in 2027 is mandatory.");
        return;
      }
      row?.classList.toggle("is-selected", checkbox.checked);
    });
  });
}

function getSelectedWishlistItems() {
  const checkedIds = new Set(
    Array.from(document.querySelectorAll(".wishlist-checkbox:checked")).map((cb) => cb.value)
  );
  return wishlistData.filter((item) => item.required || checkedIds.has(item.id));
}

function buildWishlistShareText() {
  const selected = getSelectedWishlistItems();
  const names = selected.map((item) => item.title);
  return {
    selected,
    names,
    optionalCount: selected.filter((item) => !item.required).length,
    shareText: `My 2027 gift pick(s) for you:\n- ${names.join("\n- ")}`,
  };
}

function syncWishlistShareLinks() {
  const { shareText } = buildWishlistShareText();
  if (wishlistWaBtn) {
    wishlistWaBtn.href = `https://wa.me/916379620132?text=${encodeURIComponent(shareText)}`;
  }
  if (wishlistCopyBtn) {
    wishlistCopyBtn.dataset.summary = shareText;
  }
}

wishlistContainer?.addEventListener("change", syncWishlistShareLinks);
wishlistWaBtn?.addEventListener("click", syncWishlistShareLinks);
syncWishlistShareLinks();

wishlistSubmitBtn?.addEventListener("click", (event) => {
  const { names, optionalCount, shareText } = buildWishlistShareText();

  const rect = event.currentTarget.getBoundingClientRect();
  launchSparklers(rect.left + rect.width / 2, rect.top, 64);

  if (wishlistSummary) {
    wishlistSummary.hidden = false;
    wishlistSummary.innerHTML =
      optionalCount > 0
        ? `<strong>Locked in!</strong> You picked: ${escapeHtml(names.join(", "))}. Send it straight on WhatsApp or copy it below.`
        : `<strong>Locked in!</strong> At minimum we're definitely doing: ${escapeHtml(names.join(", "))}. (No pressure on the MacBook... okay maybe a little.)`;
  }
  if (wishlistWaBtn) {
    wishlistWaBtn.hidden = false;
    wishlistWaBtn.href = `https://wa.me/916379620132?text=${encodeURIComponent(shareText)}`;
  }
  if (wishlistCopyBtn) {
    wishlistCopyBtn.hidden = false;
    wishlistCopyBtn.dataset.summary = shareText;
  }
});

wishlistCopyBtn?.addEventListener("click", () => {
  const text = wishlistCopyBtn.dataset.summary || "";
  if (!text) return;
  navigator.clipboard?.writeText(text).then(
    () => {
      wishlistCopyBtn.textContent = "Copied ✓";
      setTimeout(() => {
        wishlistCopyBtn.textContent = "Copy Selection";
      }, 2000);
    },
    () => {
      showWishlistNote("Couldn't copy automatically — just screenshot it!");
    }
  );
});
