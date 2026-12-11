const desktop = window.matchMedia("(min-width: 64rem)"); // Same breakpoint as components.css.

function pagePath(url) {
  return url.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
}

export function markCurrentPage() {
  const page = new URL(window.location.href);

  document.querySelectorAll("[data-site-nav] a[href]").forEach((link) => {
    const href = link.getAttribute("href").trim();
    let destination;

    try {
      destination = new URL(link.href);
    } catch {
      return;
    }

    if (
      href && !href.includes("#") &&
      destination.origin === page.origin &&
      pagePath(destination) === pagePath(page)
    ) {
      link.setAttribute("aria-current", "page");
    } else if (link.getAttribute("aria-current") === "page") {
      link.removeAttribute("aria-current");
    }
  });
}

function setupMobileMenu(header) {
  const toggle = header.querySelector("[data-menu-toggle]");
  const menu = document.getElementById(toggle?.getAttribute("aria-controls") ?? "");

  if (!toggle || !(menu instanceof HTMLDialogElement) || !menu.matches("[data-mobile-menu]")) {
    return;
  }

  const fallbackNav = header.querySelector("[data-site-nav]");
  const closeButton = menu.querySelector("[data-dialog-close]");

  if (!fallbackNav || !closeButton || typeof menu.showModal !== "function") {
    return;
  }

  const focusDesktopLink = () => {
    const link = fallbackNav.querySelector('[aria-current="page"]') ?? fallbackNav.querySelector("a[href]");
    link?.focus();
  };

  header.setAttribute("data-menu-ready", "");
  header.toggleAttribute("data-menu-mobile", !desktop.matches);
  toggle.hidden = false;
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-haspopup", "dialog");

  toggle.addEventListener("click", () => {
    if (!desktop.matches && !menu.open) {
      toggle.focus({ preventScroll: true });
      menu.showModal();
      toggle.setAttribute("aria-expanded", "true");
      closeButton.focus();
    }
  });

  menu.addEventListener("close", () => {
    toggle.setAttribute("aria-expanded", "false");
    if (document.activeElement === document.body || menu.contains(document.activeElement)) {
      if (desktop.matches) {
        focusDesktopLink();
      } else {
        toggle.focus();
      }
    }
  });

  desktop.addEventListener("change", () => {
    const focused = document.activeElement;
    header.toggleAttribute("data-menu-mobile", !desktop.matches);

    if (desktop.matches) {
      if (menu.open) {
        menu.close();
        focusDesktopLink();
      } else if (focused === toggle) {
        focusDesktopLink();
      }
    } else if (fallbackNav.contains(focused)) {
      toggle.focus();
    }
  });
}

function followDialogLink(link, event) {
  const dialog = link?.closest("dialog[open]");

  if (!dialog || (link.target && link.target !== "_self") || link.hasAttribute("download")) {
    return;
  }

  let destination;
  let target;

  try {
    destination = new URL(link.href);
    target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
  } catch {
    return;
  }

  const page = new URL(window.location.href);
  const samePage = destination.origin === page.origin &&
    pagePath(destination) === pagePath(page) && destination.search === page.search;

  if (samePage && target) {
    event.preventDefault();
    dialog.close();
    // Let the browser release the modal's scroll lock before jumping.
    requestAnimationFrame(() => {
      if (page.hash !== destination.hash) window.location.hash = destination.hash;
      if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    });
  } else if (dialog.matches("[data-mobile-menu]")) {
    dialog.close();
  }
}

function setupDialogs() {
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || event.defaultPrevented) {
      return;
    }

    const closeButton = event.target.closest("[data-dialog-close]");
    const openButton = event.target.closest("[data-dialog-open]");

    if (closeButton) {
      const dialog = closeButton.closest("dialog[open]");
      if (dialog) {
        event.preventDefault();
        dialog.close();
      }
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
      return;
    }

    if (!openButton) {
      followDialogLink(event.target.closest("a[href]"), event);
      return;
    }

    const dialog = document.getElementById(openButton.dataset.dialogOpen);

    if (dialog instanceof HTMLDialogElement && typeof dialog.showModal === "function" && !dialog.open) {
      event.preventDefault();
      // Safari does not always focus a button when it is clicked.
      openButton.focus({ preventScroll: true });
      dialog.showModal();
    }
  });
}

markCurrentPage();
document.querySelectorAll("[data-navigation]").forEach(setupMobileMenu);
setupDialogs();
