const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector("#hovedmenu");
const desktop = window.matchMedia("(min-width: 62rem)");

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Luk menu" : "Menu";
  nav.hidden = !desktop.matches && !open;
}

function updateLayout() {
  const navHadFocus = nav.contains(document.activeElement);
  const buttonHadFocus = document.activeElement === menuButton;
  menuButton.hidden = desktop.matches;
  setMenu(false);

  if (desktop.matches && buttonHadFocus) {
    nav.querySelector("a").focus();
  }
  if (!desktop.matches && navHadFocus) {
    menuButton.focus();
  }
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

desktop.addEventListener("change", updateLayout);
updateLayout();
