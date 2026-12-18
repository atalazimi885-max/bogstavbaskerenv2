// server/game/spilregler.js: reglerne. Farver, tur, timere og vinder.
// Serveren er dommer: kun denne fil ændrer selve spillet.
const ordliste = require('./ordliste');

const TUR_TID = 60 * 1000;       // 1 minut pr. tur
const OFFLINE_TID = 30 * 1000;   // 30 sekunder til at komme tilbage
const MAKS_GAET = 8;             // 8 gæt i alt (4 hver)

// Starter spillet, når spiller 2 er kommet ind (eller ved rematch).
// rum.starter bestemmer, hvem der gætter først.
function startSpil(rum) {
  rum.hemmeligtOrd = ordliste.vaelgOrd();
  rum.status = 'spiller';
  rum.gaet = [];
  rum.tur = rum.starter;
  rum.turSlutter = Date.now() + TUR_TID;
  rum.resultat = null;
  rum.rematch = [];
}

// En spiller vil have rematch. Når begge vil, starter et nyt spil i samme rum.
// Giver en fejlbesked, eller null hvis det gik.
function oenskRematch(rum, spillerNummer) {
  if (rum.status !== 'slut') {
    return 'SPILLET ER IKKE SLUT';
  }
  if (spillerNummer !== 1 && spillerNummer !== 2) {
    return 'DU ER IKKE MED I SPILLET';
  }
  if (!rum.rematch.includes(spillerNummer)) {
    rum.rematch.push(spillerNummer);
  }

  // begge vil: den anden spiller starter denne gang
  if (rum.rematch.length === 2) {
    if (rum.starter === 1) {
      rum.starter = 2;
    } else {
      rum.starter = 1;
    }
    startSpil(rum);
  }
  return null;
}

// Giver farverne for et gæt: "groen", "gul" eller "graa" pr. bogstav
function beregnFarver(gaet, hemmeligtOrd) {
  const farver = [];
  const tilbage = {}; // bogstaver i ordet, som ikke er brugt af en grøn

  // 1. runde: find de grønne
  for (let i = 0; i < hemmeligtOrd.length; i++) {
    if (gaet[i] === hemmeligtOrd[i]) {
      farver.push('groen');
    } else {
      farver.push('graa');
      const bogstav = hemmeligtOrd[i];
      if (tilbage[bogstav] === undefined) {
        tilbage[bogstav] = 0;
      }
      tilbage[bogstav] = tilbage[bogstav] + 1;
    }
  }

  // 2. runde: find de gule (kun så mange, som ordet har tilbage)
  for (let i = 0; i < gaet.length; i++) {
    const bogstav = gaet[i];
    if (farver[i] !== 'groen' && tilbage[bogstav] > 0) {
      farver[i] = 'gul';
      tilbage[bogstav] = tilbage[bogstav] - 1;
    }
  }

  return farver;
}

// Tjekker et gæt. Giver en fejlbesked, eller null hvis gættet er ok.
function tjekGaet(ord, antalBogstaver) {
  if (ord.length !== antalBogstaver) {
    return 'ORDET SKAL HAVE ' + antalBogstaver + ' BOGSTAVER';
  }
  if (!/^[a-z]+$/.test(ord)) {
    return 'KUN BOGSTAVER A-Z';
  }
  if (!ordliste.erGyldigt(ord)) {
    return 'ORDET FINDES IKKE';
  }
  return null;
}

// En spiller gætter. Giver en fejlbesked, eller null hvis gættet blev brugt.
function udfoerGaet(rum, spillerNummer, ord) {
  if (rum.status !== 'spiller') {
    return 'SPILLET ER IKKE I GANG';
  }
  if (rum.tur !== spillerNummer) {
    return 'DET ER IKKE DIN TUR';
  }

  const rentOrd = String(ord).trim().toLowerCase();
  const fejl = tjekGaet(rentOrd, rum.hemmeligtOrd.length);
  if (fejl !== null) {
    return fejl;
  }

  const farver = beregnFarver(rentOrd, rum.hemmeligtOrd);
  rum.gaet.push({ spiller: spillerNummer, ord: rentOrd, farver: farver });

  if (rentOrd === rum.hemmeligtOrd) {
    afslutSpil(rum, spillerNummer, 'gaettet');
  } else {
    naesteTur(rum);
  }
  return null;
}

// Turen går videre, eller spillet ender uafgjort når alle 8 gæt er brugt
function naesteTur(rum) {
  if (rum.gaet.length >= MAKS_GAET) {
    afslutSpil(rum, 'uafgjort', 'ingen-gaet');
    return;
  }
  if (rum.tur === 1) {
    rum.tur = 2;
  } else {
    rum.tur = 1;
  }
  rum.turSlutter = Date.now() + TUR_TID;
}

// Tiden løb ud: gættet er brugt (tomt), og turen går videre
function turTidUdloebet(rum) {
  rum.gaet.push({ spiller: rum.tur, ord: '', farver: [] });
  naesteTur(rum);
}

// Spillet er slut. Først nu kommer det rigtige ord med.
function afslutSpil(rum, vinder, aarsag) {
  rum.status = 'slut';
  rum.turSlutter = null;
  rum.resultat = { vinder: vinder, aarsag: aarsag, ord: rum.hemmeligtOrd };
}

// En spiller mistede forbindelsen
function markerOffline(rum, spiller) {
  spiller.online = false;
  if (rum.status === 'spiller') {
    spiller.offlineSlutter = Date.now() + OFFLINE_TID;
  }
}

// En spiller kom tilbage
function markerOnline(rum, spiller) {
  spiller.online = true;
  spiller.offlineSlutter = null;
}

// Det tidligste tidspunkt, hvor en offline-spiller taber, eller null
function foersteOfflineSlutter(rum) {
  let foerste = null;
  for (let i = 0; i < rum.spillere.length; i++) {
    const tid = rum.spillere[i].offlineSlutter;
    if (tid !== null && (foerste === null || tid < foerste)) {
      foerste = tid;
    }
  }
  return foerste;
}

// Kaldes hvert sekund. Giver true, hvis noget blev ændret.
function tjekTider(rum, nu) {
  if (rum.status !== 'spiller') {
    return false;
  }

  // har en spiller været offline for længe? Så vinder den anden
  for (let i = 0; i < rum.spillere.length; i++) {
    const spiller = rum.spillere[i];
    if (spiller.offlineSlutter !== null && nu >= spiller.offlineSlutter) {
      let vinder = 1;
      if (spiller.nummer === 1) {
        vinder = 2;
      }
      afslutSpil(rum, vinder, 'offline');
      return true;
    }
  }

  // er turen løbet ud?
  if (nu >= rum.turSlutter) {
    turTidUdloebet(rum);
    return true;
  }

  return false;
}

module.exports = {
  startSpil,
  oenskRematch,
  beregnFarver,
  udfoerGaet,
  markerOffline,
  markerOnline,
  foersteOfflineSlutter,
  tjekTider
};
