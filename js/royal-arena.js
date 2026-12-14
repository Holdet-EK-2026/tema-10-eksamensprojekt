import { fetchRows } from "./supabase.js";

const connection = {
  url: "https://kgqgbjenamizthvgnshp.supabase.co/",
  publishableKey: "sb_publishable_anWDUEy5-kgtpvRSF87eSw_XMRVEWLc"
};

const kalender = document.querySelector("#kalender");
const kalenderStatus = document.querySelector("#kalender-status");
const valg = document.querySelector("#kalender-valg");
const booking = document.querySelector(".kalender-booking");
const forrige = document.querySelector("#forrige-maaned");
const naeste = document.querySelector("#naeste-maaned");

const iDag = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Copenhagen" }).format(new Date());
const aktuelMaaned = new Date(iDag.slice(0, 7) + "-01T00:00:00Z");
let maaned = aktuelMaaned;
let senesteForespoergsel = 0;

const maanedsformat = new Intl.DateTimeFormat("da-DK", {
  month: "long", year: "numeric", timeZone: "UTC"
});
const datoformat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
});

function flytMaaned(dato, antal) {
  return new Date(Date.UTC(dato.getUTCFullYear(), dato.getUTCMonth() + antal, 1));
}

function visDato(dato, koncerter, harMenu, menuTilgaengelig) {
  const overskrift = document.createElement("h3");
  overskrift.textContent = datoformat.format(new Date(dato + "T00:00:00Z"));
  const menuStatus = document.createElement("p");
  menuStatus.textContent = harMenu ? "Bekræftet koncertmenu hos Kinzo." :
    menuTilgaengelig ? "Ingen bekræftet koncertmenu hos Kinzo på denne dato." :
    "Kinzos koncertmenudatoer kunne ikke hentes.";
  valg.replaceChildren(overskrift, menuStatus);
  booking.textContent = harMenu ? "Book bord til koncertmenu" : "Book almindeligt bord";

  if (koncerter.length) {
    const liste = document.createElement("ul");
    for (const koncert of koncerter) {
      const punkt = document.createElement("li");
      punkt.textContent = koncert.name +
        (koncert.concert_time ? " kl. " + koncert.concert_time.slice(0, 5) : "");
      liste.append(punkt);
    }
    overskrift.after(liste);
  }
}

function visKalender(koncerter = [], menudatoer = [], menuTilgaengelig = false) {
  const start = maaned.toISOString().slice(0, 7);
  const tommeFelter = (maaned.getUTCDay() + 6) % 7;
  const sidsteDag = new Date(flytMaaned(maaned, 1).getTime() - 86400000).getUTCDate();
  const felter = Math.ceil((tommeFelter + sidsteDag) / 7) * 7;
  kalender.querySelector("#kalender-maaned").textContent = maanedsformat.format(maaned);
  kalender.tBodies[0].replaceChildren();
  let uge;
  let valgtKnap;

  for (let felt = 0; felt < felter; felt++) {
    if (felt % 7 === 0) uge = kalender.tBodies[0].insertRow();
    const celle = uge.insertCell();
    const dag = felt - tommeFelter + 1;
    if (dag < 1 || dag > sidsteDag) continue;

    const dato = start + "-" + String(dag).padStart(2, "0");
    const dagensKoncerter = koncerter.filter(koncert => koncert.concert_date === dato);
    const harMenu = menudatoer.some(menu => menu.concert_date === dato);
    celle.textContent = dag;
    if (!dagensKoncerter.length && !harMenu) continue;

    const knap = document.createElement("button");
    knap.type = "button";
    knap.className = "kalender-dato";
    knap.textContent = dag;
    knap.setAttribute("aria-pressed", "false");
    const etiketter = [dagensKoncerter.length ? "Koncert" : "", harMenu ? "Menu" : ""].filter(Boolean);
    knap.setAttribute("aria-label", [datoformat.format(new Date(dato + "T00:00:00Z")), ...etiketter].join(", "));
    const etiket = document.createElement("small");
    etiket.textContent = etiketter.join(" · ");
    knap.append(etiket);
    celle.classList.add("marked-day");
    celle.classList.toggle("menu-day", harMenu);
    celle.replaceChildren(knap);

    knap.addEventListener("click", () => {
      valgtKnap?.setAttribute("aria-pressed", "false");
      valgtKnap = knap;
      knap.setAttribute("aria-pressed", "true");
      visDato(dato, dagensKoncerter, harMenu, menuTilgaengelig);
    });
  }
}

async function hentMaaned() {
  const forespoergsel = ++senesteForespoergsel;
  const start = maaned.toISOString().slice(0, 10);
  const slut = flytMaaned(maaned, 1).toISOString().slice(0, 10);
  const interval = "(concert_date.gte." + (start < iDag ? iDag : start) + ",concert_date.lt." + slut + ")";
  forrige.setAttribute("aria-disabled", String(maaned.getTime() === aktuelMaaned.getTime()));
  valg.replaceChildren();
  booking.textContent = "Book almindeligt bord";
  visKalender();
  kalender.setAttribute("aria-busy", "true");
  kalenderStatus.textContent = "Henter " + maanedsformat.format(maaned) + " …";

  const [koncerter, menuer] = await Promise.allSettled([
    fetchRows({
      ...connection,
      table: "royal_arena_concerts",
      select: "concert_date,concert_time,name",
      params: { and: interval, order: "concert_date,concert_time,name" }
    }),
    fetchRows({
      ...connection,
      table: "concert_dates",
      select: "concert_date",
      params: { and: interval, menu_id: "eq.koncertmenu", is_example: "eq.false" }
    })
  ]);

  if (forespoergsel !== senesteForespoergsel) return;
  const koncertdata = koncerter.status === "fulfilled" ? koncerter.value : [];
  const menudata = menuer.status === "fulfilled" ? menuer.value : [];
  visKalender(koncertdata, menudata, menuer.status === "fulfilled");
  kalender.setAttribute("aria-busy", "false");

  const beskeder = [];
  if (koncerter.status === "rejected") beskeder.push("Koncertdatoer kunne ikke hentes.");
  if (menuer.status === "rejected") beskeder.push("Koncertmenudatoer kunne ikke hentes.");
  if (koncertdata.length || menudata.length) beskeder.push("Vælg en markeret dato.");
  if (!beskeder.length) beskeder.push("Der er ingen koncerter eller bekræftede menudage registreret her i denne måned.");
  kalenderStatus.textContent = maanedsformat.format(maaned) + ". " + beskeder.join(" ");
}

forrige.addEventListener("click", () => {
  if (maaned > aktuelMaaned) {
    maaned = flytMaaned(maaned, -1);
    hentMaaned();
  }
});
naeste.addEventListener("click", () => {
  maaned = flytMaaned(maaned, 1);
  hentMaaned();
});

hentMaaned();
