// spilstyring.js: controlleren. Den binder model, views og server sammen.
// Klienten ændrer aldrig spillet selv. Den sender kun det, spilleren gør.
import * as model from '../model/spilstatus.js';
import * as server from '../socketClient.js';
import { visLobby, visRumkode, visLobbyFejl } from '../view/lobbyvisning.js';
import { tegnBraet } from '../view/braetvisning.js';
import { tegnTastatur } from '../view/tastaturvisning.js';
import { visSpilskaerm, tegnStatus, opdaterTimere, visBesked, visSejr } from '../view/statusvisning.js';
import { spilTastLyd, spilSletLyd, spilKlikLyd, spilSejrMelodi, spilTabMelodi } from '../musik.js';

let appElement = null;
let skaerm = '';          // 'lobby', 'spil' eller 'sejr'
let mitNavn = '';
let mitRumkode = null;    // det rum, jeg er i lige nu
let lyttereKlar = false;

// ---------- Gem rummet, så man kan komme tilbage efter genindlæsning ----------

function gemRum(navn, rumkode) {
  sessionStorage.setItem('ordbaskeren', JSON.stringify({ navn: navn, rumkode: rumkode }));
}

function hentGemtRum() {
  const tekst = sessionStorage.getItem('ordbaskeren');
  if (tekst === null) {
    return null;
  }
  return JSON.parse(tekst);
}

function sletGemtRum() {
  sessionStorage.removeItem('ordbaskeren');
}

// ---------- Start ----------

// Starter appen med lobbyen
export function startSpil(app) {
  appElement = app;
  startLyttere();
  visLobbySkaerm();
}

// Viser spilskærmen direkte med en bestemt status (bruges til test med #spil)
export function visSpil(app, status, nummer) {
  appElement = app;
  startLyttere();
  model.gemStatus(status);
  model.gemMitNummer(nummer);
  mitRumkode = status.rumkode;
  tegnSpil();
}

// Sætter lyttere på serveren, tastaturet og timeren (kun én gang)
function startLyttere() {
  if (lyttereKlar) {
    return;
  }
  lyttereKlar = true;

  server.naarForbundet(forbundet);
  server.naarRumKlar(rumKlar);
  server.naarSpilstatus(nyStatus);
  server.naarFejl(fejlFraServer);

  document.addEventListener('keydown', tastTrykket);
  setInterval(function () {
    if (skaerm === 'spil') {
      opdaterTimere(Date.now());
    }
  }, 250);
}

// ---------- Skærme ----------

function visLobbySkaerm() {
  skaerm = 'lobby';
  visLobby(appElement, opretRum, joinRum);
}

function tegnSpil() {
  if (skaerm !== 'spil') {
    skaerm = 'spil';
    visSpilskaerm(appElement);
  }
  const status = model.hentStatus();
  tegnStatus(status, model.hentMitNummer());
  tegnBraetIgen();
  tegnTastatur(document.getElementById('tastatur'), model.tastFarver(), tast);
}

function tegnBraetIgen() {
  tegnBraet(document.getElementById('braet'), model.hentStatus(), model.hentSkrevet(), model.hentMitNummer());
}

// Sejrsskærmen tegnes igen, når nogen trykker REMATCH.
// Melodien og den faldende krone kommer kun første gang.
function visSejrSkaerm() {
  const foersteGang = skaerm !== 'sejr';
  skaerm = 'sejr';
  const status = model.hentStatus();
  visSejr(appElement, status, model.hentMitNummer(), rematch, forladRum, foersteGang);

  if (foersteGang) {
    if (status.resultat.vinder === model.hentMitNummer()) {
      spilSejrMelodi();
    } else {
      spilTabMelodi();   // tabt eller uafgjort
    }
  }
}

// ---------- Det spilleren gør i lobbyen og på sejrsskærmen ----------

function opretRum(navn) {
  mitNavn = navn;
  server.sendOpretRum(navn);
}

function joinRum(navn, rumkode) {
  mitNavn = navn;
  server.sendJoinRum(navn, rumkode);
}

// Serveren starter et nyt spil i samme rum, når begge har trykket
function rematch() {
  server.sendRematch();
}

function forladRum() {
  server.sendForladRum();
  mitRumkode = null;
  model.gemStatus(null);
  sletGemtRum();
  visLobbySkaerm();
}

// ---------- Det serveren sender ----------

// Vi har forbindelse. Var vi i et rum før, så prøv at komme ind igen.
function forbundet() {
  const gemt = hentGemtRum();
  if (gemt !== null) {
    mitNavn = gemt.navn;
    server.sendJoinRum(gemt.navn, gemt.rumkode);
  }
}

// rumKlar (rumkode, spillernummer)
function rumKlar(rumkode, nummer) {
  mitRumkode = rumkode;
  model.gemMitNummer(nummer);
  gemRum(mitNavn, rumkode);
  if (skaerm === 'lobby') {
    visRumkode(rumkode);
  }
}

// spilstatus (hele gamestate)
function nyStatus(status) {
  // status fra et gammelt rum ignoreres
  if (status.rumkode !== mitRumkode) {
    return;
  }

  // er der kommet et nyt gæt? Så start forfra med at skrive
  const gammel = model.hentStatus();
  if (gammel === null || gammel.gaet.length !== status.gaet.length) {
    model.nulstilSkrevet();
  }
  model.gemStatus(status);

  if (status.status === 'venter') {
    if (skaerm !== 'lobby') {
      visLobbySkaerm();
    }
    visRumkode(status.rumkode);
  } else if (status.status === 'spiller') {
    tegnSpil();
  } else if (status.status === 'slut') {
    visSejrSkaerm();
  }
}

// fejl (kort besked)
function fejlFraServer(besked) {
  if (skaerm === 'lobby') {
    visLobbyFejl(besked);
    // kunne vi ikke komme tilbage i det gemte rum, så glem det
    if (mitRumkode === null) {
      sletGemtRum();
    }
  } else {
    visBesked(besked);
  }
}

// ---------- Tastatur ----------

// Et tryk på det rigtige tastatur
function tastTrykket(event) {
  if (skaerm !== 'spil' || event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    tast('ENTER');
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    tast('SLET');
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    tast(event.key.toLowerCase());
  }
}

// Et tryk på en tast (rigtigt tastatur eller skærmtastatur)
function tast(vaerdi) {
  if (!model.erMinTur()) {
    return;
  }
  if (vaerdi === 'ENTER') {
    spilKlikLyd();
    sendGaet();
    return;
  }
  if (vaerdi === 'SLET') {
    spilSletLyd();
    model.fjernBogstav();
  } else {
    spilTastLyd();
    model.tilfoejBogstav(vaerdi);
  }
  tegnBraetIgen();
}

function sendGaet() {
  const ord = model.hentSkrevet();
  const status = model.hentStatus();
  if (ord.length < status.antalBogstaver) {
    visBesked('FOR FÅ BOGSTAVER');
    return;
  }
  // serveren tjekker ordet og sender ny spilstatus (eller en fejl)
  server.sendGaet(ord);
}
