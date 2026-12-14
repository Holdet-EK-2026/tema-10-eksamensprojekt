import { fetchRows } from "./supabase.js";

const connection = {
  url: "https://kgqgbjenamizthvgnshp.supabase.co/",
  publishableKey: "sb_publishable_anWDUEy5-kgtpvRSF87eSw_XMRVEWLc"
};

const sections = [
  { id: "kinzo-cocktails", title: "Kinzo-cocktails", link: "Kinzo-cocktails", categories: ["cocktails-1"] },
  { id: "klassiske-cocktails", title: "Klassiske cocktails", link: "Klassikere", categories: ["cocktails-2"] },
  { id: "spiritus", title: "Spiritus og varme drikke", link: "Spiritus", categories: ["cocktails-3", "cocktails-4", "cocktails-5", "cocktails-6"] },
  { id: "alkoholfrit", title: "Alkoholfrie drikke", link: "Alkoholfrit", categories: ["cocktails-7", "cocktails-8"] }
];

const menu = document.querySelector("[data-cocktail-menu]");
const nav = document.querySelector("#kategorier");
const status = document.querySelector("[data-cocktail-status]");
const jump = document.querySelector("[data-category-jump]");
const currency = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });

function cloneTemplate(id) {
  return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

function byOrder(first, second) {
  return first.sort_order - second.sort_order;
}

function renderItem(item) {
  const row = cloneTemplate("cocktail-item-template");
  row.querySelector(".cocktail-item__name").textContent = item.name;
  if (item.is_alcohol_free && item.category_id === "cocktails-1") {
    const label = row.querySelector(".cocktail-item__label");
    label.textContent = item.name + " · alkoholfri";
    label.hidden = false;
    const suffix = document.createElement("span");
    suffix.textContent = " · alkoholfri";
    row.querySelector(".cocktail-item__name").append(suffix);
  }
  const price = row.querySelector(".cocktail-item__price");
  price.hidden = item.price_dkk == null;
  if (!price.hidden) {
    price.textContent = currency.format(item.price_dkk) + " kr.";
  }
  const description = row.querySelector(".cocktail-item__description");
  description.textContent = item.description ?? "";
  description.hidden = !item.description;
  return row;
}

function renderCategory(category, items, showHeading) {
  const group = cloneTemplate("cocktail-category-template");
  group.querySelector(".cocktail-category__heading").hidden = !showHeading;
  group.querySelector("h4").textContent = category.name;
  group.querySelector("[data-portion]").textContent = category.portion ?? "";

  const list = group.querySelector("ul");
  list.classList.toggle("cocktail-list--columns", !showHeading);
  list.append(...items.map(renderItem));
  return group;
}

function currentCategoryId() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
}

function markCurrentCategory() {
  const categoryId = currentCategoryId();
  nav.querySelectorAll("a").forEach((link) => {
    if (link.hash.slice(1) === categoryId) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function setStatus(message, busy = false) {
  menu.replaceChildren();
  nav.querySelector("ul").replaceChildren();
  nav.hidden = true;
  jump.hidden = true;
  menu.setAttribute("aria-busy", String(busy));
  status.textContent = message;
  status.hidden = !message;
  status.classList.remove("visually-hidden");
}

async function fetchCocktailMenu() {
  const rows = await fetchRows({
    ...connection,
    table: "menu_categories",
    select: "id,name,note,portion,sort_order,menu_items(category_id,name,description,price_dkk,is_alcohol_free,sort_order)",
    params: {
      section: "eq.cocktails",
      is_published: "eq.true",
      order: "sort_order",
      "menu_items.order": "sort_order"
    }
  });

  return {
    categories: rows,
    items: rows.flatMap(category => category.menu_items)
  };
}
export async function loadCocktailMenu(getRows) {
  setStatus("Indlæser cocktailkortet …", true);

  try {
    const { categories, items } = await getRows();
    const sortedItems = [...items].sort(byOrder);
    const sortedCategories = [...categories].sort(byOrder);

    for (const section of sections) {
      const element = cloneTemplate("cocktail-section-template");
      const groups = element.querySelector(".cocktail-section__groups");
      const showHeading = section.categories.length > 1;
      let sectionNote = "";

      for (const category of sortedCategories) {
        if (!section.categories.includes(category.id)) continue;
        const matchingItems = sortedItems.filter((item) => item.category_id === category.id);
        if (!matchingItems.length) continue;
        sectionNote ||= category.note ?? "";
        groups.append(renderCategory(category, matchingItems, showHeading));
      }

      if (!groups.children.length) continue;
      element.id = section.id;
      element.querySelector("h3").textContent = section.title;
      const notice = element.querySelector(".cocktail-section__notice");
      const note = element.querySelector(".cocktail-note");
      const exampleText = sectionNote.match(/^(Priserne er eksempler|Udvalg og priser er eksempler)\.?/);
      if (exampleText) {
        notice.textContent = exampleText[1];
        notice.hidden = false;
        sectionNote = sectionNote.slice(exampleText[0].length).trim();
        if (!sectionNote && showHeading) {
          note.textContent = notice.textContent;
        }
      }
      note.textContent ||= sectionNote;
      note.hidden = !note.textContent;
      groups.classList.toggle("cocktail-section__groups--columns", showHeading);
      menu.append(element);

      const link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = section.link;
      const navItem = document.createElement("li");
      navItem.append(link);
      nav.querySelector("ul").append(navItem);
    }

    if (!menu.children.length) {
      setStatus("Der er ingen drikkevarer på cocktailkortet lige nu.");
      return;
    }

    menu.setAttribute("aria-busy", "false");
    status.textContent = "Cocktailkortet er klar.";
    status.classList.add("visually-hidden");
    nav.hidden = false;
    jump.hidden = false;
    markCurrentCategory();
    document.getElementById(currentCategoryId())?.scrollIntoView();
  } catch {
    setStatus("Cocktailkortet kunne ikke indlæses. Prøv at genindlæse siden.");
  }
}

if (menu) {
  window.addEventListener("hashchange", markCurrentCategory);
  loadCocktailMenu(fetchCocktailMenu);
}
