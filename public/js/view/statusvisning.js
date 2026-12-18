// statusvisning.js: rammen om spilskærmen, spillerpanelerne, timerne,
// offline-banneret, korte beskeder og sejrsskærmen.
// Navne sættes ALTID med textContent.
import { tegnOrd, tegnMiniBraet } from './braetvisning.js';

const MAKS_GAET = 8;
const TUR_TID = 60 * 1000;
const OFFLINE_TID = 30 * 1000;

// Laver ms om til "01:42"
function formaterTid(ms) {
  let sekunder = Math.ceil(ms / 1000);
  if (sekunder < 0) {
    sekunder = 0;
  }
  const min = Math.floor(sekunder / 60);
  const sek = sekunder % 60;
  return String(min).padStart(2, '0') + ':' + String(sek).padStart(2, '0');
}

// Finder en spiller i status ud fra nummeret
function findSpiller(status, nummer) {
  for (let i = 0; i < status.spillere.length; i++) {
    if (status.spillere[i].nummer === nummer) {
      return status.spillere[i];
    }
  }
  return null;
}

// Hvor mange gæt har en spiller brugt?
function antalBrugt(status, nummer) {
  let antal = 0;
  for (let i = 0; i < status.gaet.length; i++) {
    if (status.gaet[i].spiller === nummer) {
      antal = antal + 1;
    }
  }
  return antal;
}

// Laver de 4 små firkanter, der viser brugte gæt
function lavPips(brugt) {
  let html = '';
  for (let i = 0; i < MAKS_GAET / 2; i++) {
    if (i < brugt) {
      html = html + '<span class="pip brugt"></span>';
    } else {
      html = html + '<span class="pip"></span>';
    }
  }
  return html;
}

// ---------- Spilskærmen ----------

// Tegner rammen. Bagefter fylder de andre views deres egne bokse.
export function visSpilskaerm(app) {
  app.innerHTML = `
    <main class="spil">
      <div class="top-linje pixel">
        <span class="spiller1">1UP</span>
        <span id="top-midt" class="midt"></span>
        <span class="spiller2">2UP</span>
      </div>
      <h1 class="titel">ORDBASKEREN</h1>
      <p id="info-linje" class="undertitel"></p>
      <div id="banner" class="banner-offline pixel" hidden>
        <img class="ikon" src="img/ikon-offline.svg" alt="">
        <span id="banner-tekst"></span>
        <span id="banner-tid">00:30</span>
      </div>

      <div class="spil-midte">
        <section id="panel1" class="spillerpanel spiller1"></section>
        <section id="braet" class="braet"></section>
        <section id="panel2" class="spillerpanel spiller2"></section>
      </div>

      <section id="tastatur" class="tastatur"></section>
    </main>
  `;
}

// Tegner ét spillerpanel
function tegnPanel(panel, spiller, status, mitNummer) {
  const nummer = spiller.nummer;
  const harTur = status.tur === nummer;

  panel.className = 'spillerpanel spiller' + nummer;
  if (!spiller.online) {
    panel.classList.add('offline');
  } else if (harTur) {
    panel.classList.add('aktiv');
  }

  panel.innerHTML = `
    <p class="pixel panel-nummer">SPILLER ${nummer}</p>
    <p class="pixel panel-navn"></p>
    <p class="panel-tekst"></p>
    <div class="timer" hidden>
      <p class="pixel timer-tal">00:00</p>
      <div class="timer-bar"><div class="timer-fyld"></div></div>
      <p class="timer-tekst"></p>
    </div>
    <div class="pips">${lavPips(antalBrugt(status, nummer))}</div>
    <p class="panel-lille">GÆT BRUGT</p>
  `;

  // navnet er skrevet af en spiller: textContent
  let navn = spiller.navn;
  if (nummer === mitNummer) {
    navn = navn + ' (DIG)';
  }
  panel.querySelector('.panel-navn').textContent = navn;

  const tekst = panel.querySelector('.panel-tekst');
  const timer = panel.querySelector('.timer');

  if (!spiller.online) {
    // offline: tid til at komme tilbage
    tekst.textContent = 'OFFLINE';
    timer.hidden = false;
    timer.dataset.slut = status.offlineSlutter;
    timer.dataset.total = OFFLINE_TID;
    timer.querySelector('.timer-tekst').textContent = 'TID TIL AT KOMME TILBAGE';
  } else if (harTur) {
    // har turen: tid til at gætte
    if (nummer === mitNummer) {
      tekst.textContent = 'DIN TUR!';
    } else {
      tekst.textContent = 'GÆTTER...';
    }
    tekst.classList.add('tur');
    timer.hidden = false;
    timer.dataset.slut = status.turSlutter;
    timer.dataset.total = TUR_TID;
    timer.querySelector('.timer-tekst').textContent = 'TID TIL AT GÆTTE (1 MIN)';
  } else {
    tekst.textContent = 'VENTER...';
  }
}

// Tegner toppen, banneret og begge paneler ud fra status
export function tegnStatus(status, mitNummer) {
  // top: hvilket gæt vi er nået til, eller "forbindelse tabt"
  const topMidt = document.getElementById('top-midt');
  const banner = document.getElementById('banner');
  const infoLinje = document.getElementById('info-linje');

  let offlineSpiller = null;
  for (let i = 0; i < status.spillere.length; i++) {
    if (!status.spillere[i].online) {
      offlineSpiller = status.spillere[i];
    }
  }

  if (offlineSpiller !== null) {
    topMidt.textContent = 'FORBINDELSE TABT';
    infoLinje.hidden = true;
    banner.hidden = false;
    banner.dataset.slut = status.offlineSlutter;
    document.getElementById('banner-tekst').textContent =
      'SPILLER ' + offlineSpiller.nummer + ' ER OFFLINE · DU VINDER OM';
  } else {
    let gaetNummer = status.gaet.length + 1;
    if (gaetNummer > MAKS_GAET) {
      gaetNummer = MAKS_GAET;
    }
    topMidt.textContent = 'GÆT ' + gaetNummer + ' / ' + MAKS_GAET;
    infoLinje.hidden = false;
    infoLinje.textContent = 'ORDET HAR ' + status.antalBogstaver + ' BOGSTAVER';
    banner.hidden = true;
  }

  // panelerne
  for (let nummer = 1; nummer <= 2; nummer++) {
    const spiller = findSpiller(status, nummer);
    const panel = document.getElementById('panel' + nummer);
    if (spiller !== null && panel !== null) {
      tegnPanel(panel, spiller, status, mitNummer);
    }
  }

  opdaterTimere(Date.now());
}

// Opdaterer alle nedtællinger. Kaldes flere gange i sekundet.
export function opdaterTimere(nu) {
  const timere = document.querySelectorAll('.timer');
  for (let i = 0; i < timere.length; i++) {
    const timer = timere[i];
    if (timer.hidden) {
      continue;
    }
    const tilbage = Number(timer.dataset.slut) - nu;
    const total = Number(timer.dataset.total);
    let procent = (tilbage / total) * 100;
    if (procent < 0) {
      procent = 0;
    }
    timer.querySelector('.timer-tal').textContent = formaterTid(tilbage);
    timer.querySelector('.timer-fyld').style.width = procent + '%';
  }

  const banner = document.getElementById('banner');
  if (banner !== null && !banner.hidden) {
    const tilbage = Number(banner.dataset.slut) - nu;
    document.getElementById('banner-tid').textContent = formaterTid(tilbage);
  }
}

// Viser en kort besked øverst i 2 sekunder (fx "ORDET FINDES IKKE")
export function visBesked(tekst) {
  const besked = document.createElement('div');
  besked.className = 'besked pixel';
  besked.textContent = tekst;
  document.body.appendChild(besked);
  setTimeout(function () {
    besked.remove();
  }, 2000);
}

// ---------- Sejrsskærmen ----------

// Tekst under overskriften
function aarsagTekst(status) {
  const aarsag = status.resultat.aarsag;
  if (aarsag === 'gaettet') {
    return 'VUNDET PÅ GÆT ' + status.gaet.length + ' AF ' + MAKS_GAET;
  }
  if (aarsag === 'offline') {
    return 'MODSTANDEREN KOM IKKE TILBAGE';
  }
  return 'INGEN RAMTE ORDET';
}

// Et lille panel med navn og antal gæt
function tegnSejrPanel(panel, spiller, status) {
  panel.innerHTML = `
    <p class="pixel panel-nummer">SPILLER ${spiller.nummer}</p>
    <p class="pixel panel-navn"></p>
    <p class="panel-lille">${antalBrugt(status, spiller.nummer)} GÆT BRUGT</p>
  `;
  panel.querySelector('.panel-navn').textContent = spiller.navn;
}

// Sætter tekst på rematch-knappen ud fra, hvem der har trykket
function opsaetRematch(knap, info, status, mitNummer) {
  let modstanderNummer = 1;
  if (mitNummer === 1) {
    modstanderNummer = 2;
  }
  const modstander = findSpiller(status, modstanderNummer);
  const jegVil = status.rematch.includes(mitNummer);
  const modstanderVil = status.rematch.includes(modstanderNummer);

  if (modstander === null || !modstander.online) {
    knap.textContent = 'MODSTANDEREN ER GÅET';
    knap.disabled = true;
  } else if (jegVil) {
    knap.textContent = 'VENTER PÅ MODSTANDER...';
    knap.disabled = true;
  } else if (modstanderVil) {
    info.textContent = 'MODSTANDEREN VIL HAVE REMATCH!';
  }
}

// Sætter en krone oven på vinderens boks. falder = true: den falder ned fra toppen.
function saetKrone(panel, falder) {
  const krone = document.createElement('img');
  krone.src = 'img/ikon-krone.svg';
  krone.alt = '';
  krone.className = 'krone';
  if (falder) {
    krone.classList.add('falder');
  }
  panel.appendChild(krone);
}

// Viser sejrsskærmen. foersteGang = true: kronen falder ned (ellers står den bare)
export function visSejr(app, status, mitNummer, naarRematch, naarForlad, foersteGang) {
  app.innerHTML = `
    <main class="sejr">
      <div class="top-linje pixel">
        <span class="spiller1">1UP</span>
        <span class="midt">GAME OVER</span>
        <span class="spiller2">2UP</span>
      </div>
      <h1 class="sejr-titel pixel">
        <img class="ikon stjerne" src="img/ikon-stjerne.svg" alt="">
        <span id="sejr-tekst"></span>
        <img class="ikon stjerne" src="img/ikon-stjerne.svg" alt="">
      </h1>
      <p id="sejr-aarsag" class="undertitel"></p>
      <p class="pixel sejr-label">ORDET VAR</p>
      <div id="sejr-ord" class="raekke sejr-ord"></div>

      <div class="sejr-midte">
        <section id="sejr-panel1" class="spillerpanel spiller1 sejr-panel"></section>
        <div id="sejr-braet" class="braet mini-braet"></div>
        <section id="sejr-panel2" class="spillerpanel spiller2 sejr-panel"></section>
      </div>

      <p id="rematch-info" class="undertitel rematch-info"></p>
      <div class="sejr-knapper">
        <button id="rematch-knap" class="knap knap-gul" type="button">REMATCH</button>
        <button id="forlad-knap" class="knap knap-cyan" type="button">FORLAD RUM</button>
      </div>
    </main>
  `;

  // overskrift: hvem vandt (navnet med textContent)
  const sejrTekst = document.getElementById('sejr-tekst');
  const vinder = status.resultat.vinder;
  if (vinder === 'uafgjort') {
    sejrTekst.textContent = 'UAFGJORT!';
  } else {
    const spiller = findSpiller(status, vinder);
    sejrTekst.textContent = spiller.navn + ' VINDER!';
    sejrTekst.classList.add('spiller' + vinder);
  }

  document.getElementById('sejr-aarsag').textContent = aarsagTekst(status);
  tegnOrd(document.getElementById('sejr-ord'), status.resultat.ord);
  tegnMiniBraet(document.getElementById('sejr-braet'), status);

  for (let nummer = 1; nummer <= 2; nummer++) {
    const spiller = findSpiller(status, nummer);
    if (spiller !== null) {
      tegnSejrPanel(document.getElementById('sejr-panel' + nummer), spiller, status);
    }
  }

  // kronen på vinderens boks
  if (vinder !== 'uafgjort') {
    saetKrone(document.getElementById('sejr-panel' + vinder), foersteGang);
  }

  const rematchKnap = document.getElementById('rematch-knap');
  opsaetRematch(rematchKnap, document.getElementById('rematch-info'), status, mitNummer);
  rematchKnap.addEventListener('click', naarRematch);
  document.getElementById('forlad-knap').addEventListener('click', naarForlad);
}
