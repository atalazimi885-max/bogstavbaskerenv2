// spilstatus.js: her gemmer klienten det, serveren har sendt, og det spilleren er ved at skrive.
// Klienten ændrer aldrig selve spillet. Den viser bare det, serveren siger.

let status = null;      // hele gamestate fra serveren
let mitNummer = null;   // 1 eller 2
let skrevet = '';       // det ord, jeg er ved at skrive (endnu ikke sendt)

export function gemStatus(nyStatus) {
  status = nyStatus;
}

export function hentStatus() {
  return status;
}

export function gemMitNummer(nummer) {
  mitNummer = nummer;
}

export function hentMitNummer() {
  return mitNummer;
}

// Er det min tur lige nu?
export function erMinTur() {
  if (status === null) {
    return false;
  }
  return status.status === 'spiller' && status.tur === mitNummer;
}

// ---------- Det jeg skriver ----------

export function hentSkrevet() {
  return skrevet;
}

export function tilfoejBogstav(bogstav) {
  if (skrevet.length < status.antalBogstaver) {
    skrevet = skrevet + bogstav;
  }
}

export function fjernBogstav() {
  skrevet = skrevet.slice(0, skrevet.length - 1);
}

export function nulstilSkrevet() {
  skrevet = '';
}

// ---------- Hjælp til visningen ----------

// Den bedste farve for hvert bogstav på tastaturet: groen slår gul, gul slår graa
export function tastFarver() {
  const farver = {};
  if (status === null) {
    return farver;
  }
  for (let i = 0; i < status.gaet.length; i++) {
    const gaet = status.gaet[i];
    for (let j = 0; j < gaet.ord.length; j++) {
      const bogstav = gaet.ord[j];
      const farve = gaet.farver[j];
      const gammel = farver[bogstav];
      if (farve === 'groen') {
        farver[bogstav] = 'groen';
      } else if (farve === 'gul' && gammel !== 'groen') {
        farver[bogstav] = 'gul';
      } else if (gammel === undefined) {
        farver[bogstav] = farve;
      }
    }
  }
  return farver;
}

// ---------- Falsk status til test ----------
// Åbn localhost:3000/#spil for at se spilskærmen uden at spille (ordet er "lemon")
export const falskStatus = {
  rumkode: 'K7QD',
  status: 'spiller',
  spillere: [
    { navn: 'SPILLER 1', nummer: 1, online: true },
    { navn: 'OLIVER', nummer: 2, online: true }
  ],
  antalBogstaver: 5,
  gaet: [
    { spiller: 1, ord: 'house', farver: ['graa', 'gul', 'graa', 'graa', 'gul'] },
    { spiller: 2, ord: 'metal', farver: ['gul', 'groen', 'graa', 'graa', 'gul'] },
    { spiller: 1, ord: 'lemur', farver: ['groen', 'groen', 'groen', 'graa', 'graa'] }
  ],
  tur: 2,
  starter: 1,
  turSlutter: Date.now() + 42000,
  offlineSlutter: null,
  resultat: null,
  rematch: []
};
