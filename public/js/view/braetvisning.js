// braetvisning.js: tegner brættet med de 8 rækker og bogstaverne
// Bogstaverne sættes med textContent, aldrig innerHTML.

const MAKS_GAET = 8;

// Hvem ejer række nummer i? Den, der starter, har række 0, 2, 4 og 6
function hvemsRaekke(i, starter) {
  if (i % 2 === 0) {
    return starter;
  }
  if (starter === 1) {
    return 2;
  }
  return 1;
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

// Tegner brættet: én række pr. gæt + én ny række at skrive i.
// skrevet = det jeg er ved at skrive. Det vises kun, når det er min tur.
export function tegnBraet(element, status, skrevet, mitNummer) {
  element.innerHTML = '';
  const minTur = status.status === 'spiller' && status.tur === mitNummer;

  // de gæt, der er sendt, og så én tom række, mens spillet er i gang (højst 8)
  let antalRaekker = status.gaet.length;
  if (status.status === 'spiller' && antalRaekker < MAKS_GAET) {
    antalRaekker = antalRaekker + 1;
  }

  for (let i = 0; i < antalRaekker; i++) {
    const raekke = document.createElement('div');
    raekke.className = 'raekke';
    raekke.appendChild(lavMarkoer(hvemsRaekke(i, status.starter)));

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
