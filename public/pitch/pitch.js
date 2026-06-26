const slides = Array.from(document.querySelectorAll(".slide"));
const dots = Array.from(document.querySelectorAll(".dot"));
const counter = document.querySelector(".counter");
const previousButton = document.querySelector('[data-action="prev"]');
const nextButton = document.querySelector('[data-action="next"]');

let activeIndex = readHashIndex();

function readHashIndex() {
  const value = Number(window.location.hash.replace("#", ""));
  if (!Number.isFinite(value)) return 0;
  return Math.min(slides.length - 1, Math.max(0, value - 1));
}

function showSlide(index, updateHash = true) {
  activeIndex = Math.min(slides.length - 1, Math.max(0, index));

  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === activeIndex);
  });

  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === activeIndex);
  });

  if (counter) {
    counter.textContent = `${activeIndex + 1} / ${slides.length}`;
  }

  if (previousButton) {
    previousButton.disabled = activeIndex === 0;
  }

  if (nextButton) {
    nextButton.textContent = activeIndex === slides.length - 1 ? "Done" : "Next";
  }

  if (updateHash) {
    window.history.replaceState(null, "", `#${activeIndex + 1}`);
  }
}

function nextSlide() {
  showSlide(activeIndex + 1);
}

function previousSlide() {
  showSlide(activeIndex - 1);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
    event.preventDefault();
    nextSlide();
  }
  if (event.key === "ArrowLeft" || event.key === "PageUp") {
    event.preventDefault();
    previousSlide();
  }
  if (event.key === "Home") {
    event.preventDefault();
    showSlide(0);
  }
  if (event.key === "End") {
    event.preventDefault();
    showSlide(slides.length - 1);
  }
});

previousButton?.addEventListener("click", previousSlide);
nextButton?.addEventListener("click", nextSlide);

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.go ?? 0));
  });
});

window.addEventListener("hashchange", () => {
  showSlide(readHashIndex(), false);
});

showSlide(activeIndex, false);
