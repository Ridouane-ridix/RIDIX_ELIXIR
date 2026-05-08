/*
  Ridix Elixir - Additional Feature Library
  -----------------------------------------
  Cette bibliothèque contient des fonctions utilitaires, des améliorations
  d'accessibilité, un mode thématique, des raccourcis clavier et des effets
  visuels supplémentaires pour enrichir l'expérience sur le site.
*/

const RIDIX_FEATURES = {
  version: "1.0.0",
  themeKey: "ridix_elixir_theme_mode",
  supports: {
    prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches,
    prefersColorScheme: window.matchMedia("(prefers-color-scheme: dark)")
      .matches,
  },
  defaultTheme: "dark",
  currentTheme: "dark",
  shortcuts: {
    toggleTheme: "T",
    openNewsletter: "N",
    backToTop: "U",
  },
  data: {
    productFamily: [],
    faqItems: [],
    testimonials: [],
    offerBundles: [],
  },
  elements: {
    themeToggle: null,
    root: document.documentElement,
    focusTrail: null,
    productFilter: null,
    searchInput: null,
  },
};

/* ------------------------------------------------------------------ */
/*  Utility functions for DOM and class manipulation                   */
/* ------------------------------------------------------------------ */

function query(selector, container = document) {
  return container.querySelector(selector);
}

function queryAll(selector, container = document) {
  return Array.from(container.querySelectorAll(selector));
}

function on(eventType, selector, handler, container = document) {
  container.addEventListener(eventType, (event) => {
    const target = event.target.closest(selector);
    if (target) {
      handler(event, target);
    }
  });
}

function setAttributes(element, attributes = {}) {
  Object.keys(attributes).forEach((attribute) => {
    element.setAttribute(attribute, attributes[attribute]);
  });
}

function createBadge(text) {
  const badge = document.createElement("span");
  badge.className = "feature-badge feature-badge--premium";
  badge.textContent = text;
  return badge;
}

function safelyParseJSON(value) {
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
}

function toggleDataAttribute(target, name, value) {
  if (!target) {
    return;
  }
  if (value === null || value === undefined) {
    target.removeAttribute(`data-${name}`);
  } else {
    target.setAttribute(`data-${name}`, value);
  }
}

/* ------------------------------------------------------------------ */
/*  Theme management                                                   */
/* ------------------------------------------------------------------ */

function detectInitialTheme() {
  const savedTheme = window.localStorage.getItem(RIDIX_FEATURES.themeKey);
  if (savedTheme) {
    return savedTheme;
  }
  if (RIDIX_FEATURES.supports.prefersDarkScheme) {
    return "dark";
  }
  if (RIDIX_FEATURES.supports.prefersLightScheme) {
    return "light";
  }
  return RIDIX_FEATURES.defaultTheme;
}

function applyTheme(themeName) {
  RIDIX_FEATURES.currentTheme = themeName;
  const root = RIDIX_FEATURES.elements.root;
  root.dataset.theme = themeName;
  document.body.dataset.theme = themeName;
  window.localStorage.setItem(RIDIX_FEATURES.themeKey, themeName);
  const toggler = RIDIX_FEATURES.elements.themeToggle;
  if (toggler) {
    toggler.textContent = themeName === "dark" ? "Mode Clair" : "Mode Sombre";
  }
  if (themeName === "light") {
    root.style.colorScheme = "light";
    document.body.style.backgroundColor = "#f8fafc";
    document.body.style.color = "#0f172a";
  } else {
    root.style.colorScheme = "dark";
    document.body.style.backgroundColor = "#020617";
    document.body.style.color = "#f1f5f9";
  }
}

function initThemeToggle() {
  RIDIX_FEATURES.elements.themeToggle =
    document.getElementById("themeToggleButton");
  if (!RIDIX_FEATURES.elements.themeToggle) {
    injectThemeToggleButton();
  }
  const savedTheme = detectInitialTheme();
  applyTheme(savedTheme);

  if (RIDIX_FEATURES.elements.themeToggle) {
    RIDIX_FEATURES.elements.themeToggle.addEventListener("click", (event) => {
      const nextTheme =
        RIDIX_FEATURES.currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      logFeatureUsage("theme-toggle", { theme: nextTheme });
    });
  }
}

const ADMIN_STORAGE_KEY = "ridix_elixir_admin_access";
const ADMIN_SECRET_CODE = "ridix2026";

function isAdminUser() {
  return window.localStorage.getItem(ADMIN_STORAGE_KEY) === "true";
}

function updateAdminVisibility() {
  const adminPanel = document.getElementById("admin-panel");
  const adminStatus = document.getElementById("adminStatusLabel");
  const adminButton = document.getElementById("adminAccessButton");
  if (!adminPanel) {
    return;
  }
  if (isAdminUser()) {
    adminPanel.classList.remove("hidden");
    adminPanel.style.display = "block";
    if (adminStatus) {
      adminStatus.textContent = "actif";
    }
    if (adminButton) {
      adminButton.textContent = "Admin (ON)";
    }
    updateAdminDashboard();
  } else {
    adminPanel.classList.add("hidden");
    adminPanel.style.display = "none";
    if (adminStatus) {
      adminStatus.textContent = "inactif";
    }
    if (adminButton) {
      adminButton.textContent = "Admin";
    }
  }
}

function promptAdminGate() {
  const code = prompt("Espace Administrateur - Entrez le code secret");
  if (!code) {
    return;
  }
  if (code.trim() === ADMIN_SECRET_CODE) {
    window.localStorage.setItem(ADMIN_STORAGE_KEY, "true");
    updateAdminVisibility();
    logConnection(); // Log the admin connection
    updateAdminDashboard();
    alert("Accès administrateur activé.");
  } else {
    alert("Code administrateur incorrect.");
  }
}

function initAdminGate() {
  updateAdminVisibility();
}

function injectThemeToggleButton() {
  const nav = query("#main-nav .max-w-7xl");
  if (!nav) {
    return;
  }
  const button = document.createElement("button");
  button.id = "themeToggleButton";
  button.type = "button";
  button.className = "btn-subtle";
  button.textContent = "Mode Clair";
  button.style.marginLeft = "1rem";
  nav.appendChild(button);
  RIDIX_FEATURES.elements.themeToggle = button;
}

/* ------------------------------------------------------------------ */
/*  Keyboard shortcuts                                                 */
/* ------------------------------------------------------------------ */

function handleShortcutKey(event) {
  if (event.defaultPrevented) {
    return;
  }
  const activeTag = document.activeElement.tagName.toLowerCase();
  if (activeTag === "input" || activeTag === "textarea") {
    return;
  }

  const pressed = event.key.toUpperCase();
  const modifierKey = event.ctrlKey || event.metaKey;
  // Raccourci clavier admin supprimé - remplacé par bouton dans le footer
  // if (modifierKey && event.shiftKey && pressed === "A") {
  //   event.preventDefault();
  //   if (isAdminUser()) {
  //     const confirmLogout = confirm(
  //       "Vous êtes connecté en tant qu'administrateur. Voulez-vous vous déconnecter ?",
  //     );
  //     if (confirmLogout) {
  //       window.localStorage.removeItem(ADMIN_STORAGE_KEY);
  //       updateAdminVisibility();
  //       alert("Déconnexion administrateur réussie.");
  //     }
  //   } else {
  //     promptAdminGate();
  //   }
  //   return;
  // }

  if (pressed === RIDIX_FEATURES.shortcuts.toggleTheme) {
    event.preventDefault();
    const nextTheme = RIDIX_FEATURES.currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    logFeatureUsage("keyboard-theme-toggle", { theme: nextTheme });
  }

  if (pressed === RIDIX_FEATURES.shortcuts.openNewsletter) {
    const newsletterSection = document.getElementById("newsletter");
    if (newsletterSection) {
      newsletterSection.scrollIntoView({ behavior: "smooth", block: "start" });
      logFeatureUsage("keyboard-newsletter-open", {});
    }
  }

  if (pressed === RIDIX_FEATURES.shortcuts.backToTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    logFeatureUsage("keyboard-back-to-top", {});
  }
}

function initKeyboardShortcuts() {
  document.addEventListener("keydown", handleShortcutKey);
}

/* ------------------------------------------------------------------ */
/*  Focus ring enhancement for accessibility                           */
/* ------------------------------------------------------------------ */

function initFocusTrail() {
  const trail = document.createElement("div");
  trail.id = "focusTrail";
  trail.style.position = "fixed";
  trail.style.pointerEvents = "none";
  trail.style.width = "20px";
  trail.style.height = "20px";
  trail.style.borderRadius = "50%";
  trail.style.background = "rgba(251, 191, 36, 0.45)";
  trail.style.transform = "translate(-50%, -50%)";
  trail.style.transition = "transform 0.15s ease, opacity 0.15s ease";
  trail.style.opacity = "0";
  document.body.appendChild(trail);
  RIDIX_FEATURES.elements.focusTrail = trail;

  document.body.addEventListener("focusin", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }
    const rect = target.getBoundingClientRect();
    trail.style.left = `${rect.left + rect.width / 2}px`;
    trail.style.top = `${rect.top + rect.height / 2}px`;
    trail.style.opacity = "1";
  });

  document.body.addEventListener("focusout", () => {
    if (RIDIX_FEATURES.elements.focusTrail) {
      RIDIX_FEATURES.elements.focusTrail.style.opacity = "0";
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Progressive image enhancement                                      */
/* ------------------------------------------------------------------ */

function lazyLoadImages() {
  const lazyImages = queryAll("img[data-src]");
  if (!lazyImages.length || !("IntersectionObserver" in window)) {
    return;
  }

  const imageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        const image = entry.target;
        image.src = image.dataset.src;
        image.removeAttribute("data-src");
        observer.unobserve(image);
      });
    },
    { rootMargin: "0px 0px 120px 0px", threshold: 0.1 },
  );

  lazyImages.forEach((img) => imageObserver.observe(img));
}

/* ------------------------------------------------------------------ */
/*  Responsive table of contents / section navigation                   */
/* ------------------------------------------------------------------ */

function insertMiniTableOfContents() {
  const hero = document.getElementById("home");
  if (!hero) {
    return;
  }
  const targets = [
    { id: "offers", label: "Offres" },
    { id: "testimonials", label: "Avis" },
    { id: "newsletter", label: "Newsletter" },
    { id: "order-section", label: "Commande" },
    { id: "faq", label: "FAQ" },
  ];
  const list = document.createElement("div");
  list.className = "page-shell toc-panel reveal-up";
  list.style.marginTop = "2rem";
  list.style.display = "flex";
  list.style.flexWrap = "wrap";
  list.style.justifyContent = "center";
  list.style.gap = "1rem";

  targets.forEach((item) => {
    const link = document.createElement("a");
    link.textContent = item.label;
    link.href = `#${item.id}`;
    link.className = "btn-subtle";
    list.appendChild(link);
  });

  hero.appendChild(list);
}

/* ------------------------------------------------------------------ */
/*  Product catalog and dynamic rendering                              */
/* ------------------------------------------------------------------ */

RIDIX_FEATURES.data.productFamily = [
  {
    name: "SCANDAL",
    subtitle: "Élégance sucrée",
    price: 4500,
    description: "Miel gourmand, gardénia, patchouli intense.",
    label: "Best-seller",
    image: "scandal.jpeg",
  },
  {
    name: "LACOSTE NOIR",
    subtitle: "Charme nocturne",
    price: 3500,
    description: "Pastèque, basilic et chocolat noir.",
    label: "Élégance",
    image: "Lacostenoir.png",
  },
  {
    name: "L’INTERDIT",
    subtitle: "Mystère audacieux",
    price: 5000,
    description: "Fleurs blanches, patchouli et vétiver.",
    label: "Édition spéciale",
    image: "interdit.png",
  },
  {
    name: "1 MILLION",
    subtitle: "Puissance dorée",
    price: 4000,
    description: "Mandarine, cannelle, cuir blond.",
    label: "Iconique",
    image: "1mili.png",
  },
  {
    name: "FATMA",
    subtitle: "Douceur orientale",
    price: 2500,
    description: "Musc blanc et bouquet floral oriental.",
    label: "Incontournable",
    image: "Fatma.png",
  },
];

function renderProductCatalog() {
  const container = document.querySelector("#collection .grid");
  if (!container) {
    return;
  }
  container.innerHTML = "";
  RIDIX_FEATURES.data.productFamily.forEach((product) => {
    const productCard = createElement("div", {
      className:
        "reveal premium-card rounded-[3.5rem] p-10 flex flex-col group",
    });

    const imageWrapper = createElement("div", {
      className:
        "relative h-80 w-full mb-10 overflow-hidden rounded-[2.5rem] bg-slate-900",
    });
    const image = createElement("img", {
      src: product.image,
      alt: product.name,
      className: "product-img w-full h-full object-cover opacity-60",
    });
    imageWrapper.appendChild(image);
    const overlay = createElement("div", {
      className:
        "absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent",
    });
    imageWrapper.appendChild(overlay);

    if (product.label) {
      const badge = createElement("div", {
        className:
          "absolute top-6 left-6 px-4 py-1 bg-amber-400 text-slate-950 text-[10px] font-black rounded-full",
      });
      badge.textContent = product.label;
      imageWrapper.appendChild(badge);
    }

    productCard.appendChild(imageWrapper);
    const title = createElement("h3", { className: "text-3xl font-bold mb-2" });
    title.textContent = product.name;
    productCard.appendChild(title);

    const subtitle = createElement("p", {
      className: "text-slate-500 text-xs italic mb-8",
    });
    subtitle.textContent = product.description;
    productCard.appendChild(subtitle);

    const footer = createElement("div", {
      className:
        "mt-auto flex justify-between items-center pt-8 border-t border-white/5",
    });
    const priceBlock = createElement("div", { className: "flex flex-col" });
    const priceText = createElement("span", {
      className: "text-amber-400 font-black text-3xl italic",
    });
    priceText.textContent = `${product.price.toLocaleString()} CFA`;
    priceBlock.appendChild(priceText);
    const priceLabel = createElement("span", {
      className:
        "text-[8px] text-slate-600 uppercase font-bold tracking-widest",
    });
    priceLabel.textContent = "Prix Ridix";
    priceBlock.appendChild(priceLabel);
    footer.appendChild(priceBlock);

    const button = createElement("button", {
      className:
        "h-14 w-14 bg-white text-slate-950 rounded-full flex items-center justify-center hover:bg-amber-400 transition-all duration-500",
      type: "button",
    });
    button.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>';
    button.addEventListener("click", () => {
      const event = new CustomEvent("ridix-add-to-cart", {
        detail: { name: product.name, price: product.price },
      });
      document.dispatchEvent(event);
      logFeatureUsage("product-card-add", {
        product: product.name,
        price: product.price,
      });
    });
    footer.appendChild(button);
    productCard.appendChild(footer);
    container.appendChild(productCard);
  });
}

/* ------------------------------------------------------------------ */
/*  Offer bundles and dynamic product meta                             */
/* ------------------------------------------------------------------ */

RIDIX_FEATURES.data.offerBundles = [
  {
    name: "Trio Éclat",
    items: ["SCANDAL", "LACOSTE NOIR", "FATMA"],
    price: 10500,
  },
  {
    name: "Coffret Signature",
    items: ["L’INTERDIT", "1 MILLION", "MINI SPRAY"],
    price: 13800,
  },
  {
    name: "Pack Luxe",
    items: ["SCANDAL", "LACOSTE NOIR", "L’INTERDIT", "1 MILLION", "FATMA"],
    price: 19500,
  },
];

function initOfferBundleTracking() {
  const offerButtons = queryAll("#offers button");
  offerButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const bundleName =
        button.closest("article")?.querySelector("h3")?.textContent || "Offre";
      logFeatureUsage("offer-bundle-click", { bundle: bundleName });
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Testimonials and event recording                                   */
/* ------------------------------------------------------------------ */

RIDIX_FEATURES.data.testimonials = [
  {
    author: "Aïcha M.",
    city: "Niamey",
    rating: 5,
    quote: "Livraison ultra rapide, parfum puissant et tenue incroyable.",
  },
  {
    author: "Issa D.",
    city: "Zinder",
    rating: 5,
    quote:
      "Le parfum Fatma est devenu mon favori. Le service client est très pro.",
  },
  {
    author: "Maman R.",
    city: "Maradi",
    rating: 5,
    quote:
      "Superbe expérience ! Le coffret signature était parfait pour un cadeau.",
  },
];

function renderTestimonials() {
  const section = document.getElementById("testimonials");
  if (!section) {
    return;
  }
  const container = query(".max-w-7xl .grid", section);
  if (!container) {
    return;
  }
  container.innerHTML = "";
  RIDIX_FEATURES.data.testimonials.forEach((testimonial) => {
    const card = createElement("div", {
      className:
        "reveal premium-card rounded-[3rem] p-10 bg-slate-900/90 border border-white/5",
    });
    const quote = createElement("p", {
      className: "text-slate-400 leading-relaxed mb-8",
    });
    quote.textContent = testimonial.quote;
    card.appendChild(quote);
    const author = createElement("div", {
      className: "flex items-center gap-4",
    });
    const avatar = createElement("span", {
      className:
        "h-12 w-12 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-300 font-black text-lg",
    });
    avatar.textContent = testimonial.author.slice(0, 1);
    author.appendChild(avatar);
    const meta = createElement("div", {});
    const name = createElement("h4", { className: "text-white font-bold" });
    name.textContent = testimonial.author;
    const location = createElement("span", {
      className: "text-slate-400 text-xs uppercase tracking-[0.3em]",
    });
    location.textContent = testimonial.city;
    meta.appendChild(name);
    meta.appendChild(location);
    author.appendChild(meta);
    card.appendChild(author);
    container.appendChild(card);
  });
}

/* ------------------------------------------------------------------ */
/*  Modal and hero launch interactions                                 */
/* ------------------------------------------------------------------ */

function createModal(contentHtml, options = {}) {
  const overlay = createElement("div", {
    className: "ridix-modal-overlay",
    innerHTML: '<div class="ridix-modal-dialog"></div>',
  });
  const dialog = overlay.querySelector(".ridix-modal-dialog");
  dialog.innerHTML = contentHtml;
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeModal(overlay);
    }
  });
  document.body.appendChild(overlay);
  requestAnimationFrame(() => {
    addClass(overlay, "ridix-modal-open");
  });
  return overlay;
}

function closeModal(overlay) {
  if (!overlay) {
    return;
  }
  removeClass(overlay, "ridix-modal-open");
  setTimeout(() => {
    overlay.remove();
  }, 260);
}

function initSubscriptionModal() {
  const subscribeButton = createElement("button", {
    className: "btn-subtle",
    type: "button",
  });
  subscribeButton.textContent = "Voir nos offres premium";
  subscribeButton.style.marginTop = "2rem";
  const heroContent = document.querySelector("#home .relative.z-10");
  if (heroContent) {
    heroContent.appendChild(subscribeButton);
  }
  subscribeButton.addEventListener("click", () => {
    const content = `
      <div class="modal-panel">
        <h2>Édition limitée</h2>
        <p>Découvrez nos offres premium et recevez une surprise à la livraison.</p>
        <button id="closeModalButton" class="btn-subtle">Fermer</button>
      </div>
    `;
    const modal = createModal(content);
    modal
      .querySelector("#closeModalButton")
      ?.addEventListener("click", () => closeModal(modal));
  });
}

/* ------------------------------------------------------------------ */
/*  Feature tracking and logging                                      */
/* ------------------------------------------------------------------ */

function logFeatureUsage(feature, payload = {}) {
  const event = { feature, payload, timestamp: new Date().toISOString() };
  if (window.console && console.info) {
    console.info("[RidixFeatures]", event);
  }
  if (window.dataLayer) {
    window.dataLayer.push({ event: "ridixFeature", feature, payload });
  }
}

/* ------------------------------------------------------------------ */
/*  Dynamic CTA and welcome message                                   */
/* ------------------------------------------------------------------ */

function insertWelcomeCallout() {
  const hero = document.getElementById("home");
  if (!hero) {
    return;
  }
  const callout = createElement("div", {
    className: "welcome-callout reveal-up",
    innerHTML: `
      <div class="bg-slate-950/90 border border-white/10 rounded-[3rem] p-8 shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
        <h3 class="text-3xl font-serif text-white mb-4">Bienvenue dans l'univers Ridix Élixir</h3>
        <p class="text-slate-400 leading-relaxed">Découvrez une collection premium, une livraison éclair et un service dédié pour toute commande via WhatsApp.</p>
      </div>
    `,
  });
  hero.appendChild(callout);
}

/* ------------------------------------------------------------------ */
/*  Focus management and accessibility enhancement                      */
/* ------------------------------------------------------------------ */

function initSkipLink() {
  let skipLink = query(".skip-to-content");
  if (!skipLink) {
    skipLink = document.createElement("a");
    skipLink.className = "skip-to-content";
    skipLink.href = "#home";
    skipLink.textContent = "Aller au contenu";
    skipLink.style.position = "absolute";
    skipLink.style.top = "-999px";
    skipLink.style.left = "1rem";
    skipLink.style.padding = "0.85rem 1rem";
    skipLink.style.background = "#020617";
    skipLink.style.color = "#f8fafc";
    skipLink.style.borderRadius = "1rem";
    skipLink.style.zIndex = "999";
    skipLink.style.transition = "top 0.3s ease";
    skipLink.addEventListener("focus", () => {
      skipLink.style.top = "1rem";
    });
    skipLink.addEventListener("blur", () => {
      skipLink.style.top = "-999px";
    });
    document.body.prepend(skipLink);
  }
}

/* ------------------------------------------------------------------ */
/*  Content validation and meta helpers                                */
/* ------------------------------------------------------------------ */

function defineContentMetadata() {
  const pageTitle = document.title || "Ridix Elixir";
  const description = query('meta[name="description"]');
  if (description) {
    description.setAttribute(
      "content",
      "Ridix Elixir propose des parfums de luxe accessibles au Niger avec livraison express et service WhatsApp.",
    );
  }
  const canonicalLink = query('link[rel="canonical"]');
  if (!canonicalLink) {
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = window.location.href;
    document.head.appendChild(link);
  }
  document.title = pageTitle;
}

/* ------------------------------------------------------------------ */
/*  Auto focus check for forms                                         */
/* ------------------------------------------------------------------ */

function initFormFocusState() {
  const forms = queryAll("form");
  forms.forEach((form) => {
    const inputs = queryAll("input, textarea, button", form);
    inputs.forEach((input) => {
      input.addEventListener("focus", () => addClass(input, "input-focused"));
      input.addEventListener("blur", () => removeClass(input, "input-focused"));
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Create a floating badge for the cart                               */
/* ------------------------------------------------------------------ */

function createFloatingCartBadge() {
  const existing = document.getElementById("cart-floating-counter");
  if (existing) {
    return existing;
  }
  const badge = document.createElement("div");
  badge.id = "cart-floating-counter";
  badge.className = "badge-pulse";
  badge.style.position = "fixed";
  badge.style.bottom = "1.25rem";
  badge.style.left = "1.25rem";
  badge.style.padding = "0.85rem 1.2rem";
  badge.style.borderRadius = "999px";
  badge.style.background = "rgba(15, 23, 42, 0.95)";
  badge.style.color = "#fbbf24";
  badge.style.fontWeight = "900";
  badge.textContent = "Panier 0 articles";
  document.body.appendChild(badge);
  return badge;
}

function updateFloatingCartBadge(count) {
  const badge = createFloatingCartBadge();
  badge.textContent = `Panier ${count} article${count > 1 ? "s" : ""}`;
}

/* ------------------------------------------------------------------ */
/*  Camera motion effect and accent glow                              */
/* ------------------------------------------------------------------ */

function initAccentGlow() {
  const accentElements = queryAll(
    ".gold-gradient, .btn-whatsapp, .feature-badge, .brand-block",
  );
  accentElements.forEach((el) => {
    addClass(el, "accent-glow");
  });
}

/* ------------------------------------------------------------------ */
/*  Page heartbeat and debug helpers                                   */
/* ------------------------------------------------------------------ */

function setupDebugInfo() {
  if (!window.location.search.includes("debug=true")) {
    return;
  }
  const debugPanel = document.createElement("div");
  debugPanel.id = "ridix-debug-panel";
  debugPanel.style.position = "fixed";
  debugPanel.style.right = "1rem";
  debugPanel.style.bottom = "1rem";
  debugPanel.style.width = "280px";
  debugPanel.style.maxHeight = "220px";
  debugPanel.style.overflowY = "auto";
  debugPanel.style.background = "rgba(2, 6, 23, 0.92)";
  debugPanel.style.border = "1px solid rgba(251, 191, 36, 0.35)";
  debugPanel.style.borderRadius = "1.5rem";
  debugPanel.style.padding = "1rem";
  debugPanel.style.color = "#f8fafc";
  debugPanel.style.fontSize = "0.8rem";
  debugPanel.style.zIndex = "9999";
  debugPanel.innerHTML =
    "<strong>Ridix Debug</strong><br>Chargement en cours...";
  document.body.appendChild(debugPanel);
  setInterval(() => {
    const time = new Date().toLocaleTimeString("fr-FR");
    debugPanel.innerHTML = `<strong>Ridix Debug</strong><br>Heure: ${time}<br>Theme: ${RIDIX_FEATURES.currentTheme}<br>Scroll: ${window.scrollY}px`;
  }, 1000);
}

/* ------------------------------------------------------------------ */
/*  Animation support for feature cards                               */
/* ------------------------------------------------------------------ */

function buildFeatureAnimations() {
  const style = document.createElement("style");
  style.textContent = `
    .accent-glow {
      animation: accentGlow 4s ease-in-out infinite;
    }

    @keyframes accentGlow {
      0%, 100% { filter: drop-shadow(0 0 0 rgba(251, 191, 36, 0.0)); }
      50% { filter: drop-shadow(0 0 18px rgba(251, 191, 36, 0.4)); }
    }

    .ridix-modal-overlay {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(2, 6, 23, 0.82);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.25s ease, visibility 0.25s ease;
      z-index: 9998;
    }

    .ridix-modal-open {
      opacity: 1;
      visibility: visible;
    }

    .ridix-modal-dialog {
      width: min(92vw, 520px);
      background: rgba(15, 23, 42, 0.96);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 2rem;
      padding: 2rem;
      box-shadow: 0 30px 90px rgba(0,0,0,0.4);
    }

    .welcome-callout {
      max-width: 900px;
      margin: 0 auto;
      animation: revealUp 1s ease forwards;
    }
  `;
  document.head.appendChild(style);
}

/* ------------------------------------------------------------------ */
/*  Admin Dashboard Management                                        */
/* ------------------------------------------------------------------ */

const ADMIN_DATA_KEYS = {
  STOCK: "ridix_admin_stock_data",
  SALES: "ridix_admin_sales_history",
  CONNECTIONS: "ridix_admin_connection_logs",
  NEWSLETTER: "ridix_admin_newsletter_subscriptions",
  STATS: "ridix_admin_stats",
};

function getInitialStockData() {
  return {
    SCANDAL: { quantity: 50, price: 4500 },
    "LACOSTE NOIR": { quantity: 50, price: 3500 },
    "L'INTERDIT": { quantity: 50, price: 5000 },
    "1 MILLION": { quantity: 50, price: 4000 },
    FATMA: { quantity: 50, price: 2500 },
  };
}

function getStockData() {
  const stored = getStoredData(ADMIN_DATA_KEYS.STOCK);
  return stored || getInitialStockData();
}

function saveStockData(stockData) {
  storeData(ADMIN_DATA_KEYS.STOCK, stockData);
}

function updateStockAfterSale(productName, quantity) {
  const stockData = getStockData();
  if (stockData[productName]) {
    stockData[productName].quantity = Math.max(
      0,
      stockData[productName].quantity - quantity,
    );
    saveStockData(stockData);
    updateAdminDashboard();
  }
}

function addStock(productName, quantity) {
  const stockData = getStockData();
  if (stockData[productName]) {
    stockData[productName].quantity += quantity;
    saveStockData(stockData);
    updateAdminDashboard();
    alert(`Stock ajouté: ${quantity} unités de ${productName}`);
  }
}

function reduceStock(productName, quantity) {
  const stockData = getStockData();
  if (stockData[productName]) {
    const newQuantity = Math.max(0, stockData[productName].quantity - quantity);
    stockData[productName].quantity = newQuantity;
    saveStockData(stockData);
    updateAdminDashboard();
    alert(`Stock réduit: ${quantity} unités de ${productName}`);
  }
}

function logSale(productName, price, quantity) {
  const salesHistory = getStoredData(ADMIN_DATA_KEYS.SALES) || [];
  const sale = {
    id: Date.now(),
    product: productName,
    price: price,
    quantity: quantity,
    total: price * quantity,
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleDateString("fr-FR"),
    time: new Date().toLocaleTimeString("fr-FR"),
  };
  salesHistory.push(sale);
  storeData(ADMIN_DATA_KEYS.SALES, salesHistory);
  updateAdminDashboard();
}

function logConnection() {
  const connections = getStoredData(ADMIN_DATA_KEYS.CONNECTIONS) || [];
  const connection = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleDateString("fr-FR"),
    time: new Date().toLocaleTimeString("fr-FR"),
    userAgent: navigator.userAgent,
    ip: "N/A", // Would need server-side logging for real IP
    type: isAdminUser() ? "admin" : "user",
    email: getStoredData("ridix_elixir_newsletter_email") || "Non abonné",
  };
  connections.push(connection);
  storeData(ADMIN_DATA_KEYS.CONNECTIONS, connections);
  updateAdminDashboard();
}

function logNewsletterSubscription(email) {
  const subscriptions = getStoredData(ADMIN_DATA_KEYS.NEWSLETTER) || [];
  const subscription = {
    id: Date.now(),
    email: email,
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleDateString("fr-FR"),
    time: new Date().toLocaleTimeString("fr-FR"),
  };
  subscriptions.push(subscription);
  storeData(ADMIN_DATA_KEYS.NEWSLETTER, subscriptions);
  updateAdminDashboard();
}

function logUserConnection() {
  // Log every user visit (not just admin)
  const connections = getStoredData(ADMIN_DATA_KEYS.CONNECTIONS) || [];
  const connection = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleDateString("fr-FR"),
    time: new Date().toLocaleTimeString("fr-FR"),
    userAgent: navigator.userAgent,
    ip: "N/A",
    type: "visitor",
    email: getStoredData("ridix_elixir_newsletter_email") || "Non abonné",
  };
  connections.push(connection);
  storeData(ADMIN_DATA_KEYS.CONNECTIONS, connections);
  if (isAdminUser()) {
    updateAdminDashboard();
  }
}

function updateAdminDashboard() {
  if (!isAdminUser()) return;

  // Update statistics
  updateAdminStats();

  // Update stock management
  renderStockManagement();

  // Update sales history
  renderSalesHistory();

  // Update connection logs
  renderConnectionLogs();

  // Update newsletter subscribers
  renderNewsletterSubscribers();
}

function updateAdminStats() {
  const salesHistory = getStoredData(ADMIN_DATA_KEYS.SALES) || [];
  const connections = getStoredData(ADMIN_DATA_KEYS.CONNECTIONS) || [];
  const stockData = getStockData();

  // Calculate total sales
  const totalSales = salesHistory.reduce((sum, sale) => sum + sale.total, 0);

  // Calculate total orders
  const totalOrders = salesHistory.length;

  // Calculate total stock
  const totalStock = Object.values(stockData).reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  // Update UI
  const totalSalesEl = document.getElementById("totalSales");
  const totalOrdersEl = document.getElementById("totalOrders");
  const totalStockEl = document.getElementById("totalStock");
  const totalConnectionsEl = document.getElementById("totalConnections");

  if (totalSalesEl)
    totalSalesEl.textContent = totalSales.toLocaleString() + " CFA";
  if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
  if (totalStockEl) totalStockEl.textContent = totalStock;
  if (totalConnectionsEl) totalConnectionsEl.textContent = connections.length;
}

function renderStockManagement() {
  const stockData = getStockData();
  const container = document.getElementById("stockManagement");
  if (!container) return;

  container.innerHTML = "";

  Object.entries(stockData).forEach(([productName, data]) => {
    const stockItem = document.createElement("div");
    stockItem.className =
      "flex items-center justify-between p-4 bg-slate-900/50 rounded-lg border border-white/5";

    stockItem.innerHTML = `
      <div class="flex-1">
        <h4 class="font-bold text-white">${productName}</h4>
        <p class="text-sm text-slate-400">${data.quantity} unités disponibles</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="reduceStock('${productName}', 1)" class="px-3 py-1 bg-red-500 text-white rounded text-sm font-bold hover:bg-red-400 transition">-</button>
        <button onclick="reduceStock('${productName}', 5)" class="px-3 py-1 bg-red-500 text-white rounded text-sm font-bold hover:bg-red-400 transition">-5</button>
        <button onclick="addStock('${productName}', 1)" class="px-3 py-1 bg-amber-400 text-slate-950 rounded text-sm font-bold hover:bg-amber-300 transition">+</button>
        <button onclick="addStock('${productName}', 5)" class="px-3 py-1 bg-amber-400 text-slate-950 rounded text-sm font-bold hover:bg-amber-300 transition">+5</button>
        <button onclick="addStock('${productName}', 10)" class="px-3 py-1 bg-amber-400 text-slate-950 rounded text-sm font-bold hover:bg-amber-300 transition">+10</button>
      </div>
    `;

    container.appendChild(stockItem);
  });
}

function renderSalesHistory() {
  const salesHistory = getStoredData(ADMIN_DATA_KEYS.SALES) || [];
  const container = document.getElementById("salesHistory");
  if (!container) return;

  if (salesHistory.length === 0) {
    container.innerHTML =
      '<p class="text-slate-400 text-sm">Aucune vente enregistrée</p>';
    return;
  }

  container.innerHTML = "";

  // Show last 10 sales
  const recentSales = salesHistory.slice(-10).reverse();

  recentSales.forEach((sale) => {
    const saleItem = document.createElement("div");
    saleItem.className =
      "flex items-center justify-between p-3 bg-slate-900/30 rounded border border-white/5";

    saleItem.innerHTML = `
      <div>
        <p class="text-white font-medium">${sale.product} (${sale.quantity}x)</p>
        <p class="text-slate-400 text-xs">${sale.date} ${sale.time}</p>
      </div>
      <div class="text-right">
        <p class="text-amber-400 font-bold">${sale.total.toLocaleString()} CFA</p>
      </div>
    `;

    container.appendChild(saleItem);
  });
}

function renderNewsletterSubscribers() {
  const subscribers = getStoredData(ADMIN_DATA_KEYS.NEWSLETTER) || [];
  const container = document.getElementById("newsletterSubscribers");
  if (!container) return;

  if (subscribers.length === 0) {
    container.innerHTML =
      '<p class="text-slate-400 text-sm">Aucun abonné newsletter</p>';
    return;
  }

  container.innerHTML = "";

  // Show last 20 subscribers
  const recentSubscribers = subscribers.slice(-20).reverse();

  recentSubscribers.forEach((subscriber) => {
    const subscriberItem = document.createElement("div");
    subscriberItem.className =
      "p-3 bg-slate-900/30 rounded border border-white/5";

    subscriberItem.innerHTML = `
      <p class="text-white font-medium">${subscriber.email}</p>
      <p class="text-slate-400 text-xs">${subscriber.date} ${subscriber.time}</p>
    `;

    container.appendChild(subscriberItem);
  });
}

function exportNewsletterData() {
  const subscribers = getStoredData(ADMIN_DATA_KEYS.NEWSLETTER) || [];
  const csvContent =
    "Email,Date d'inscription,Heure\n" +
    subscribers.map((sub) => `${sub.email},${sub.date},${sub.time}`).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ridix-newsletter-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  alert("Liste des abonnés exportée avec succès!");
}

function exportSalesData() {
  const salesHistory = getStoredData(ADMIN_DATA_KEYS.SALES) || [];
  const stockData = getStockData();
  const connections = getStoredData(ADMIN_DATA_KEYS.CONNECTIONS) || [];

  const data = {
    exportDate: new Date().toISOString(),
    salesHistory,
    stockData,
    connections,
    summary: {
      totalSales: salesHistory.reduce((sum, sale) => sum + sale.total, 0),
      totalOrders: salesHistory.length,
      totalStock: Object.values(stockData).reduce(
        (sum, item) => sum + item.quantity,
        0,
      ),
      totalConnections: connections.length,
    },
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ridix-export-${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  alert("Données exportées avec succès!");
}

function resetAllData() {
  if (
    !confirm(
      "ATTENTION: Cette action va supprimer TOUTES les données (ventes, stocks, logs). Cette action est IRRÉVERSIBLE. Continuer ?",
    )
  ) {
    return;
  }

  // Reset all data
  storeData(ADMIN_DATA_KEYS.STOCK, getInitialStockData());
  storeData(ADMIN_DATA_KEYS.SALES, []);
  storeData(ADMIN_DATA_KEYS.CONNECTIONS, []);
  storeData(ADMIN_DATA_KEYS.STATS, {});

  // Reset cart
  cart = [];
  updateCartUI();

  updateAdminDashboard();
  alert("Toutes les données ont été réinitialisées!");
}

function logoutAdmin() {
  window.localStorage.removeItem(ADMIN_STORAGE_KEY);
  updateAdminVisibility();
  alert("Déconnexion administrateur réussie.");
}

function clearConnectionLogs() {
  if (confirm("Effacer tous les logs de connexion ?")) {
    storeData(ADMIN_DATA_KEYS.CONNECTIONS, []);
    updateAdminDashboard();
  }
}

/* ------------------------------------------------------------------ */
/*  Initialization of all supplementary features                       */
/* ------------------------------------------------------------------ */

function initRidixFeaturesLibrary() {
  applyTheme(detectInitialTheme());
  initThemeToggle();
  initAdminGate();
  initKeyboardShortcuts();
  initFocusTrail();
  lazyLoadImages();
  insertMiniTableOfContents();
  initOfferBundleTracking();
  renderProductCatalog();
  renderTestimonials();
  initSubscriptionModal();
  initAccentGlow();
  setupDebugInfo();
  buildFeatureAnimations();
  initFormFocusState();
  initSkipLink();
  updateFloatingCartBadge(0);
  defineContentMetadata();
  syncNewsletterSubscriptionFromLocalStorage();
  updateAdminDashboard(); // Initialize admin dashboard
  logUserConnection(); // Log every user visit
}

/* ------------------------------------------------------------------ */
/*  Register as a feature module on the global app object if possible   */
/* ------------------------------------------------------------------ */

if (window.RIDIX) {
  window.RIDIX.features = {
    applyTheme,
    initRidixFeaturesLibrary,
    logFeatureUsage,
    updateFloatingCartBadge,
  };
}

// Expose admin functions globally for HTML script access
window.isAdminUser = isAdminUser;
window.promptAdminGate = promptAdminGate;
window.updateStockAfterSale = updateStockAfterSale;
window.logSale = logSale;
window.updateAdminDashboard = updateAdminDashboard;
window.addStock = addStock;
window.reduceStock = reduceStock;
window.exportSalesData = exportSalesData;
window.exportNewsletterData = exportNewsletterData;
window.resetAllData = resetAllData;
window.logoutAdmin = logoutAdmin;
window.clearConnectionLogs = clearConnectionLogs;

/* ------------------------------------------------------------------ */
/*  Automatically initialize when DOM is ready                         */
/* ------------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", () => {
  initRidixFeaturesLibrary();
});
