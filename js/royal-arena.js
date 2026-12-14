import { fetchRows } from "./supabase.js";

const connection = {
  url: "https://kgqgbjenamizthvgnshp.supabase.co/",
  publishableKey: "sb_publishable_anWDUEy5-kgtpvRSF87eSw_XMRVEWLc"
};

const kalender = document.querySelector("#kalender");
const kalenderKrop = kalender.querySelector("tbody");
const kalenderStatus = document.querySelector("#kalender-status");

function visKalender(aar, maaned, datoerIMaaneden) {
  const foersteDato = new Date(aar, maaned, 1);
  const antalDage = new Date(aar, maaned + 1, 0).getDate();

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
    const harKoncertmenu = datoerIMaaneden?.has(dato);

    datoKnap.type = "button";
    datoKnap.classList.add("kalender-dato");
    datoKnap.textContent = dato;
    datoKnap.setAttribute("aria-label", datoTekst);
    datoKnap.setAttribute("aria-pressed", "false");

    if (harKoncertmenu) {
      celle.classList.add("marked-day");
      datoKnap.setAttribute("aria-label", datoTekst + ", koncertmenu");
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
        kalenderStatus.textContent = "Koncertmenu den " + datoTekst + ".";
      } else if (datoerIMaaneden) {
        kalenderStatus.textContent = "Ingen koncertmenu offentliggjort den " + datoTekst + ".";
      }
    });

    celle.append(datoKnap);
  }

}

function maanedsStart(aar, maaned) {
  return aar + "-" + String(maaned + 1).padStart(2, "0") + "-01";
}

async function hentKoncertdage() {
  const datoDele = new Intl.DateTimeFormat("da-DK", {
    timeZone: "Europe/Copenhagen",
    year: "numeric",
    month: "numeric"
  }).formatToParts(new Date());
  const aar = Number(datoDele.find(del => del.type === "year").value);
  const maaned = Number(datoDele.find(del => del.type === "month").value) - 1;
  const start = maanedsStart(aar, maaned);
  const slut = maanedsStart(aar + Number(maaned === 11), (maaned + 1) % 12);

  kalenderStatus.textContent = "Henter koncertdatoer …";

  try {
    const datoer = await fetchRows({
      ...connection,
      table: "concert_dates",
      select: "concert_date",
      params: {
        menu_id: "eq.koncertmenu",
        is_example: "eq.false",
        and: "(concert_date.gte." + start + ",concert_date.lt." + slut + ")",
        order: "concert_date"
      }
    });
    const dage = new Set(datoer.map(dato => Number(dato.concert_date.slice(-2))));
    visKalender(aar, maaned, dage);
    kalenderStatus.textContent = dage.size
      ? "Vælg en dato for at se, om der er offentliggjort en koncertmenu."
      : "Der er endnu ingen offentliggjorte koncertmenudatoer i denne måned.";
  } catch {
    visKalender(aar, maaned);
    kalenderStatus.textContent = "Koncertdatoerne kunne ikke hentes. Prøv at genindlæse siden.";
  }
}

hentKoncertdage();

// Burgermenu
const menuKnap = document.querySelector("#menu-knap");
const hovedmenu = document.querySelector("#hovedmenu");

document.body.classList.add("menu-klar");
menuKnap.hidden = false;

menuKnap.addEventListener("click", () => {
  const menuErAaben = hovedmenu.classList.toggle("menu-aaben");
  menuKnap.setAttribute("aria-expanded", String(menuErAaben));
});
