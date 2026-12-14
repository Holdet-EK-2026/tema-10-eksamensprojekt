import { fetchRows } from "./supabase.js";

// Eventsiden: hent publicerede events og tilhørende program/menu fra Supabase.
// Publishable key er offentlig; RLS beskytter tabellerne.
const project = {
  url: "https://kgqgbjenamizthvgnshp.supabase.co",
  publishableKey: "sb_publishable_anWDUEy5-kgtpvRSF87eSw_XMRVEWLc"
};

const featured = document.querySelector("[data-featured-event]");
const eventList = document.querySelector("[data-event-list]");
const upcomingSection = document.querySelector("[data-events-upcoming]");
const status = document.querySelector("[data-events-status]");
const timeZone = "Europe/Copenhagen";
const dateFormatter = new Intl.DateTimeFormat("da-DK", {
  day: "numeric", month: "long", year: "numeric", timeZone
});
const timeFormatter = new Intl.DateTimeFormat("da-DK", {
  hour: "2-digit", minute: "2-digit", timeZone
});
const currency = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value != null) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function addText(parent, tag, value, className) {
  if (value) parent.append(node(tag, value, className));
}

function todayInCopenhagen() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone
  }).formatToParts(new Date());
  const get = type => parts.find(part => part.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function eventDate(event) {
  return event.event_date
    ? dateFormatter.format(new Date(event.event_date + "T12:00:00Z"))
    : event.schedule_label || "Dato på forespørgsel";
}

function imageFor(event) {
  const image = node("img");
  image.alt = "";
  image.loading = "lazy";
  // Only accept local image paths, never executable or arbitrary external URLs.
  if (/^assets\/images\/kinzo\/[a-zA-Z0-9._-]+\.(webp|png|jpe?g)$/i.test(event.image_path ?? "")) {
    image.src = event.image_path;
  } else {
    image.hidden = true;
  }
  return image;
}

function bookingLink(event) {
  let url;
  try { url = new URL(event.booking_url); } catch { return null; }
  const isBooking = url.origin === "https://booking.quickorder.io" && url.pathname.startsWith("/book/");
  const isContact = url.protocol === "mailto:" && url.pathname.toLowerCase() === "info@kinzo.dk";
  if (!isBooking && !isContact) return null;
  const link = node("a", url.protocol === "mailto:" ? "Spørg om arrangementet" : "Book bord", "button");
  link.href = url.href;
  if (url.protocol === "https:") {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function appendMenu(parent, menu, courses) {
  const section = node("section");
  addText(section, "h3", menu.name);
  if (menu.price_dkk != null) {
    addText(section, "p", `${currency.format(menu.price_dkk)} kr.` + (menu.price_note ? ` · ${menu.price_note}` : ""));
  } else {
    addText(section, "p", menu.price_note);
  }
  addText(section, "p", menu.description);
  addText(section, "p", menu.allergen_note);
  const groups = new Map();
  for (const course of courses.filter(row => row.menu_id === menu.id)) {
    if (!groups.has(course.variant)) groups.set(course.variant, []);
    groups.get(course.variant).push(course);
  }
  for (const [variant, entries] of groups) {
    addText(section, "h4", variant);
    const list = node("ul");
    for (const course of entries) {
      const li = node("li");
      li.append(node("strong", course.name));
      if (course.description) li.append(document.createTextNode(`: ${course.description}`));
      list.append(li);
    }
    section.append(list);
  }
  parent.append(section);
}

function makeDialog(event, data) {
  const dialog = node("dialog", null, "event-dialog");
  const title = node("h2", event.detail_title || event.title);
  title.id = `event-title-${event.id}`;
  dialog.setAttribute("aria-labelledby", title.id);
  const form = node("form");
  form.method = "dialog";
  const close = node("button", "Luk", "button button--compact");
  close.autofocus = true;
  form.append(close);
  dialog.append(form, imageFor(event), title);
  addText(dialog, "p", eventDate(event), "event-label");
  addText(dialog, "p", event.details || event.description);
  const programs = data.programs.filter(row => row.event_id === event.id);
  if (programs.length) {
    const heading = node("h3", "Aftenens program");
    heading.setAttribute("data-event-program", "");
    dialog.append(heading);
    for (const program of programs) {
      const section = node("section");
      const start = timeFormatter.format(new Date(program.starts_at));
      const end = timeFormatter.format(new Date(program.ends_at));
      addText(section, "p", `${start}–${end}`, "event-label");
      addText(section, "h4", program.title);
      addText(section, "p", program.description);
      dialog.append(section);
    }
  }
  for (const menu of data.menus.filter(row => row.event_id === event.id)) {
    appendMenu(dialog, menu, data.courses);
  }
  addText(dialog, "p", event.practical_info);
  const link = bookingLink(event);
  if (link) dialog.append(link);
  return dialog;
}

function dialogButton(event, dialog, featuredButton = false) {
  const button = node("button", featuredButton && dialog.querySelector("[data-event-program]") ? "Se aftenens program" : "Se detaljer", featuredButton ? "button" : undefined);
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", `${button.textContent} – ${event.title}`);
  if (!featuredButton) {
    const icon = node("img");
    icon.src = "assets/icons/event-cirkelpil.svg";
    icon.alt = "";
    icon.width = 44;
    icon.height = 44;
    button.append(icon);
  }
  button.addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("close", () => button.focus());
  return button;
}

function renderCard(event, data) {
  const card = node("article", null, "event-card");
  const dialog = makeDialog(event, data);
  const summary = node("div");
  summary.setAttribute("data-event-summary", "");
  addText(summary, "h3", event.title);
  addText(summary, "p", eventDate(event));
  addText(summary, "p", event.description);
  card.append(imageFor(event), summary);
  card.append(dialogButton(event, dialog), dialog);
  return card;
}

function hideFeatured() {
  featured.hidden = true;
}

function renderFeatured(event, data) {
  if (!event) { hideFeatured(); return; }
  const content = node("div");
  addText(content, "p", "Kommende arrangement", "event-label");
  addText(content, "h2", event.title);
  addText(content, "p", eventDate(event));
  addText(content, "p", event.description);
  const programs = data.programs.filter(row => row.event_id === event.id);
  if (programs.length) addText(content, "h3", "Aftenens program");
  for (const program of programs) {
    const start = timeFormatter.format(new Date(program.starts_at));
    const end = timeFormatter.format(new Date(program.ends_at));
    addText(content, "p", `${start}–${end} · ${program.title}`);
  }
  const dialog = makeDialog(event, data);
  content.append(dialogButton(event, dialog, true), dialog);
  featured.replaceChildren(imageFor(event), content);
  featured.hidden = false;
}

async function initEvents() {
  if (!featured || !eventList) return;
  eventList.replaceChildren();
  eventList.setAttribute("aria-busy", "true");
  hideFeatured();
  try {
    const read = (table, select, params = {}) => fetchRows({ ...project, table, select, params });
    const [events, programs, menus, courses] = await Promise.all([
      read("events", "id,title,detail_title,description,details,practical_info,schedule_label,event_date,image_path,booking_url", { is_published: "eq.true", order: "event_date.asc.nullslast,id.asc" }),
      read("event_programs", "event_id,sort_order,title,description,starts_at,ends_at,menu_id", { order: "event_id.asc,sort_order.asc" }),
      read("special_menus", "id,event_id,name,description,price_dkk,price_note,allergen_note", { event_id: "not.is.null", is_published: "eq.true" }),
      read("special_menu_courses", "menu_id,variant,sort_order,name,description", { order: "menu_id.asc,variant.asc,sort_order.asc" })
    ]);
    const today = todayInCopenhagen();
    const upcoming = events.filter(event => !event.event_date || event.event_date >= today);
    const next = upcoming.find(event => event.event_date);
    const rest = upcoming.filter(event => event.id !== next?.id);
    const data = { programs, menus, courses };
    renderFeatured(next, data);
    eventList.replaceChildren(...rest.map(event => renderCard(event, data)));
    status.textContent = !upcoming.length ? "Der er ingen kommende arrangementer lige nu." : !rest.length ? "Der er ingen øvrige arrangementer lige nu." : "";
    upcomingSection.hidden = !rest.length;
    status.hidden = !status.textContent;
  } catch {
    hideFeatured();
    eventList.replaceChildren();
    status.hidden = false;
    status.textContent = "Arrangementerne kunne ikke indlæses. Prøv at genindlæse siden.";
    upcomingSection.hidden = true;
  } finally {
    eventList.setAttribute("aria-busy", "false");
  }
}

initEvents();
