// År og måned står som ÅÅÅÅ-MM. Tallene er eksempeldatoer.
const koncertdage = {
  "2026-12": [4, 10, 16, 20, 29]
};

const kalender = document.querySelector("#kalender");
const kalenderKrop = kalender.querySelector("tbody");
const kalenderStatus = document.querySelector("#kalender-status");

function visKalender() {
  const vistMaaned = new Date();
  const aar = vistMaaned.getFullYear();
  const maaned = vistMaaned.getMonth(); // Januar er 0 i JavaScript.
  const foersteDato = new Date(aar, maaned, 1);
  const antalDage = new Date(aar, maaned + 1, 0).getDate();
  const maanedsNummer = String(maaned + 1).padStart(2, "0");
  const maanedsNoegle = aar + "-" + maanedsNummer;
  const datoerIMaaneden = koncertdage[maanedsNoegle] || [];

  let tommeFelter = foersteDato.getDay() - 1;
  if (tommeFelter === -1) {
    tommeFelter = 6; // Søndag står i sidste kolonne.
  }

  const maanedsnavn = foersteDato.toLocaleDateString("da-DK", {
    month: "long",
    year: "numeric"
  });
  kalender.caption.textContent = maanedsnavn;

  // Rund op til hele uger, så hver række har syv felter.
  const antalUger = Math.ceil((tommeFelter + antalDage) / 7);
  const antalFelter = antalUger * 7;
  kalenderKrop.replaceChildren();
  let uge;
  let valgtDatoKnap;

  for (let felt = 0; felt < antalFelter; felt++) {
    if (felt % 7 === 0) {
      uge = kalenderKrop.insertRow();
    }

    const celle = uge.insertCell();
    const dato = felt - tommeFelter + 1;

    if (dato < 1 || dato > antalDage) {
      continue;
    }

    const datoKnap = document.createElement("button");
    const datoTekst = dato + ". " + maanedsnavn;
    const harKoncertmenu = datoerIMaaneden.includes(dato);

    datoKnap.type = "button";
    datoKnap.classList.add("kalender-dato");
    datoKnap.textContent = dato;
    datoKnap.setAttribute("aria-label", datoTekst);
    datoKnap.setAttribute("aria-pressed", "false");

    if (harKoncertmenu) {
      celle.classList.add("marked-day");
      datoKnap.setAttribute("aria-label", datoTekst + ", koncertmenu i eksemplet");
      const etiket = document.createElement("small");
      etiket.textContent = "Menu";
      datoKnap.append(etiket);
    }

    datoKnap.addEventListener("click", () => {
      if (valgtDatoKnap) {
        valgtDatoKnap.setAttribute("aria-pressed", "false");
      }

      valgtDatoKnap = datoKnap;
      datoKnap.setAttribute("aria-pressed", "true");

      if (harKoncertmenu) {
        kalenderStatus.textContent = "Koncertmenu den " + datoTekst + " i prototypens eksempel.";
      } else {
        kalenderStatus.textContent = "Ingen koncertmenu markeret den " + datoTekst + " i prototypens eksempel.";
      }
    });

    celle.append(datoKnap);
  }

  kalenderStatus.textContent = "Vælg en dato for at se, om den er markeret med koncertmenu.";
}

visKalender();

// Burgermenu
const menuKnap = document.querySelector("#menu-knap");
const hovedmenu = document.querySelector("#hovedmenu");

document.body.classList.add("menu-klar");
menuKnap.hidden = false;

menuKnap.addEventListener("click", () => {
  const menuErAaben = hovedmenu.classList.toggle("menu-aaben");
  menuKnap.setAttribute("aria-expanded", String(menuErAaben));
});
