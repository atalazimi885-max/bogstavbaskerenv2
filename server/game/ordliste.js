// server/game/ordliste.js
const fs = require('fs');
const path = require('path');

// læser en fil fra data-mappen og giver en liste med ét ord pr. linje
function laesOrd(filnavn) {
  const tekst = fs.readFileSync(path.join(__dirname, '../data', filnavn), 'utf8');
  const linjer = tekst.split('\n');
  const ord = [];

  for (let i = 0; i < linjer.length; i++) {
    // trim fjerner også \r fra Windows-linjeskift
    const linje = linjer[i].trim().toLowerCase();
    if (linje !== '') {
      ord.push(linje);
    }
  }
  return ord;
}

// kun svar-ord på 7-10 bogstaver
const svarOrd = [];
const alleSvar = laesOrd('answers.txt');
for (let i = 0; i < alleSvar.length; i++) {
  if (alleSvar[i].length >= 7 && alleSvar[i].length <= 10) {
    svarOrd.push(alleSvar[i]);
  }
}

// gyldige gæt = svar-ord + ord fra valid-guesses.txt
const gyldigeOrd = new Set(svarOrd.concat(laesOrd('valid-guesses.txt')));

// vælger et tilfældigt skjult ord (bruges kun på serveren)
function vaelgOrd() {
  const tal = Math.floor(Math.random() * svarOrd.length);
  return svarOrd[tal];
}

// tjekker om et gæt er et rigtigt ord
function erGyldigt(ord) {
  return gyldigeOrd.has(ord.toLowerCase());
}

module.exports = { vaelgOrd, erGyldigt };
