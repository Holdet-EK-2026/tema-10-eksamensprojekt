import { fetchRows } from "./supabase.js";

// Kun mobil bruger foldbare kategorier. Bevar de åbne valg ved skift af bredde.
export function setupCategories(container) {
  const wide = window.matchMedia("(min-width: 48rem)");
  const categories = [...container.querySelectorAll("details.accordion")].map((details, index) => {
    details.open = index === 0;
    const section = document.createElement("section");
    section.id = details.id;
    const summary = details.querySelector("summary");
    const title = summary.querySelector("h3");
    const content = [...details.children].filter(child => child !== summary);

    return function updateCategory() {
      if (wide.matches) {
        section.append(title, ...content);
        details.replaceWith(section);
      } else {
        summary.append(title);
        details.append(...content);
        section.replaceWith(details);
      }
    };
  });

  function updateLayout() {
    categories.forEach(update => update());
  }

  updateLayout();
  wide.addEventListener("change", updateLayout);
}

const connection = {
  url: "https://kgqgbjenamizthvgnshp.supabase.co/",
  publishableKey: "sb_publishable_anWDUEy5-kgtpvRSF87eSw_XMRVEWLc"
};

const formatPrice = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });
const spiceLabels = ["Mild", "Medium", "Stærk"];
const template = document.querySelector("#food-item-template");

function priceInKroner(price) {
  return formatPrice.format(price) + " kr.";
}

function renderItem(item) {
  const row = template.content.firstElementChild.cloneNode(true);
  const name = row.querySelector("[data-item-name]");
  name.textContent = item.name;

  const label = spiceLabels[item.spice_level - 1];
  if (label) {
    const spice = document.createElement("span");
    spice.className = "item-spice";
    spice.setAttribute("role", "img");
    spice.setAttribute("aria-label", "Styrke: " + label);
    spice.textContent = "🌶️".repeat(item.spice_level);
    name.after(" ", spice);
  }

  const description = row.querySelector("[data-item-description]");
  description.textContent = item.description ?? "";
  description.hidden = !item.description;

  const diet = row.querySelector("[data-item-diet]");
  diet.textContent = item.dietary_label ?? "";
  diet.hidden = !item.dietary_label;

  const price = row.querySelector(".menu-item__price");
  price.hidden = item.price_dkk == null;
  if (!price.hidden) price.textContent = priceInKroner(item.price_dkk);

  return row;
}

async function loadFood(categories) {
  const status = document.querySelector("[data-food-status]");

  try {
    const rows = await fetchRows({
      ...connection,
      table: "menu_categories",
      select: "id,name,menu_items(name,description,price_dkk,dietary_label,spice_level)",
      params: {
        section: "in.(food,drinks)",
        is_published: "eq.true",
        order: "section,sort_order",
        "menu_items.order": "sort_order"
      }
    });

    for (const container of categories.querySelectorAll("[data-food-category]")) {
      const row = rows.find(category => category.id === container.dataset.foodCategory);
      if (row?.menu_items.length) {
        const list = document.createElement("ul");
        list.className = "food-items";
        list.setAttribute("role", "list");
        list.append(...row.menu_items.map(renderItem));
        container.append(list);
      } else {
        const message = document.createElement("p");
        message.textContent = "Der er ingen varer i denne kategori lige nu.";
        container.append(message);
      }
    }

    status.textContent = rows.some(category => category.menu_items.length)
      ? "" : "Der er ingen publicerede retter eller drikkevarer lige nu.";
  } catch {
    status.textContent = "Menukortet kunne ikke indlæses. Prøv at genindlæse siden.";
  } finally {
    setupCategories(categories);
  }
}

async function loadSpecialMenu(container) {
  const status = container.querySelector("[role='status']");

  try {
    const [menu] = await fetchRows({
      ...connection,
      table: "special_menus",
      select: "description,price_dkk,price_note,allergen_note,special_menu_courses(variant,name,description)",
      params: {
        id: "eq." + container.dataset.specialMenu,
        is_published: "eq.true",
        "special_menu_courses.order": "sort_order"
      }
    });

    if (!menu) {
      status.textContent = "Menuen er ikke tilgængelig lige nu.";
      return;
    }

    status.remove();
    const price = menu.price_dkk == null ? "" : priceInKroner(menu.price_dkk);
    const priceLine = [price, menu.price_note].filter(Boolean).join(" · ");

    for (const text of [menu.description, priceLine, menu.allergen_note].filter(Boolean)) {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      container.append(paragraph);
    }

    const menuSection = container.closest("section");
    const allCourses = menuSection.querySelector("[data-menu-courses]");

    if (allCourses && menu.special_menu_courses.length) {
      allCourses.append(...menu.special_menu_courses.map(renderItem));
      allCourses.hidden = false;
    }

    for (const list of menuSection.querySelectorAll("[data-menu-variant]")) {
      const courses = menu.special_menu_courses.filter(course => course.variant === list.dataset.menuVariant);
      list.append(...courses.map(renderItem));
    }
  } catch {
    status.textContent = "Menuen kunne ikke indlæses. Prøv at genindlæse siden.";
  }
}

const categories = document.querySelector(".food-categories");
if (categories) loadFood(categories);

document.querySelectorAll("[data-special-menu]").forEach(loadSpecialMenu);
