// År og måned står som ÅÅÅÅ-MM. Tallene er eksempeldatoer.
const koncertdage = {
  "2026-12": [4, 10, 16, 20, 29]
};

const kalender = document.querySelector("#kalender");
const kalenderKrop = kalender.querySelector("tbody");
const kalenderStatus = document.querySelector("#kalender-status");

const kalenderMaaned = document.querySelector("#kalender-maaned");
const forrigeMaaned = document.querySelector("#forrige-maaned");
const naesteMaaned = document.querySelector("#naeste-maaned");
const startDato = new Date();
const antalMaaneder = 12;
let maanedsForskydning = 0;

function visKalender() {
  const vistMaaned = new Date(startDato.getFullYear(), startDato.getMonth() + maanedsForskydning, 1);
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
  kalenderMaaned.textContent = maanedsnavn.charAt(0).toUpperCase() + maanedsnavn.slice(1);
  forrigeMaaned.setAttribute("aria-disabled", String(maanedsForskydning === 0));
  naesteMaaned.setAttribute("aria-disabled", String(maanedsForskydning === antalMaaneder - 1));

  // Reservér plads til seks uger, så kalenderen altid har samme højde.
  const antalFelter = 6 * 7;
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

function skiftMaaned(retning) {
  const nyForskydning = maanedsForskydning + retning;
  if (nyForskydning < 0 || nyForskydning >= antalMaaneder) return;

  maanedsForskydning = nyForskydning;
  visKalender();
}

forrigeMaaned.addEventListener("click", () => skiftMaaned(-1));
naesteMaaned.addEventListener("click", () => skiftMaaned(1));

visKalender();
