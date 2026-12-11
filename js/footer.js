import { fetchRows } from "./supabase.js";

const initializedFooters = new WeakSet();

function updateField(element, value) {
  if ((typeof value !== "string" && typeof value !== "number") || !String(value).trim()) {
    return false;
  }

  const text = String(value).trim();
  const linkType = element.dataset.footerLink;

  if (linkType && element instanceof HTMLAnchorElement) {
    if (linkType === "tel" && /^\+?[\d\s().-]*\d[\d\s().-]*$/.test(text)) {
      element.href = "tel:" + text.replace(/[^+\d]/g, "");
    } else if (linkType === "mailto" && /^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text)) {
      const [localPart, domain] = text.split("@");
      element.href = "mailto:" + encodeURIComponent(localPart) + "@" + domain;
    } else {
      return false;
    }
  }

  element.textContent = text;
  return true;
}

// The page supplies the column mapping once the project's schema is verified.
export function initFooter(config, footer = document.querySelector("[data-site-footer]")) {
  if (!footer || !config || initializedFooters.has(footer)) {
    return;
  }

  const { url, publishableKey, table, columns = {}, filters = {} } = config;
  const fields = [...footer.querySelectorAll("[data-footer-field]")].filter(
    (field) => Object.hasOwn(columns, field.dataset.footerField)
      && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(columns[field.dataset.footerField]),
  );

  if (!url || !publishableKey || !table || !fields.length) {
    return;
  }

  initializedFooters.add(footer);
  const select = [...new Set(fields.map((field) => columns[field.dataset.footerField]))].join(",");
  const content = footer.querySelector("[data-footer-content]");
  const status = footer.querySelector("[data-footer-status]");
  const retry = footer.querySelector("[data-footer-retry]");
  let loading = false;
  let canRetry = false;

  async function load() {
    if (loading) {
      return;
    }

    loading = true;
    if (retry) retry.setAttribute("aria-disabled", "true");
    if (status) status.textContent = "Henter aktuelle oplysninger …";
    content?.setAttribute("aria-busy", "true");

    try {
      const [row] = await fetchRows({ url, publishableKey, table, select, params: { ...filters, limit: 1 } });
      const updated = row ? fields.map((field) => updateField(field, row[columns[field.dataset.footerField]])) : [];
      const message = updated.length > 0 && updated.every(Boolean)
        ? "Oplysningerne er opdateret."
        : "Nogle aktuelle oplysninger mangler. De tilgængelige oplysninger vises.";

      canRetry = false;
      if (retry && retry !== document.activeElement) retry.hidden = true;
      if (status) status.textContent = message;
    } catch {
      canRetry = true;
      if (status) status.textContent = "Aktuelle oplysninger kunne ikke hentes. De viste oplysninger er stadig tilgængelige.";
      if (retry) retry.hidden = false;
    } finally {
      loading = false;
      if (retry) retry.removeAttribute("aria-disabled");
      content?.removeAttribute("aria-busy");
    }
  }

  retry?.addEventListener("click", () => {
    if (canRetry) load();
  });
  retry?.addEventListener("blur", () => {
    if (!loading && !canRetry) retry.hidden = true;
  });
  return load();
}
