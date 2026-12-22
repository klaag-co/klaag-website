const title = document.getElementById("xuemi-title");
const steps = document.querySelectorAll(".timeline li");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Timeline text is only hidden once this script runs, so it never gets stuck invisible
if (!reducedMotion) document.documentElement.classList.add("animate");

function update() {
  const height = window.innerHeight;

  // Each step slides out of its number as it scrolls up into view
  steps.forEach((step) => {
    step.classList.toggle("is-visible", step.getBoundingClientRect().top < height * 0.8);
  });

  // 学霸秘籍 shows in full first, then shortens to 学秘 higher up the screen
  // (waits for the title to finish typing)
  const typed = reducedMotion || title.dataset.typed === "true";
  title.classList.toggle("is-short", typed && title.getBoundingClientRect().top < height * 0.3);
}

// Section titles type themselves out the first time they come into view
function prepareTyping(heading) {
  // Screen readers get the whole title at once
  if (!heading.hasAttribute("aria-label")) heading.setAttribute("aria-label", heading.textContent);

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) {
    if (walker.currentNode.textContent.trim()) texts.push(walker.currentNode);
  }

  texts.forEach((text) => {
    const letters = [...text.textContent.trim()].map((letter) => {
      const span = document.createElement("span");
      span.className = "ch";
      span.setAttribute("aria-hidden", "true");
      span.textContent = letter;
      return span;
    });
    text.replaceWith(...letters);
  });
}

function type(heading) {
  const letters = heading.querySelectorAll(".ch");
  const delay = heading === title ? 220 : 90;
  let i = 0;

  const timer = setInterval(() => {
    letters[i - 1]?.classList.remove("cursor");

    if (i === letters.length) {
      clearInterval(timer);
      // Pause on the finished title before anything else happens to it
      setTimeout(() => { heading.dataset.typed = "true"; update(); }, 600);
      return;
    }

    letters[i].classList.add("on", "cursor");
    i += 1;
  }, delay);
}

if (!reducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      type(entry.target);
    });
  }, { threshold: 1, rootMargin: "0px 0px -10% 0px" });

  document.querySelectorAll("main h2, footer h2").forEach((heading) => {
    prepareTyping(heading);
    observer.observe(heading);
  });
}

window.addEventListener("scroll", update, { passive: true });
window.addEventListener("resize", update);
update();
