export function scrollToTop(target = document.querySelector("[data-page-top], #top") ?? document.body) {
  if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) {
    target.setAttribute("tabindex", "-1");
  }

  target.focus({ preventScroll: true });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
}

document.querySelectorAll("[data-scroll-top]").forEach((control) => {
  control.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
      return;
    }

    event.preventDefault();
    scrollToTop();
  });
});
