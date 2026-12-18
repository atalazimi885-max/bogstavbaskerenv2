// server/game/rumstyring.js: holder styr på alle rum og spillerne i dem
const spilregler = require('./spilregler');

const alleRum = {};                  // rumkode -> rum
const TOM_RUM_SLETTES = 60 * 1000;   // et rum uden nogen online slettes efter 1 minut

// Laver en ny rumkode på 4 tegn, fx "K7QD" (uden 0/O og 1/I, de ligner hinanden)
function lavRumkode() {
  const tegn = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let kode = '';
  for (let i = 0; i < 4; i++) {
    const tal = Math.floor(Math.random() * tegn.length);
    kode = kode + tegn[tal];
  }
  // findes koden allerede, så prøv igen
  if (alleRum[kode]) {
    return lavRumkode();
  }
  return kode;
}

// Laver en ny spiller
function lavSpiller(navn, nummer, socketId) {
  return {
    navn: navn,
    nummer: nummer,
    online: true,
    socketId: socketId,      // kun på serveren
    offlineSlutter: null     // kun på serveren
  };
}

// Opretter et rum med spiller 1
function opretRum(navn, socketId) {
  const rum = {
    rumkode: lavRumkode(),
    hemmeligtOrd: null,      // sendes ALDRIG til klienten
    status: 'venter',
    spillere: [lavSpiller(navn, 1, socketId)],
    gaet: [],
    tur: 1,
    starter: 1,              // hvem der gætter først (skifter ved rematch)
    turSlutter: null,
    resultat: null,
    rematch: [],             // de spillere, der har trykket REMATCH
    tomSiden: null
  };
  alleRum[rum.rumkode] = rum;
  return rum;
}

function findRum(rumkode) {
  if (alleRum[rumkode]) {
    return alleRum[rumkode];
  }
  return null;
}

// Er to navne ens? Store og små bogstaver er ligegyldige ("Oliver" = "oliver")
function sammeNavn(navn1, navn2) {
  return navn1.toLowerCase() === navn2.toLowerCase();
}

// En spiller kommer tilbage på sin gamle plads
function genforbind(rum, spiller, socketId) {
  spiller.socketId = socketId;
  spilregler.markerOnline(rum, spiller);
  return { rum: rum, nummer: spiller.nummer };
}

// Joiner et rum. Giver { rum, nummer } eller { fejl }.
function joinRum(rumkode, navn, socketId) {
  const rum = findRum(rumkode);
  if (rum === null) {
    return { fejl: 'RUMMET FINDES IKKE' };
  }
  const rummetErFuldt = rum.spillere.length === 2;

  // 1. kommer en spiller tilbage med samme navn?
  for (let i = 0; i < rum.spillere.length; i++) {
    const spiller = rum.spillere[i];
    if (sammeNavn(spiller.navn, navn) && (rummetErFuldt || !spiller.online)) {
      return genforbind(rum, spiller, socketId);
    }
  }

  // 2. rummet er fuldt, men en spiller er offline: så får man den plads
  if (rummetErFuldt) {
    for (let i = 0; i < rum.spillere.length; i++) {
      const spiller = rum.spillere[i];
      if (!spiller.online) {
        return genforbind(rum, spiller, socketId);
      }
    }
    return { fejl: 'RUMMET ER FULDT' };
  }

  if (sammeNavn(rum.spillere[0].navn, navn)) {
    return { fejl: 'NAVNET ER TAGET' };
  }

  // ny spiller 2: så starter spillet
  rum.spillere.push(lavSpiller(navn, 2, socketId));
  spilregler.startSpil(rum);
  return { rum: rum, nummer: 2 };
}

// En socket forlod rummet (lukkede siden, mistede net osv.)
// Giver true, hvis spilleren blev markeret offline.
function spillerForsvandt(rum, socketId) {
  for (let i = 0; i < rum.spillere.length; i++) {
    const spiller = rum.spillere[i];
    // tjek socketId: en gammel forbindelse må ikke gøre en ny spiller offline
    if (spiller.socketId === socketId && spiller.online) {
      spilregler.markerOffline(rum, spiller);
      return true;
    }
  }
  return false;
}

// Laver den gamestate, der sendes til klienterne (UDEN det skjulte ord)
function lavStatus(rum) {
  const spillere = [];
  for (let i = 0; i < rum.spillere.length; i++) {
    const spiller = rum.spillere[i];
    spillere.push({ navn: spiller.navn, nummer: spiller.nummer, online: spiller.online });
  }

  let antalBogstaver = 0;
  if (rum.hemmeligtOrd !== null) {
    antalBogstaver = rum.hemmeligtOrd.length;
  }

  return {
    rumkode: rum.rumkode,
    status: rum.status,
    spillere: spillere,
    antalBogstaver: antalBogstaver,
    gaet: rum.gaet,
    tur: rum.tur,
    starter: rum.starter,
    turSlutter: rum.turSlutter,
    offlineSlutter: spilregler.foersteOfflineSlutter(rum),
    resultat: rum.resultat,     // ordet er kun med, når spillet er slut
    rematch: rum.rematch
  };
}

// Er der nogen online i rummet?
function nogenOnline(rum) {
  for (let i = 0; i < rum.spillere.length; i++) {
    if (rum.spillere[i].online) {
      return true;
    }
  }
  return false;
}

// Kaldes hvert sekund: tjekker timere og sletter tomme rum.
// sendStatus(rum) kaldes, når et rum er ændret.
function tjekAlleRum(nu, sendStatus) {
  const koder = Object.keys(alleRum);
  for (let i = 0; i < koder.length; i++) {
    const rum = alleRum[koder[i]];

    if (spilregler.tjekTider(rum, nu)) {
      sendStatus(rum);
    }

    // slet rum, hvor ingen har været online i et minut
    if (nogenOnline(rum)) {
      rum.tomSiden = null;
    } else if (rum.tomSiden === null) {
      rum.tomSiden = nu;
    } else if (nu - rum.tomSiden > TOM_RUM_SLETTES) {
      delete alleRum[koder[i]];
    }
  }
}

module.exports = { opretRum, findRum, joinRum, spillerForsvandt, lavStatus, tjekAlleRum };
