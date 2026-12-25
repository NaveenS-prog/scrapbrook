// Midnight Seal Opening Sequence
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("scrapbook-locked");

  const openEnvBtn = document.getElementById("open-envelope-btn");
  const envWrapper = document.getElementById("envelope-wrapper");
  const enterBtn = document.getElementById("enter-scrapbook-btn");

  if (openEnvBtn && envWrapper) {
    openEnvBtn.addEventListener("click", () => {
      if (envWrapper.classList.contains("untying")) return;

      // Step 1: Break the 2027 wax seal & part gold ribbon
      envWrapper.classList.add("untying");

      // Step 2: Open midnight flaps after 750ms
      setTimeout(() => {
        envWrapper.classList.add("opening");
      }, 750);

      // Step 3: Slide keepsake letter up, unlock scroll & burst gold sparkles
      setTimeout(() => {
        envWrapper.classList.add("revealed");
        document.body.classList.remove("scrapbook-locked");
        document.body.classList.add("scrapbook-unlocked");
        launchConfetti(24);
      }, 1500);
    });
  }

  if (enterBtn) {
    enterBtn.addEventListener("click", (event) => {
      event.preventDefault();
      document.querySelector("#intro")?.scrollIntoView({ behavior: "smooth" });
    });
  }
});

const content = window.scrapbookContent || {};

// Dynamic text nodes
document.querySelectorAll("[data-content]").forEach((node) => {
  const key = node.dataset.content;
  if (content[key]) node.textContent = content[key];
});

// Dynamic images
document.querySelectorAll("[data-image]").forEach((image) => {
  const key = image.dataset.image;
  if (content[key]) image.src = content[key];
  image.alt = image.closest("figure")?.querySelector("figcaption")?.textContent || "";
});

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
              <strong>${card.front}</strong>
              <small>Click to open</small>
            </span>
            <span class="flip-face flip-back">
              <span>${card.back}</span>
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
    .map((note, index) => `<p class="sticky-note note-${(index % 5) + 1}">${note}</p>`)
    .join("");
}

// 2027 Promises & Predictions
const futureItems = document.querySelector("[data-future-items]");
if (futureItems) {
  futureItems.innerHTML = (content.futureItems || [])
    .map(
      (item) => `
        <article class="future-item">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>
      `
    )
    .join("");
}

// Floating Retro CD Player Button Controller (Frangipani)
const cdPlayerWidget = document.getElementById("cd-player-widget");
const cdButton = document.getElementById("cd-button");
const bgMusic = document.getElementById("bg-music");
const cdSpindleIcon = document.getElementById("cd-spindle-icon");

if (cdButton && bgMusic) {
  const cdInfoLabel = document.getElementById("cd-info-label");
  const showMissingAudioState = () => {
    cdButton.classList.remove("playing");
    cdButton.classList.add("audio-missing");
    if (cdSpindleIcon) cdSpindleIcon.textContent = "!";
    if (cdInfoLabel) cdInfoLabel.textContent = "Add assets/audio/frangipani.mp3";
  };

  cdButton.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic
        .play()
        .then(() => {
          cdButton.classList.remove("audio-missing");
          cdButton.classList.add("playing");
          if (cdSpindleIcon) cdSpindleIcon.textContent = "❚❚";
          if (cdInfoLabel) cdInfoLabel.textContent = "Frangipani - Kaber Vasuki";
        })
        .catch(() => {
          showMissingAudioState();
        });
    } else {
      bgMusic.pause();
      cdButton.classList.remove("playing");
      if (cdSpindleIcon) cdSpindleIcon.textContent = "▶";
      if (cdInfoLabel) cdInfoLabel.textContent = "Frangipani - Kaber Vasuki";
    }
  });

  bgMusic.addEventListener("error", showMissingAudioState, true);
}

// Polaroid Click-to-Zoom Handler
const zoomModal = document.getElementById("zoom-modal");
const zoomImg = zoomModal?.querySelector(".zoom-img");
const zoomCaption = zoomModal?.querySelector(".zoom-caption");
const zoomClose = zoomModal?.querySelector(".zoom-close");

function openZoom(src, captionText) {
  if (!zoomModal || !zoomImg || !zoomCaption) return;
  zoomImg.src = src;
  zoomCaption.textContent = captionText || "";
  zoomModal.classList.add("active");
}

if (zoomModal) {
  zoomClose?.addEventListener("click", () => zoomModal.classList.remove("active"));
  zoomModal.addEventListener("click", (event) => {
    if (event.target === zoomModal || event.target === zoomClose) {
      zoomModal.classList.remove("active");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") zoomModal.classList.remove("active");
  });
}

function registerPolaroidZoom() {
  document
    .querySelectorAll(".photo-card img, .polaroid-large img, .final-photo-frame img")
    .forEach((img) => {
      img.addEventListener("click", () => {
        const figure = img.closest("figure") || img.closest(".final-photo-frame");
        const caption = figure?.querySelector("figcaption")?.textContent || "2026 Memory";
        openZoom(img.src, caption);
      });
    });
}
registerPolaroidZoom();

// Page visibility observer
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".page").forEach((page) => observer.observe(page));

// Final "Seal Our 2027 Pact" & Sparkler Confetti Handler
const pactButton = document.getElementById("pact-button");
const pactBadge = document.getElementById("pact-badge");
const finalPage = document.getElementById("final");

pactButton?.addEventListener("click", () => {
  pactButton.disabled = true;
  launchConfetti(54);

  if (finalPage && !finalPage.classList.contains("pact-sealed")) {
    finalPage.classList.add("pact-sealed");
    pactBadge?.classList.add("is-visible");
    pactButton.textContent = "✨ Celebrate 2027 Again";
  }

  window.setTimeout(() => {
    pactButton.disabled = false;
  }, 1100);
});

function launchConfetti(count = 48) {
  const colors = ["#e6b85c", "#f7e7ce", "#d97757", "#64b6ac", "#f4d35e", "#ffffff"];
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    piece.style.transform = `rotate(${Math.random() * 160}deg)`;
    document.body.appendChild(piece);
    window.setTimeout(() => piece.remove(), 2100);
  }
}

// Page 11: Gift Wishlist & Compulsory 2027 Meetup
const wishlistContainer = document.querySelector("[data-wishlist-items]");
const wishlistNote = document.getElementById("wishlist-note");
const wishlistSubmitBtn = document.getElementById("wishlist-submit-btn");
const wishlistCopyBtn = document.getElementById("wishlist-copy-btn");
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
        <div class="wishlist-item ${isRequired ? "is-required is-selected" : ""}" data-wishlist-id="${item.id}">
          <label class="wishlist-label">
            <input
              type="checkbox"
              class="wishlist-checkbox"
              value="${item.id}"
              ${isRequired ? "checked data-required=\"true\"" : ""}
            />
            <span class="wishlist-check" aria-hidden="true">✓</span>
            <span class="wishlist-body">
              <span class="wishlist-title-row">
                <strong>${item.title}</strong>
                ${badgeText ? `<span class="wishlist-badge ${isRequired ? "is-required" : ""}">${badgeText}</span>` : ""}
              </span>
              ${item.detail ? `<span class="wishlist-detail">${item.detail}</span>` : ""}
            </span>
          </label>
          ${
            item.link
              ? `<a class="wishlist-link" href="${item.link}" target="_blank" rel="noopener noreferrer">${item.linkLabel || "View link ↗"}</a>`
              : ""
          }
        </div>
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

wishlistSubmitBtn?.addEventListener("click", () => {
  const selected = getSelectedWishlistItems();
  const names = selected.map((item) => item.title);
  const optionalCount = selected.filter((item) => !item.required).length;

  launchConfetti(42);
  if (wishlistSummary) {
    wishlistSummary.hidden = false;
    wishlistSummary.innerHTML =
      optionalCount > 0
        ? `<strong>Locked in!</strong> You picked: ${names.join(", ")}. Screenshot this or send it to me.`
        : `<strong>Locked in!</strong> At minimum we're definitely doing: ${names.join(", ")}. (No pressure on the MacBook... okay maybe a little.)`;
  }
  if (wishlistCopyBtn) {
    wishlistCopyBtn.hidden = false;
    wishlistCopyBtn.dataset.summary = `My 2027 gift pick(s) for you:\n- ${names.join("\n- ")}`;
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
