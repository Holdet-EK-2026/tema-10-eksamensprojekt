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

setupCategories(document.querySelector(".food-categories"));
