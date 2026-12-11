const navigation = document.querySelector(".navigation");
const mainMenu = document.querySelector("#hovedmenu");
const menuButton = document.querySelector("#open-menu");
const mobileMenu = document.querySelector("#mobile-menu");
const desktop = window.matchMedia("(min-width: 64rem)");

if (typeof mobileMenu.showModal === "function") {
  navigation.classList.add("has-mobile-menu");
  menuButton.hidden = false;

  menuButton.addEventListener("click", () => {
    // Flyt den samme navigation ind i dialogen, så links kun vedligeholdes ét sted.
    mobileMenu.append(mainMenu);
    mobileMenu.showModal();
  });

  mobileMenu.addEventListener("close", () => {
    navigation.append(mainMenu);
    if (desktop.matches) {
      mainMenu.querySelector('[aria-current="page"]').focus();
    }
  });

  mainMenu.querySelector(".find-link").addEventListener("click", () => {
    if (mobileMenu.open) mobileMenu.close();
  });

  desktop.addEventListener("change", (event) => {
    if (event.matches && mobileMenu.open) {
      mobileMenu.close();
    }
  });
}

const concertLink = document.querySelector("#open-concert-menu");
const concertDialog = document.querySelector("#concert-dialog");

if (typeof concertDialog.showModal === "function") {
  concertLink.setAttribute("aria-haspopup", "dialog");

  concertLink.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    concertDialog.showModal();
  });
}
