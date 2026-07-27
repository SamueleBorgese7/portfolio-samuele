const pages = [...document.querySelectorAll(".page")];
const nextButton = document.getElementById("nextButton");
const prevButton = document.getElementById("prevButton");
const restartButton = document.getElementById("restartButton");
const progressBar = document.getElementById("progressBar");
const pageIndicator = document.getElementById("pageIndicator");
const brandHome = document.getElementById("brandHome");
const book = document.getElementById("book");

const imageLightbox = document.getElementById("imageLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const closeLightboxButton = document.getElementById("closeLightbox");

const labels = [
  "Copertina",
  "Profilo",
  "Competenze",
  "Eletek",
  "GymFocus",
  "Esperienze",
  "Metodo",
  "Contatti",
  "Fine"
];

let currentPage = 0;
let animating = false;
let touchStartX = null;
let lastOpenedScreenshot = null;

function updateControls() {
  if (prevButton) {
    prevButton.disabled = currentPage === 0;
  }

  if (nextButton) {
    nextButton.disabled = currentPage === pages.length - 1;
  }

  if (pageIndicator) {
    pageIndicator.textContent = labels[currentPage] ?? `Pagina ${currentPage + 1}`;
  }

  if (progressBar) {
    const percentage = pages.length > 1
      ? (currentPage / (pages.length - 1)) * 100
      : 0;

    progressBar.style.width = `${percentage}%`;
  }
}

function showPage(target, direction = 1) {
  if (
    animating ||
    target < 0 ||
    target >= pages.length ||
    target === currentPage
  ) {
    return;
  }

  animating = true;

  const oldPage = pages[currentPage];
  const newPage = pages[target];

  newPage.classList.remove("turning-out", "turning-back");
  newPage.classList.add("active");
  newPage.scrollTop = 0;

  oldPage.classList.add(direction > 0 ? "turning-out" : "turning-back");

  window.setTimeout(() => {
    oldPage.classList.remove("active", "turning-out", "turning-back");

    currentPage = target;
    updateControls();
    animating = false;
  }, 540);
}

function restartBook() {
  if (currentPage === 0) {
    pages[0]?.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  showPage(0, -1);
}

function openImageLightbox(button) {
  if (!imageLightbox || !lightboxImage || !closeLightboxButton) {
    return;
  }

  const imageSource = button.dataset.image;
  const imageAlt = button.dataset.alt || "Immagine del progetto";

  if (!imageSource) {
    return;
  }

  lastOpenedScreenshot = button;
  lightboxImage.src = imageSource;
  lightboxImage.alt = imageAlt;

  imageLightbox.classList.add("open");
  imageLightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");

  closeLightboxButton.focus();
}

function closeImageLightbox() {
  if (!imageLightbox || !lightboxImage) {
    return;
  }

  imageLightbox.classList.remove("open");
  imageLightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");

  window.setTimeout(() => {
    if (!imageLightbox.classList.contains("open")) {
      lightboxImage.src = "";
      lightboxImage.alt = "";
    }
  }, 300);

  lastOpenedScreenshot?.focus();
}

nextButton?.addEventListener("click", () => {
  showPage(currentPage + 1, 1);
});

prevButton?.addEventListener("click", () => {
  showPage(currentPage - 1, -1);
});

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(currentPage + 1, 1);
  });
});

restartButton?.addEventListener("click", restartBook);

brandHome?.addEventListener("click", (event) => {
  event.preventDefault();
  restartBook();
});

document.querySelectorAll(".screenshot-open").forEach((button) => {
  button.addEventListener("click", () => {
    openImageLightbox(button);
  });
});

closeLightboxButton?.addEventListener("click", closeImageLightbox);

imageLightbox?.addEventListener("click", (event) => {
  if (event.target === imageLightbox) {
    closeImageLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  const lightboxIsOpen = imageLightbox?.classList.contains("open");

  if (event.key === "Escape" && lightboxIsOpen) {
    closeImageLightbox();
    return;
  }

  if (lightboxIsOpen) {
    return;
  }

  if (event.key === "ArrowRight") {
    showPage(currentPage + 1, 1);
  }

  if (event.key === "ArrowLeft") {
    showPage(currentPage - 1, -1);
  }

  if (event.key === "Home") {
    restartBook();
  }
});

book?.addEventListener(
  "touchstart",
  (event) => {
    if (imageLightbox?.classList.contains("open")) {
      return;
    }

    touchStartX = event.changedTouches[0].clientX;
  },
  { passive: true }
);

book?.addEventListener(
  "touchend",
  (event) => {
    if (
      touchStartX === null ||
      imageLightbox?.classList.contains("open")
    ) {
      touchStartX = null;
      return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const delta = touchEndX - touchStartX;

    if (Math.abs(delta) > 55) {
      if (delta < 0) {
        showPage(currentPage + 1, 1);
      } else {
        showPage(currentPage - 1, -1);
      }
    }

    touchStartX = null;
  },
  { passive: true }
);

pages.forEach((page, index) => {
  page.classList.remove("active", "turning-out", "turning-back");
  page.scrollTop = 0;

  if (index === 0) {
    page.classList.add("active");
  }
});

updateControls();
