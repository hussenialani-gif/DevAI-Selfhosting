const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const promptRotator = document.querySelector("#prompt-rotator");
const previewTabs = document.querySelectorAll(".preview-tab");
const previewFrames = document.querySelectorAll(".preview-frame");
const counterElements = document.querySelectorAll("[data-counter]");
const navLinks = document.querySelectorAll('.nav-links a, .nav-actions a[href^="#"]');

const prompts = [
  "Build a restaurant booking app with AI agents.",
  "Generate a self-hosted fintech dashboard with role-based access.",
  "Create a healthcare scheduling system with audit logs.",
  "Launch an ecommerce admin with analytics, billing, and deployment."
];

let promptIndex = 0;
let previewIndex = 0;

const savedTheme = localStorage.getItem("devai-theme");
if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
}

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", nextTheme);
  localStorage.setItem("devai-theme", nextTheme);
});

menuToggle?.addEventListener("click", () => {
  const isOpen = navPanel.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navPanel.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const setPrompt = () => {
  if (!promptRotator) return;
  promptRotator.animate(
    [
      { opacity: 0.25, transform: "translateY(8px)" },
      { opacity: 1, transform: "translateY(0)" }
    ],
    { duration: 400, fill: "forwards", easing: "ease-out" }
  );
  promptRotator.textContent = prompts[promptIndex];
  promptIndex = (promptIndex + 1) % prompts.length;
};

setPrompt();
setInterval(setPrompt, 3400);

const activatePreview = (view) => {
  previewTabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.view === view);
  });

  previewFrames.forEach((frame) => {
    frame.classList.toggle("is-visible", frame.dataset.panel === view);
  });
};

previewTabs.forEach((tab) => {
  tab.addEventListener("click", () => activatePreview(tab.dataset.view));
});

const previewViews = ["desktop", "mobile", "deploy"];
setInterval(() => {
  previewIndex = (previewIndex + 1) % previewViews.length;
  activatePreview(previewViews[previewIndex]);
}, 4800);

const animateCounter = (element) => {
  const target = Number(element.dataset.counter);
  const duration = 1500;
  const start = performance.now();
  const isDecimal = !Number.isInteger(target);

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    element.textContent = isDecimal ? value.toFixed(2) : Math.round(value);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = isDecimal ? target.toFixed(2) : String(target);
      if (element.dataset.counter === "99.98") {
        element.textContent += "%";
      } else if (element.dataset.counter === "4") {
        element.textContent += "x";
      }
    }
  };

  requestAnimationFrame(tick);
};

const revealTargets = [
  ...document.querySelectorAll(
    ".section-heading, .feature-card, .showcase-card, .template-card, .workflow-grid article, .testimonial-card, .pricing-card, .faq-list details, .cta-panel"
  )
];

revealTargets.forEach((item, index) => {
  item.setAttribute("data-reveal", "");
  item.style.transitionDelay = `${Math.min(index * 60, 240)}ms`;
});

let countersStarted = false;

const startCounters = () => {
  if (countersStarted) return;
  countersStarted = true;
  counterElements.forEach(animateCounter);
};

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
      }
    });

    const heroMetricsInView = entries.some((entry) => entry.isIntersecting && entry.target.matches(".hero-metrics"));

    if (heroMetricsInView) {
      startCounters();
    }
  },
  {
    threshold: 0.18
  }
);

document.querySelectorAll("[data-reveal], .hero-metrics").forEach((item) => observer.observe(item));
window.addEventListener("load", () => {
  setTimeout(startCounters, 500);
});

document.querySelectorAll(".faq-list details").forEach((detail) => {
  detail.addEventListener("toggle", () => {
    if (!detail.open) return;
    document.querySelectorAll(".faq-list details").forEach((other) => {
      if (other !== detail) other.removeAttribute("open");
    });
  });
});
