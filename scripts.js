/*
  Ridix Elixir - Interaction JavaScript
  -------------------------------------
  Ce fichier contient le script principal d'expérience utilisateur pour le site.
  Il améliore la navigation, les animations, la gestion du formulaire et le suivi
  des interactions en temps réel.
*/

const RIDIX_APP = {
  version: "1.0.0",
  scrollOffset: 120,
  revealMargin: 120,
  backToTopThreshold: 400,
  newsletterKey: "ridix_elixir_newsletter_email",
  cartKey: "ridix_elixir_cart_state",
  elements: {
    backToTop: null,
    faqItems: [],
    revealItems: [],
    newsletterForm: null,
    newsletterMessage: null,
    newsletterEmail: null,
    sectionAnchors: [],
    navLinks: [],
  },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                          */
/* ------------------------------------------------------------------ */

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR").format(value) + " CFA";
}

function cleanInput(value) {
  return String(value || "").trim();
}

function isValidEmail(email) {
  const trimmed = cleanInput(email);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(trimmed);
}

function throttle(fn, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

function createElement(tagName, attributes = {}, children = []) {
  const element = document.createElement(tagName);
  Object.entries(attributes).forEach(([key, value]) => {
    if (key === "className") {
      element.className = value;
    } else if (key === "textContent") {
      element.textContent = value;
    } else if (key === "innerHTML") {
      element.innerHTML = value;
    } else {
      element.setAttribute(key, value);
    }
  });
  children.forEach((child) => element.appendChild(child));
  return element;
}

function setCookie(name, value, days = 14) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; samesite=lax`;
}

function getCookie(name) {
  return document.cookie.split("; ").reduce((result, current) => {
    const [cookieName, cookieValue] = current.split("=");
    return cookieName === name ? decodeURIComponent(cookieValue) : result;
  }, "");
}

function getStoredData(key) {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.warn("LocalStorage read failed for key:", key, error);
    return null;
  }
}

function storeData(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("LocalStorage write failed for key:", key, error);
  }
}

function hasClass(el, className) {
  return el.classList.contains(className);
}

function addClass(el, className) {
  if (!hasClass(el, className)) {
    el.classList.add(className);
  }
}

function removeClass(el, className) {
  if (hasClass(el, className)) {
    el.classList.remove(className);
  }
}

function toggleClass(el, className) {
  el.classList.toggle(className);
}

/* ------------------------------------------------------------------ */
/*  Reveal Animations                                                 */
/* ------------------------------------------------------------------ */

function updateRevealElements() {
  const revealNodes = document.querySelectorAll(".reveal");
  const windowHeight = window.innerHeight;
  const visibleMargin = RIDIX_APP.revealMargin;
  revealNodes.forEach((node) => {
    const elementTop = node.getBoundingClientRect().top;
    if (elementTop < windowHeight - visibleMargin) {
      addClass(node, "active");
    }
  });
}

function initRevealOnScroll() {
  updateRevealElements();
  window.addEventListener("scroll", throttle(updateRevealElements, 120));
  window.addEventListener("resize", throttle(updateRevealElements, 250));
}

/* ------------------------------------------------------------------ */
/*  Back to Top Button                                                */
/* ------------------------------------------------------------------ */

function updateBackToTopVisibility() {
  if (!RIDIX_APP.elements.backToTop) {
    return;
  }
  const shouldShow = window.scrollY > RIDIX_APP.backToTopThreshold;
  if (shouldShow) {
    addClass(RIDIX_APP.elements.backToTop, "show");
  } else {
    removeClass(RIDIX_APP.elements.backToTop, "show");
  }
}

function initBackToTop() {
  RIDIX_APP.elements.backToTop = document.getElementById("backToTop");
  if (!RIDIX_APP.elements.backToTop) {
    return;
  }

  RIDIX_APP.elements.backToTop.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", throttle(updateBackToTopVisibility, 120));
  updateBackToTopVisibility();
}

/* ------------------------------------------------------------------ */
/*  FAQ Accordions                                                    */
/* ------------------------------------------------------------------ */

function initFAQAccordion() {
  const faqContainer = document.querySelector("#faq .space-y-6");
  if (!faqContainer) {
    return;
  }

  const faqItems = faqContainer.querySelectorAll(".reveal");
  faqItems.forEach((item) => {
    item.classList.add("faq-item");
    const heading = item.querySelector("h4");
    const paragraph = item.querySelector("p");
    if (heading && paragraph) {
      const button = createElement("button", {
        type: "button",
        className: "faq-toggle text-left w-full focus:outline-none",
      });
      button.innerHTML = `<span>${heading.innerHTML}</span><span aria-hidden="true" class="faq-icon">+</span>`;
      heading.innerHTML = "";
      heading.appendChild(button);
      paragraph.style.maxHeight = "0px";
      paragraph.style.overflow = "hidden";
      paragraph.style.transition = "max-height 0.4s ease, opacity 0.35s ease";
      paragraph.style.opacity = "0";
      button.addEventListener("click", () => {
        const isOpen = hasClass(item, "faq-open");
        if (isOpen) {
          closeFaqItem(item, paragraph);
        } else {
          openFaqItem(item, paragraph);
        }
      });
    }
  });
}

function openFaqItem(item, paragraph) {
  addClass(item, "faq-open");
  const icon = item.querySelector(".faq-icon");
  if (icon) icon.textContent = "−";
  paragraph.style.maxHeight = `${paragraph.scrollHeight + 20}px`;
  paragraph.style.opacity = "1";
}

function closeFaqItem(item, paragraph) {
  removeClass(item, "faq-open");
  const icon = item.querySelector(".faq-icon");
  if (icon) icon.textContent = "+";
  paragraph.style.maxHeight = "0px";
  paragraph.style.opacity = "0";
}

/* ------------------------------------------------------------------ */
/*  Newsletter Capture                                                */
/* ------------------------------------------------------------------ */

function initNewsletterForm() {
  RIDIX_APP.elements.newsletterForm = document.getElementById("newsletterForm");
  RIDIX_APP.elements.newsletterMessage =
    document.getElementById("newsletterMessage");
  RIDIX_APP.elements.newsletterEmail =
    document.getElementById("newsletterEmail");

  if (
    !RIDIX_APP.elements.newsletterForm ||
    !RIDIX_APP.elements.newsletterEmail
  ) {
    return;
  }

  const storedEmail = getStoredData(RIDIX_APP.newsletterKey);
  if (storedEmail) {
    RIDIX_APP.elements.newsletterEmail.value = storedEmail;
    if (RIDIX_APP.elements.newsletterMessage) {
      RIDIX_APP.elements.newsletterMessage.textContent =
        "Vous êtes déjà abonné à la newsletter Ridix.";
    }
  }

  RIDIX_APP.elements.newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = cleanInput(RIDIX_APP.elements.newsletterEmail.value);
    if (!isValidEmail(emailInput)) {
      showNewsletterMessage(
        "Merci d’indiquer une adresse email valide.",
        false,
      );
      return;
    }
    storeData(RIDIX_APP.newsletterKey, emailInput);
    showNewsletterMessage(
      "Merci ! Vous êtes désormais inscrit à la newsletter Ridix Elixir.",
      true,
    );
    trackNewsletterSignup(emailInput);
    RIDIX_APP.elements.newsletterEmail.value = emailInput;
  });
}

function showNewsletterMessage(message, success = true) {
  if (!RIDIX_APP.elements.newsletterMessage) {
    return;
  }
  RIDIX_APP.elements.newsletterMessage.textContent = message;
  RIDIX_APP.elements.newsletterMessage.style.color = success
    ? "#fbbf24"
    : "#f87575";
}

function trackNewsletterSignup(email) {
  if (window.ga) {
    window.ga("send", "event", "newsletter", "signup", email);
  }

  // Log newsletter subscription for admin dashboard
  logNewsletterSubscription(email);
}

/* ------------------------------------------------------------------ */
/*  Navigation Active Link Highlighting                               */
/* ------------------------------------------------------------------ */

function initNavigationAnchors() {
  RIDIX_APP.elements.navLinks = Array.from(
    document.querySelectorAll('nav a[href^="#"]'),
  );
  RIDIX_APP.elements.sectionAnchors = RIDIX_APP.elements.navLinks
    .map((link) => {
      const targetId = link.getAttribute("href").replace("#", "");
      const targetElement = document.getElementById(targetId);
      return { link, targetElement };
    })
    .filter((item) => item.targetElement);

  if (!RIDIX_APP.elements.sectionAnchors.length) {
    return;
  }

  window.addEventListener("scroll", throttle(updateActiveSectionLink, 80));
  updateActiveSectionLink();
}

function updateActiveSectionLink() {
  const scrollPosition = window.scrollY + window.innerHeight * 0.35;
  let activeLink = null;
  RIDIX_APP.elements.sectionAnchors.forEach((item) => {
    const rect = item.targetElement.getBoundingClientRect();
    const elementTop = window.scrollY + rect.top;
    if (scrollPosition >= elementTop) {
      activeLink = item.link;
    }
  });
  RIDIX_APP.elements.navLinks.forEach((link) => {
    removeClass(link, "text-amber-400");
  });
  if (activeLink) {
    addClass(activeLink, "text-amber-400");
  }
}

/* ------------------------------------------------------------------ */
/*  Section Intersection / Parallax Visual                            */
/* ------------------------------------------------------------------ */

function initSectionObserver() {
  const observedSections = document.querySelectorAll("section");
  if (!("IntersectionObserver" in window) || !observedSections.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          addClass(entry.target, "section-visible");
        }
      });
    },
    {
      rootMargin: "0px 0px -15% 0px",
      threshold: 0.12,
    },
  );

  observedSections.forEach((section) => observer.observe(section));
}

/* ------------------------------------------------------------------ */
/*  Scroll progress indicator                                         */
/* ------------------------------------------------------------------ */

function initScrollProgress() {
  const progressBar = document.createElement("div");
  progressBar.id = "scroll-progress";
  progressBar.style.position = "fixed";
  progressBar.style.top = "0";
  progressBar.style.left = "0";
  progressBar.style.height = "4px";
  progressBar.style.width = "0%";
  progressBar.style.background = "linear-gradient(90deg, #fbbf24, #fde68a)";
  progressBar.style.zIndex = "9999";
  progressBar.style.transition = "width 0.2s ease";
  document.body.appendChild(progressBar);

  window.addEventListener(
    "scroll",
    throttle(() => {
      const scrollMin = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollMin / docHeight) * 100 : 0;
      progressBar.style.width = `${progress}%`;
    }, 40),
  );
}

/* ------------------------------------------------------------------ */
/*  Live Counter for Statistics                                       */
/* ------------------------------------------------------------------ */

function initLiveCounters() {
  const counterElements = document.querySelectorAll("[data-counter-target]");
  if (!counterElements.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries, observerRef) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const element = entry.target;
          const targetValue = Number(element.dataset.counterTarget || 0);
          animateCounter(element, targetValue);
          observerRef.unobserve(element);
        }
      });
    },
    { threshold: 0.4 },
  );

  counterElements.forEach((element) => observer.observe(element));
}

function animateCounter(element, target) {
  const duration = 1800;
  const steps = 60;
  const increment = target / steps;
  let value = 0;
  const interval = setInterval(() => {
    value += increment;
    if (value >= target) {
      clearInterval(interval);
      element.textContent = formatPrice(target);
      return;
    }
    element.textContent = formatPrice(Math.floor(value));
  }, duration / steps);
}

/* ------------------------------------------------------------------ */
/*  Cart persistence and badge animation                              */
/* ------------------------------------------------------------------ */

function initCartPersistence() {
  const cartState = getStoredData(RIDIX_APP.cartKey);
  if (!cartState) {
    return;
  }
  const badge = document.getElementById("cart-badge");
  if (badge) {
    badge.textContent = cartState.totalItems || "0";
  }
  const totalPrice = document.getElementById("total-price");
  if (totalPrice) {
    totalPrice.textContent = cartState.totalPrice
      ? formatPrice(cartState.totalPrice)
      : "0 CFA";
  }
}

function saveCartState(items, totalPrice) {
  storeData(RIDIX_APP.cartKey, {
    totalItems: items,
    totalPrice: totalPrice,
  });
}

function initCartUpdateHooks() {
  document.addEventListener("ridix-cart-updated", (event) => {
    const { qty, total } = event.detail;
    const badge = document.getElementById("cart-badge");
    if (badge) {
      badge.textContent = qty;
      addClass(badge, "bg-white");
      setTimeout(() => removeClass(badge, "bg-white"), 300);
    }
    const totalPrice = document.getElementById("total-price");
    if (totalPrice) {
      totalPrice.textContent = formatPrice(total);
    }
    saveCartState(qty, total);
  });
}

function publishCartEvent(qty, total) {
  document.dispatchEvent(
    new CustomEvent("ridix-cart-updated", {
      detail: { qty, total },
    }),
  );
}

/* ------------------------------------------------------------------ */
/*  Form enhancement for order section                                 */
/* ------------------------------------------------------------------ */

function attachOrderFormRangeValidation() {
  const inputs = document.querySelectorAll(
    '#order-section input[type="text"], #order-section input[type="tel"]',
  );
  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      if (input.value.trim().length > 0) {
        input.classList.remove("input-error");
      }
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Smooth scroll polyfill for anchor navigation                       */
/* ------------------------------------------------------------------ */

function initSmoothScroll() {
  const anchors = document.querySelectorAll('a[href^="#"]');
  anchors.forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (href && href.startsWith("#")) {
        const targetId = href.slice(1);
        const target = document.getElementById(targetId);
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          window.history.pushState(null, "", `#${targetId}`);
        }
      }
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Accessibility and focus styling                                    */
/* ------------------------------------------------------------------ */

function initFocusStyles() {
  const focusable = document.querySelectorAll("button, a, input, textarea");
  focusable.forEach((element) => {
    element.addEventListener("focus", () => {
      addClass(element, "focus-visible");
    });
    element.addEventListener("blur", () => {
      removeClass(element, "focus-visible");
    });
  });
}

function applyGlobalFocusStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .focus-visible { outline: 3px solid rgba(251, 191, 36, 0.8); outline-offset: 3px; }
  `;
  document.head.appendChild(style);
}

/* ------------------------------------------------------------------ */
/*  Local utility for hero effect and content reveal                   */
/* ------------------------------------------------------------------ */

function initHeroPulse() {
  const pulseItems = document.querySelectorAll(".pulse-effect");
  if (!pulseItems.length) {
    return;
  }
  pulseItems.forEach((node) => {
    node.style.animation = "pulseHero 8s ease-in-out infinite";
  });
}

/* ------------------------------------------------------------------ */
/*  Header and sticky nav state                                         */
/* ------------------------------------------------------------------ */

function initStickyHeader() {
  const nav = document.getElementById("main-nav");
  if (!nav) {
    return;
  }
  window.addEventListener(
    "scroll",
    throttle(() => {
      if (window.pageYOffset > 100) {
        addClass(nav, "nav-scrolled");
      } else {
        removeClass(nav, "nav-scrolled");
      }
    }, 80),
  );
}

/* ------------------------------------------------------------------ */
/*  Analytics and user feedback stubs                                  */
/* ------------------------------------------------------------------ */

function logInteraction(action, details = {}) {
  if (window.console && console.log) {
    console.log(`[Ridix Elixir] ${action}`, details);
  }
}

function initInteractionLogging() {
  const trackedElements = document.querySelectorAll("[data-track-action]");
  trackedElements.forEach((element) => {
    element.addEventListener("click", () => {
      logInteraction("ui-click", {
        action: element.dataset.trackAction,
        label:
          element.dataset.trackLabel || element.textContent.trim().slice(0, 30),
      });
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Page initialization                                                */
/* ------------------------------------------------------------------ */

function initRidixElixirApp() {
  addClass(document.documentElement, "ridix-loaded");
  initRevealOnScroll();
  initBackToTop();
  initFAQAccordion();
  initNewsletterForm();
  initNavigationAnchors();
  initSectionObserver();
  initScrollProgress();
  initLiveCounters();
  initCartPersistence();
  initCartUpdateHooks();
  attachOrderFormRangeValidation();
  initSmoothScroll();
  initFocusStyles();
  applyGlobalFocusStyles();
  initHeroPulse();
  initStickyHeader();
  initInteractionLogging();

  logInteraction("page-loaded", {
    url: window.location.href,
    timestamp: new Date().toISOString(),
  });
}

/* ------------------------------------------------------------------ */
/*  Helper functions to expose global API                              */
/* ------------------------------------------------------------------ */

window.RIDIX = {
  publishCartEvent,
  formatPrice,
  init: initRidixElixirApp,
  state: RIDIX_APP,
};

/* ------------------------------------------------------------------ */
/*  Run on DOMContentLoaded                                             */
/* ------------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", () => {
  initRidixElixirApp();
});

/* ------------------------------------------------------------------ */
/*  Animation keyframes and fallback declarations                      */
/* ------------------------------------------------------------------ */
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes pulseHero {
    0%, 100% { transform: translateY(0); opacity: 0.98; }
    50% { transform: translateY(-8px); opacity: 1; }
  }
`;
document.head.appendChild(styleSheet);

/* ------------------------------------------------------------------ */
/*  Additional feature hooks for future modules                       */
/* ------------------------------------------------------------------ */

function registerFeatureHook(name, callback) {
  if (!window.RIDIX.featureHooks) {
    window.RIDIX.featureHooks = {};
  }
  window.RIDIX.featureHooks[name] = callback;
}

registerFeatureHook("faq", initFAQAccordion);
registerFeatureHook("newsletter", initNewsletterForm);
registerFeatureHook("navigation", initNavigationAnchors);
