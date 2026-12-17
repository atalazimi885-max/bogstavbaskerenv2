// braetvisning.js: tegner brættet med de 8 rækker og bogstaverne
// Bogstaverne sættes med textContent, aldrig innerHTML.

const MAKS_GAET = 8;

// Hvem ejer række nummer i? Spiller 1 starter, så 0, 2, 4, 6 er spiller 1
function hvemsRaekke(i) {
  if (i % 2 === 0) {
    return 1;
  }
  return 2;
}

// Laver ét felt med et bogstav og en klasse (groen, gul, graa, tom eller skriver)
function lavFelt(bogstav, klasser) {
  const felt = document.createElement('div');
  felt.className = 'bogstav ' + klasser;
  felt.textContent = bogstav;
  return felt;
}

// Laver den lille farvede streg til venstre for en række
function lavMarkoer(nummer) {
  const markoer = document.createElement('span');
  markoer.className = 'markoer spiller' + nummer;
  return markoer;
}

// Tegner hele brættet.
// skrevet = det jeg er ved at skrive. Det vises kun, når det er min tur.
export function tegnBraet(element, status, skrevet, mitNummer) {
  element.innerHTML = '';
  const minTur = status.status === 'spiller' && status.tur === mitNummer;

  for (let i = 0; i < MAKS_GAET; i++) {
    const raekke = document.createElement('div');
    raekke.className = 'raekke';
    raekke.appendChild(lavMarkoer(hvemsRaekke(i)));

    for (let j = 0; j < status.antalBogstaver; j++) {
      let felt;

      if (i < status.gaet.length) {
        // et gæt, der allerede er sendt
        const gaet = status.gaet[i];
        if (gaet.ord === '') {
          felt = lavFelt('', 'tom sprunget');    // tiden løb ud
        } else {
          felt = lavFelt(gaet.ord[j], gaet.farver[j]);
        }
      } else if (i === status.gaet.length && minTur && j < skrevet.length) {
        // den række, jeg skriver i lige nu
        felt = lavFelt(skrevet[j], 'skriver spiller' + mitNummer);
      } else {
        felt = lavFelt('', 'tom');
      }

      raekke.appendChild(felt);
    }

    element.appendChild(raekke);
  }
}

// Tegner et ord med store grønne felter (bruges på sejrsskærmen)
export function tegnOrd(element, ord) {
  element.innerHTML = '';
  for (let i = 0; i < ord.length; i++) {
    element.appendChild(lavFelt(ord[i], 'groen'));
  }
}

// Tegner et lille bræt med kun farver (bruges på sejrsskærmen)
export function tegnMiniBraet(element, status) {
  element.innerHTML = '';
  for (let i = 0; i < status.gaet.length; i++) {
    const gaet = status.gaet[i];
    const raekke = document.createElement('div');
    raekke.className = 'raekke';
    raekke.appendChild(lavMarkoer(gaet.spiller));

    for (let j = 0; j < status.antalBogstaver; j++) {
      let farve = 'tom';
      if (gaet.ord !== '') {
        farve = gaet.farver[j];
      }
      raekke.appendChild(lavFelt('', 'mini ' + farve));
    }

    element.appendChild(raekke);
  }
}
