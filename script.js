"use strict";

/*
 * PLIKI DEKORACYJNE
 *
 * Nazwy i rozszerzenia odpowiadają podanej strukturze folderu images.
 * Dekoracje nie są dodawane do albumu.
 *
 * saturation i contrast zmieniają tylko wyświetlanie w CSS.
 * Nie modyfikują oryginalnych plików.
 */
const ASSETS = { 
  kartka: {
    src: "./images/kartkaurodzinowa.WEBP",
    saturation: 1.10,
    contrast: 1.03,
    position: "center"
  },

  serca: {
    src: "./images/serca.WEBP",
    saturation: 1.10,
    contrast: 1.03,
    position: "center"
  },

  list: {
    src: "./images/list.WEBP",
    saturation: 1.08,
    contrast: 1.03,
    position: "center"
  },

  sercetort: {
    src: "./images/sercetort.WEBP",
    saturation: 1.12,
    contrast: 1.03,
    position: "center"
  },

  kwiaty: {
    src: "./images/kwiaty.WEBP",
    saturation: 1.16,
    contrast: 1.03,
    position: "center"
  }
};

/*
 * ALBUM: DOKŁADNIE 39 ZDJĘĆ
 *
 * 1. glowne.jpg — pierwsze zdjęcie i okładka albumu.
 * 2. 1.jpg
 * 3. 2.jpg
 * ...
 * 39. 38.jpg
 *
 * Jeśli Twoje pliki mają rozszerzenie .JPG zamiast .jpg,
 * zmień poniższą stałą na ".JPG".
 */
const ALBUM_EXTENSION = ".JPG";
const NUMBERED_PHOTO_COUNT = 38;

/*
 * Opcjonalne podpisy oraz indywidualne ustawienia zdjęć.
 *
 * Nie znam zawartości wszystkich 38 plików, więc domyślnie
 * używam neutralnych opisów zamiast wymyślonych szczegółów.
 *
 * Przykład:
 *
 * 1: {
 *   title: "Nasz spacer",
 *   caption: "Tutaj wpisz własny podpis.",
 *   alt: "Tutaj opisz rzeczywistą zawartość zdjęcia.",
 *   position: "center 30%",
 *   saturation: 1.08,
 *   contrast: 1.02
 * }
 */
const PHOTO_DETAILS = {};

/*
 * Każdy numer od 1 do 38 jest generowany automatycznie.
 * Nie trzeba ręcznie dodawać 38 osobnych elementów HTML.
 */
const ALBUM = [
  {
    src: "./images/glowne" + ALBUM_EXTENSION,
    filename: "glowne" + ALBUM_EXTENSION,
    title: "Najpiękniejsza część tej historii",
    caption: "Otwórz album naszych chwil ♡",
    alt: "Główne zdjęcie otwierające album urodzinowy Mysy",
    saturation: 1.07,
    contrast: 1.02,
    position: "center 28%",
    isCover: true
  },

  ...Array.from({ length: NUMBERED_PHOTO_COUNT }, function (_, index) {
    const number = index + 1;
    const displayNumber = String(number).padStart(2, "0");

    const defaults = {
      src: "./images/" + number + ALBUM_EXTENSION,
      filename: number + ALBUM_EXTENSION,
      title: "Wspomnienie " + displayNumber,
      caption: "Mała chwila. Wielkie znaczenie.",
      alt: "Fotografia numer " + number + " z osobistego albumu urodzinowego",
      saturation: 1.09,
      contrast: 1.02,
      position: "center",
      isCover: false
    };

    return Object.assign(defaults, PHOTO_DETAILS[number] || {});
  })
];

(function initializeBirthdayPage() {
  const albumGrid = document.getElementById("album-grid");
  const albumCount = document.getElementById("album-count");
  const scriptWarning = document.getElementById("script-warning");

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxError = document.getElementById("lightbox-error");

  const closeButton = document.getElementById("lightbox-close");
  const prevButton = document.getElementById("lightbox-prev");
  const nextButton = document.getElementById("lightbox-next");

  const blowButton = document.getElementById("blow-button");
  const cake = document.getElementById("little-cake");
  const wishMessage = document.getElementById("wish-message");

  let currentPhotoIndex = 0;
  let lastPhotoTrigger = null;
  let confettiCleanupTimer = null;

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function applyPhotoAppearance(image, photo) {
    image.style.setProperty(
      "--photo-saturation",
      String(photo.saturation)
    );

    image.style.setProperty(
      "--photo-contrast",
      String(photo.contrast)
    );

    image.style.objectPosition = photo.position;
  }

  /*
   * Obsługa poprawnie wczytanych i brakujących obrazów.
   * Dekoracje z błędną ścieżką znikają.
   * Zdjęcia albumu otrzymują czytelny placeholder.
   */
  function prepareImage(image, photo) {
    function markLoaded() {
      image.classList.remove("is-unavailable");

      const frame = image.closest(".photo-frame");

      if (frame) {
        frame.classList.remove("is-missing");
      }
    }

    function markMissing() {
      image.classList.add("is-unavailable");

      const frame = image.closest(".photo-frame");

      if (frame) {
        frame.classList.add("is-missing");
      }

      console.warn("Nie udało się wczytać zdjęcia:", photo.src);
    }

    image.addEventListener("load", markLoaded);
    image.addEventListener("error", markMissing);

    applyPhotoAppearance(image, photo);
    image.src = photo.src;

    /*
     * Obsługuje również obrazy wczytane wcześniej z pamięci podręcznej.
     */
    if (image.complete) {
      if (image.naturalWidth > 0) {
        markLoaded();
      } else {
        markMissing();
      }
    }
  }

  function hydrateDecorativePhotos() {
    document.querySelectorAll("img[data-asset]").forEach(function (image) {
      const name = image.dataset.asset;
      const photo = ASSETS[name];

      if (!photo) {
        console.warn("Brak konfiguracji dekoracji:", name);
        return;
      }

      prepareImage(image, photo);
    });
  }

  /*
   * Małe przerywniki dekoracyjne wewnątrz długiego katalogu.
   * Nie są fotografiami albumowymi i nie trafiają do lightboxa.
   */
  function createGalleryDecoration(groupIndex) {
    const container = document.createElement("div");
    container.className = "gallery-decoration reveal";
    container.setAttribute("aria-hidden", "true");

    const strip = document.createElement("div");
    strip.className = "decoration-strip";

    const combinations = [
      ["serca", "kwiaty"],
      ["sercetort", "serca"],
      ["kwiaty", "list"]
    ];

    const names = combinations[groupIndex % combinations.length];

    names.forEach(function (name, index) {
      if (index > 0) {
        const leftLine = document.createElement("span");
        leftLine.className = "decoration-line";

        const symbol = document.createElement("span");
        symbol.className = "decoration-symbol";
        symbol.textContent = "♡";

        const rightLine = document.createElement("span");
        rightLine.className = "decoration-line";

        strip.append(leftLine, symbol, rightLine);
      }

      const image = document.createElement("img");
      image.alt = "";
      image.width = 90;
      image.height = 90;
      image.loading = "lazy";
      image.decoding = "async";

      prepareImage(image, ASSETS[name]);
      strip.appendChild(image);
    });

    container.appendChild(strip);
    return container;
  }

  function createAlbumItem(photo, index) {
    const article = document.createElement("article");
    article.className = "album-item reveal";

    if (photo.isCover) {
      article.classList.add("is-cover");
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "album-button";

    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", "lightbox");

    const titleId = "album-title-" + index;
    button.setAttribute("aria-labelledby", titleId);

    const frame = document.createElement("div");
    frame.className = "photo-frame album-photo";
    frame.dataset.fallback = "Nie znaleziono: images/" + photo.filename;

    const image = document.createElement("img");
    image.alt = photo.alt;
    image.loading = "lazy";
    image.decoding = "async";

    frame.appendChild(image);
    prepareImage(image, photo);

    const caption = document.createElement("div");
    caption.className = "album-caption";

    const captionText = document.createElement("div");

    if (photo.isCover) {
      const label = document.createElement("span");
      label.className = "album-cover-label";
      label.textContent = "Okładka albumu · 39 zdjęć";
      captionText.appendChild(label);
    }

    const title = document.createElement("span");
    title.id = titleId;
    title.className = "album-title";
    title.textContent = photo.title;

    const subtitle = document.createElement("span");
    subtitle.className = "album-subtitle";
    subtitle.textContent = photo.caption;

    const arrow = document.createElement("span");
    arrow.className = "album-arrow";
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");

    captionText.append(title, subtitle);
    caption.append(captionText, arrow);
    button.append(frame, caption);
    article.appendChild(button);

    button.addEventListener("click", function () {
      openLightbox(index, button);
    });

    return article;
  }

  function buildAlbum() {
    const fragment = document.createDocumentFragment();
    let decorationGroup = 0;

    ALBUM.forEach(function (photo, index) {
      fragment.appendChild(createAlbumItem(photo, index));

      /*
       * Przerywniki po 12., 24. i 36. karcie katalogu.
       * Liczba zdjęć nadal wynosi dokładnie 39.
       */
      const renderedCount = index + 1;

      if (
        renderedCount % 12 === 0 &&
        renderedCount < ALBUM.length
      ) {
        fragment.appendChild(
          createGalleryDecoration(decorationGroup)
        );

        decorationGroup += 1;
      }
    });

    albumGrid.replaceChildren(fragment);
    albumCount.textContent = ALBUM.length + " zdjęć";
  }

  function renderLightboxPhoto() {
    const photo = ALBUM[currentPhotoIndex];

    lightboxError.hidden = true;
    lightboxError.textContent = "";

    lightboxImage.hidden = false;
    lightboxImage.alt = photo.alt;

    applyPhotoAppearance(lightboxImage, photo);

    lightboxCaption.textContent = photo.title;

    lightboxCounter.textContent =
      (currentPhotoIndex + 1) + " / " + ALBUM.length;

    lightboxImage.src = photo.src;
  }

  function openLightbox(index, trigger) {
    /*
     * Awaryjna obsługa bardzo starych przeglądarek bez <dialog>.
     */
    if (typeof lightbox.showModal !== "function") {
      window.location.assign(ALBUM[index].src);
      return;
    }

    currentPhotoIndex = index;
    lastPhotoTrigger = trigger;

    renderLightboxPhoto();

    if (!lightbox.open) {
      lightbox.showModal();
    }

    document.body.classList.add("modal-open");
  }

  function closeLightbox() {
    if (lightbox.open) {
      lightbox.close();
    }
  }

  function changePhoto(direction) {
    currentPhotoIndex =
      (currentPhotoIndex + direction + ALBUM.length) % ALBUM.length;

    renderLightboxPhoto();
  }

  function initializeLightbox() {
    lightboxImage.addEventListener("error", function () {
      const photo = ALBUM[currentPhotoIndex];

      lightboxImage.hidden = true;
      lightboxError.textContent =
        "Nie udało się wczytać images/" + photo.filename +
        ". Sprawdź nazwę pliku, rozszerzenie i wielkość liter.";

      lightboxError.hidden = false;
    });

    lightboxImage.addEventListener("load", function () {
      lightboxImage.hidden = false;
      lightboxError.hidden = true;
    });

    closeButton.addEventListener("click", closeLightbox);

    prevButton.addEventListener("click", function () {
      changePhoto(-1);
    });

    nextButton.addEventListener("click", function () {
      changePhoto(1);
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener("keydown", function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        changePhoto(-1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        changePhoto(1);
      }

      if (event.key === "Home") {
        event.preventDefault();
        currentPhotoIndex = 0;
        renderLightboxPhoto();
      }

      if (event.key === "End") {
        event.preventDefault();
        currentPhotoIndex = ALBUM.length - 1;
        renderLightboxPhoto();
      }

      // Escape obsługuje natywnie element <dialog>.
    });

    lightbox.addEventListener("close", function () {
      document.body.classList.remove("modal-open");

      if (lastPhotoTrigger && lastPhotoTrigger.isConnected) {
        lastPhotoTrigger.focus({ preventScroll: true });
      }
    });
  }

  function launchConfetti() {
    if (prefersReducedMotion()) return;

    const layer = document.getElementById("confetti-layer");
    const fragment = document.createDocumentFragment();

    const colors = [
      "#9c435b",
      "#dfb3ba",
      "#c8a46b",
      "#f4d9c3",
      "#bd6979"
    ];

    window.clearTimeout(confettiCleanupTimer);
    layer.replaceChildren();

    for (let index = 0; index < 65; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";

      piece.style.setProperty("--x", Math.random() * 100 + "%");
      piece.style.setProperty("--size", 5 + Math.random() * 6 + "px");
      piece.style.setProperty("--drift", Math.random() * 240 - 120 + "px");
      piece.style.setProperty("--rotation", Math.random() * 900 - 450 + "deg");
      piece.style.setProperty("--duration", 2.5 + Math.random() + "s");
      piece.style.setProperty("--delay", Math.random() * 0.45 + "s");
      piece.style.setProperty("--color", colors[index % colors.length]);

      piece.addEventListener("animationend", function () {
        piece.remove();
      }, { once: true });

      fragment.appendChild(piece);
    }

    layer.appendChild(fragment);

    confettiCleanupTimer = window.setTimeout(function () {
      layer.replaceChildren();
    }, 4300);
  }

  function initializeCandles() {
    blowButton.addEventListener("click", function () {
      if (blowButton.disabled) return;

      cake.classList.add("is-blown");

      wishMessage.textContent =
        "Niech się spełni, Kochanie. To życzenie i wszystkie następne. ♡";

      blowButton.textContent = "Życzenie wysłane ♡";
      blowButton.disabled = true;

      launchConfetti();
    });
  }

  function initializeRevealAnimations() {
    if (
      !("IntersectionObserver" in window) ||
      prefersReducedMotion()
    ) {
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.05,
      rootMargin: "0px 0px -10px 0px"
    });

    document.querySelectorAll(".reveal").forEach(function (element) {
      observer.observe(element);
    });

    document.body.classList.add("reveal-ready");
  }

  try {
    hydrateDecorativePhotos();
    buildAlbum();
    initializeLightbox();
    initializeCandles();
    initializeRevealAnimations();

    scriptWarning.hidden = true;
  } catch (error) {
    document.body.classList.remove("reveal-ready");

    console.error(
      "Nie udało się uruchomić wszystkich funkcji strony:",
      error
    );

    scriptWarning.hidden = false;
    scriptWarning.textContent =
      "Nie udało się uruchomić wszystkich dodatków strony. " +
      "Otwórz konsolę przeglądarki klawiszem F12, aby sprawdzić szczegóły.";
  }
})();
