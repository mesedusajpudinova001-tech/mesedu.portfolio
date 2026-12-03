const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".navigation");

toggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(isOpen));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  });
});

const modal = document.querySelector("#image-modal");
const modalImage = document.querySelector("#modal-image");
const modalTitle = document.querySelector("#modal-title");
const closeModal = document.querySelector(".modal-close");

document.querySelectorAll("[data-image]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    modalImage.src = trigger.dataset.image;
    modalImage.alt = trigger.dataset.title || "";
    modalTitle.textContent = trigger.dataset.title || "";
    modal.showModal();
  });
});

closeModal?.addEventListener("click", () => modal.close());

modal?.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
