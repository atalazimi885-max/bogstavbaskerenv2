// tastaturvisning.js: tegner tastaturet på skærmen og farveforklaringen

const RAEKKER = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

// Laver én tast. naarTast(vaerdi) kaldes ved klik.
function lavTast(tekst, vaerdi, klasser, naarTast) {
  const tast = document.createElement('button');
  tast.type = 'button';
  tast.className = 'tast ' + klasser;
  tast.textContent = tekst;
  tast.addEventListener('click', function () {
    tast.blur(); // så Enter på tastaturet ikke "klikker" knappen igen
    naarTast(vaerdi);
  });
  return tast;
}

// Tegner tastaturet.
// farver = { a: 'groen', b: 'graa', ... } fra modellen
export function tegnTastatur(element, farver, naarTast) {
  element.innerHTML = '';

  for (let i = 0; i < RAEKKER.length; i++) {
    const raekke = document.createElement('div');
    raekke.className = 'tast-raekke';

    // nederste række får ENTER og SLET
    if (i === 2) {
      raekke.appendChild(lavTast('ENTER', 'ENTER', 'tast-bred', naarTast));
    }

    const bogstaver = RAEKKER[i];
    for (let j = 0; j < bogstaver.length; j++) {
      const bogstav = bogstaver[j];
      let farve = '';
      if (farver[bogstav]) {
        farve = farver[bogstav];
      }
      raekke.appendChild(lavTast(bogstav.toUpperCase(), bogstav, farve, naarTast));
    }

    if (i === 2) {
      raekke.appendChild(lavTast('SLET', 'SLET', 'tast-bred', naarTast));
    }

    element.appendChild(raekke);
  }

  // farveforklaring under tastaturet (fast tekst, så innerHTML er ok her)
  const forklaring = document.createElement('div');
  forklaring.className = 'tast-forklaring';
  forklaring.innerHTML = `
    <span><i class="farveboks groen"></i> RIGTIG PLADS</span>
    <span><i class="farveboks gul"></i> FORKERT PLADS</span>
    <span><i class="farveboks graa"></i> IKKE I ORDET</span>
  `;
  element.appendChild(forklaring);
}
