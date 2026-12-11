function targetFromHash(hash) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

function openCategories(target) {
  let details = target?.closest("details");
  let opened = false;

  while (details) {
    if (!details.open) {
      details.open = true;
      opened = true;
    }

    details = details.parentElement?.closest("details");
  }

  return opened;
}

const links = [...document.querySelectorAll("[data-category-nav] a[href^='#']")];

function updateCurrentCategory() {
  const target = targetFromHash(window.location.hash);

  links.forEach((link) => {
    if (target && targetFromHash(link.hash) === target) {
      link.setAttribute("aria-current", "location");
    } else if (link.getAttribute("aria-current") === "location") {
      link.removeAttribute("aria-current");
    }
  });

  if (openCategories(target)) {
    target.scrollIntoView();
  }
}

if (links.length || document.querySelector("details.accordion")) {
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
        return;
      }

      const target = targetFromHash(link.hash);

      if (target) {
        openCategories(target);
        // Keep the native jump and URL while making its destination focusable.
        if (!target.matches("a[href], button, input, select, textarea, summary, [tabindex]")) {
          target.setAttribute("tabindex", "-1");
        }
      }
    });
  });

  window.addEventListener("hashchange", updateCurrentCategory);
  updateCurrentCategory();
}
