// figurvisning.js: små pixel-figurer (bogstav-blokke med øjne og ben),
// der løber hen over baggrunden. De er kun pynt og kan ikke klikkes på.

const FARVER = ['groen', 'gul', 'graa', 'cyan', 'pink'];
const MAKS_FIGURER = 12;      // aldrig flere end dette på skærmen på én gang
const NY_FLOK_HVER = 5000;    // millisekunder mellem hver ny flok

// Figuren tegnet som pixel-SVG. Kroppen og benene får farve fra CSS (currentColor).
// To sæt ben, der skiftes til at blive vist, så det ligner, at den går.
const FIGUR_SVG = `
  <svg viewBox="0 0 12 14" shape-rendering="crispEdges">
    <rect x="1" y="1" width="10" height="9" fill="currentColor"/>
    <rect x="3" y="3" width="2" height="2" fill="#ffffff"/>
    <rect x="7" y="3" width="2" height="2" fill="#ffffff"/>
    <rect x="4" y="4" width="1" height="1" fill="#0a0a1f"/>
    <rect x="8" y="4" width="1" height="1" fill="#0a0a1f"/>
    <rect x="4" y="7" width="4" height="1" fill="#0a0a1f"/>
    <g class="ben-a">
      <rect x="3" y="10" width="2" height="3" fill="currentColor"/>
      <rect x="7" y="10" width="2" height="3" fill="currentColor"/>
    </g>
    <g class="ben-b">
      <rect x="1" y="10" width="2" height="3" fill="currentColor"/>
      <rect x="9" y="10" width="2" height="3" fill="currentColor"/>
    </g>
  </svg>
`;

let lag = null;   // den boks, figurerne løber rundt i

// Giver et tilfældigt element fra en liste
function tilfaeldig(liste) {
  const tal = Math.floor(Math.random() * liste.length);
  return liste[tal];
}

// Laver én figur, der løber hen over skærmen og forsvinder bagefter
function lavFigur(farve, top, modVenstre, varighed, forsinkelse) {
  const figur = document.createElement('div');
  figur.className = 'figur ' + farve;
  if (modVenstre) {
    figur.classList.add('vendt');
  }
  figur.style.top = top + '%';
  figur.style.animationDuration = varighed + 's';
  figur.style.animationDelay = forsinkelse + 's';
  figur.innerHTML = FIGUR_SVG;   // fast tegning, ingen tekst fra spillerne

  // når den er løbet ud af skærmen, fjernes den
  figur.addEventListener('animationend', function (event) {
    if (event.target === figur) {
      figur.remove();
    }
  });

  lag.appendChild(figur);
}

// Sender 1-3 figurer af sted efter hinanden på samme linje
function sendFlok() {
  if (lag.children.length >= MAKS_FIGURER) {
    return;
  }

  const antal = 1 + Math.floor(Math.random() * 3);
  const top = 5 + Math.random() * 85;          // et sted mellem toppen og bunden
  const modVenstre = Math.random() < 0.5;
  const varighed = 14 + Math.random() * 10;    // 14-24 sekunder over skærmen

  for (let i = 0; i < antal; i++) {
    lavFigur(tilfaeldig(FARVER), top, modVenstre, varighed, i * 0.7);
  }
}

// Starter figurerne. Kaldes én gang fra main.js.
export function startFigurer() {
  lag = document.createElement('div');
  lag.className = 'figurer';
  lag.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lag);

  sendFlok();
  setInterval(sendFlok, NY_FLOK_HVER);
}
