(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  const currentPage = document.body.dataset.page || "inicio";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const pageByFile = {
    "index.html": "inicio",
    "quem-somos.html": "quem-somos",
    "acoes.html": "acoes",
    "conscientizacao.html": "conscientizacao",
    "galeria.html": "galeria",
    "eventos.html": "eventos",
    "podcast.html": "podcast",
    "jogo.html": "jogo",
    "doacoes.html": "doacoes",
    "contato.html": "contato"
  };

  // Marca a página atual sem depender de rolagem ou de âncoras internas.
  navLinks.forEach((link) => {
    const file = (link.getAttribute("href") || "").split("/").pop();
    const page = pageByFile[file] || "";
    const active = page === currentPage && !link.classList.contains("nav-cta");
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  const closeMenu = () => {
    document.body.classList.remove("menu-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      const label = toggle.querySelector(".visually-hidden");
      if (label) label.textContent = "Abrir menu";
    }
  };

  toggle?.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", String(open));
    const label = toggle.querySelector(".visually-hidden");
    if (label) label.textContent = open ? "Fechar menu" : "Abrir menu";
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (document.body.classList.contains("menu-open") && nav && toggle &&
        !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });

  const hero = document.querySelector(".hero");
  if (hero) requestAnimationFrame(() => hero.classList.add("is-in"));

  const revealItems = document.querySelectorAll(".reveal");
  if (reduced) {
    revealItems.forEach((el) => el.classList.add("is-in"));
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-in"));
  }

  document.querySelectorAll("[data-expandable]").forEach((list) => {
    const cards = [...list.querySelectorAll(".expand-card")];
    cards.forEach((card) => {
      const button = card.querySelector(".expand-toggle");
      button?.addEventListener("click", () => {
        const shouldOpen = !card.classList.contains("is-open");
        if (!finePointer.matches) {
          cards.forEach((other) => {
            other.classList.remove("is-open");
            other.querySelector(".expand-toggle")?.setAttribute("aria-expanded", "false");
          });
        }
        card.classList.toggle("is-open", shouldOpen);
        button.setAttribute("aria-expanded", String(shouldOpen));
      });
    });
  });

  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const track = carousel.querySelector(".carousel-track");
    const slides = [...carousel.querySelectorAll(".carousel-slide")];
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    const dotsWrap = carousel.querySelector(".carousel-dots");
    let index = 0;

    const goTo = (nextIndex) => {
      if (!slides.length || !track) return;
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
      [...(dotsWrap?.children || [])].forEach((dot, i) => {
        dot.setAttribute("aria-current", i === index ? "true" : "false");
      });
    };

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Ver imagem ${i + 1}`);
      dot.addEventListener("click", () => goTo(i));
      dotsWrap?.append(dot);
    });
    prev?.addEventListener("click", () => goTo(index - 1));
    next?.addEventListener("click", () => goTo(index + 1));
    goTo(0);
  }

  const plans = {
    "20": "Ajude na compra de itens essenciais para as famílias.",
    "50": "Contribua com medicamentos, fraldas e materiais de cuidado para uma família.",
    "100": "Fortaleça nossas ações de prevenção e assistência.",
    "200": "Amplie o alcance da rede com uma contribuição especial.",
    outro: "Escolha o valor que fizer sentido para você neste momento."
  };
  const amountButtons = [...document.querySelectorAll(".amount-btn")];
  const customWrap = document.querySelector(".custom-amount");
  const customInput = document.querySelector("#outro-valor");
  const chosen = document.querySelector("#valor-escolhido");
  const hint = document.querySelector("#plan-hint");
  const formatBRL = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  const updateAmount = (value) => {
    if (!chosen) return;
    if (value === "outro") {
      const n = Number(customInput?.value);
      chosen.textContent = n > 0 ? formatBRL(n) : "um valor livre";
    } else {
      chosen.textContent = formatBRL(Number(value));
    }
  };

  amountButtons.forEach((button) => {
    button.addEventListener("click", () => {
      amountButtons.forEach((other) => {
        other.classList.remove("is-selected");
        other.setAttribute("aria-pressed", "false");
      });
      button.classList.add("is-selected");
      button.setAttribute("aria-pressed", "true");
      const value = button.dataset.amount;
      customWrap?.classList.toggle("is-hidden", value !== "outro");
      if (hint) hint.textContent = plans[value] || plans.outro;
      updateAmount(value);
      if (value === "outro") customInput?.focus();
    });
  });
  customInput?.addEventListener("input", () => updateAmount("outro"));

  const PIX_KEY = "[INSERIR CHAVE PIX]";
  const copyBtn = document.querySelector("#copy-pix");
  const pixInput = document.querySelector("#pix-key");
  copyBtn?.addEventListener("click", async () => {
    const key = pixInput?.value?.trim() || PIX_KEY;
    if (!key || key.includes("[INSERIR")) {
      copyBtn.textContent = "Insira a chave PIX";
      window.setTimeout(() => { copyBtn.textContent = "Copiar chave PIX"; }, 2200);
      return;
    }
    try {
      await navigator.clipboard.writeText(key);
      copyBtn.classList.add("is-copied");
      copyBtn.textContent = "PIX copiado!";
    } catch {
      pixInput?.select();
      document.execCommand("copy");
      copyBtn.classList.add("is-copied");
      copyBtn.textContent = "PIX copiado!";
    }
    window.setTimeout(() => {
      copyBtn.classList.remove("is-copied");
      copyBtn.textContent = "Copiar chave PIX";
    }, 2400);
  });

  const validateField = (field) => {
    if (!field) return true;
    const input = field.querySelector("input, textarea");
    const error = field.querySelector(".field-error");
    if (!input) return true;
    input.value = input.value.trim();
    let message = "";
    if (!input.value) message = "Preencha este campo.";
    else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) message = "Informe um e-mail válido.";
    field.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message;
    return !message;
  };

  const bindForm = (form, success) => {
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = [...form.querySelectorAll(".field")];
      const ok = fields.every(validateField);
      const status = form.querySelector(".form-status");
      if (!ok) {
        if (status) status.textContent = "Revise os campos destacados.";
        return;
      }
      if (status) status.textContent = success;
      form.reset();
      fields.forEach((field) => field.classList.remove("is-invalid"));
    });
    form?.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("blur", () => validateField(input.closest(".field")));
    });
  };

  bindForm(document.querySelector("#form-contato"), "Mensagem registrada neste formulário. Para falar com a Rede agora, use o WhatsApp, o telefone ou o e-mail institucional.");
  bindForm(document.querySelector("#form-voluntario"), "Cadastro registrado neste formulário. Complete o contato pelo WhatsApp, telefone ou e-mail da Rede.");
})();
