// musik.js: episk arkade-kampmarch og lydeffekter lavet med Web Audio (ingen lydfiler)
// Browsere må ikke spille lyd, før man har klikket, så musikken starter med en knap.

let lyd = null;        // browserens lydmotor (AudioContext)
let stoej = null;      // en stump hvid støj til lilletrommen
let timer = null;      // setInterval, der spiller ét trin ad gangen (null = spiller ikke)
let trin = 0;          // hvor langt vi er i musikken
let taendt = false;    // har spilleren slået musikken TIL med knappen?
let pauseTimer = null; // venter på, at en sejr/tab-melodi er færdig

const TEMPO = 135;     // millisekunder pr. trin (mindre tal = hurtigere)

// Melodien: 64 trin (8 takter). null = pause.
const MELODI = [
  // del A: marchen begynder
  'D4', null, 'D4', 'F4', 'A4', null, 'A4', null,
  'G4', 'F4', 'E4', null, 'F4', null, 'D4', null,
  'C4', null, 'C4', 'E4', 'G4', null, 'G4', null,
  'A4', 'G4', 'F4', 'E4', 'D4', null, null, null,
  // del B: højere og mere heroisk
  'D5', null, 'C5', 'A4', 'A#4', null, 'A4', 'G4',
  'A4', null, 'F4', null, 'D4', null, 'F4', 'G4',
  'A4', null, 'A#4', 'C5', 'D5', null, 'C5', 'A#4',
  'A4', null, 'C#5', null, 'D5', null, null, null
];

// Grundtonen i bassen for hver af de 8 takter
const BAS_TONER = ['D2', 'A#1', 'C2', 'D2', 'A#1', 'F2', 'G2', 'A2'];

// Trommer i én takt (8 trin): k = stortromme, s = lilletromme
const TROMMER = ['k', null, 's', null, 'k', 'k', 's', null];

const NODENAVNE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Laver en node som "A4" om til en frekvens i Hz (A4 = 440 Hz)
function nodeTilFrekvens(node) {
  const navn = node.slice(0, node.length - 1);
  const oktav = Number(node[node.length - 1]);
  const nummer = NODENAVNE.indexOf(navn) + (oktav + 1) * 12;
  return 440 * Math.pow(2, (nummer - 69) / 12);
}

// Samme node, men en oktav højere ("D2" -> "D3")
function oktavOp(node) {
  const navn = node.slice(0, node.length - 1);
  const oktav = Number(node[node.length - 1]);
  return navn + (oktav + 1);
}

// Laver lydmotoren første gang, den skal bruges
function klarLyd() {
  if (lyd === null) {
    lyd = new AudioContext();
    stoej = lavStoej();
  }
  lyd.resume();
}

// Spiller én tone med en bestemt frekvens (Hz).
// type = 'square' (skarp arkadelyd), 'sawtooth' (kraftig) eller 'triangle' (blød)
// start = om hvor mange sekunder tonen skal starte (0 = med det samme)
function spilFrekvens(frekvens, varighed, type, styrke, start) {
  const nu = lyd.currentTime + start;
  const tone = lyd.createOscillator();
  const volumen = lyd.createGain();

  tone.type = type;
  tone.frequency.value = frekvens;

  // tonen starter med styrke og dør ud
  volumen.gain.setValueAtTime(styrke, nu);
  volumen.gain.exponentialRampToValueAtTime(0.001, nu + varighed);

  tone.connect(volumen);
  volumen.connect(lyd.destination);
  tone.start(nu);
  tone.stop(nu + varighed);
}

// Spiller én node, fx "A4", med det samme
function spilTone(node, varighed, type, styrke) {
  spilFrekvens(nodeTilFrekvens(node), varighed, type, styrke, 0);
}

// Stortromme: en dyb tone, der falder hurtigt i højde
function spilStortromme() {
  const nu = lyd.currentTime;
  const tone = lyd.createOscillator();
  const volumen = lyd.createGain();

  tone.type = 'sine';
  tone.frequency.setValueAtTime(150, nu);
  tone.frequency.exponentialRampToValueAtTime(40, nu + 0.2);
  volumen.gain.setValueAtTime(0.5, nu);
  volumen.gain.exponentialRampToValueAtTime(0.001, nu + 0.25);

  tone.connect(volumen);
  volumen.connect(lyd.destination);
  tone.start(nu);
  tone.stop(nu + 0.25);
}

// Laver et halvt sekund hvid støj (tilfældige tal) én gang
function lavStoej() {
  const laengde = lyd.sampleRate * 0.5;
  const buffer = lyd.createBuffer(1, laengde, lyd.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < laengde; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// Lilletromme: et kort "tsj" af støj
function spilLilletromme() {
  const nu = lyd.currentTime;
  const kilde = lyd.createBufferSource();
  const volumen = lyd.createGain();

  kilde.buffer = stoej;
  volumen.gain.setValueAtTime(0.15, nu);
  volumen.gain.exponentialRampToValueAtTime(0.001, nu + 0.12);

  kilde.connect(volumen);
  volumen.connect(lyd.destination);
  kilde.start(nu);
  kilde.stop(nu + 0.12);
}

// Spiller det næste trin: melodi, bas og trommer
function naesteTrin() {
  const sted = trin % MELODI.length;
  const takt = Math.floor(sted / 8);
  const stedITakt = sted % 8;

  // melodi
  if (MELODI[sted] !== null) {
    spilTone(MELODI[sted], 0.2, 'square', 0.05);
  }

  // bas: grundtone, og en oktav højere på 5. trin i takten
  const grundtone = BAS_TONER[takt];
  if (stedITakt === 0 || stedITakt === 2 || stedITakt === 3 || stedITakt === 6) {
    spilTone(grundtone, 0.2, 'sawtooth', 0.06);
  } else if (stedITakt === 4) {
    spilTone(oktavOp(grundtone), 0.2, 'sawtooth', 0.06);
  }

  // trommer
  if (TROMMER[stedITakt] === 'k') {
    spilStortromme();
  } else if (TROMMER[stedITakt] === 's') {
    spilLilletromme();
  }

  trin = trin + 1;
}

// Baggrundsmusikken spiller (hvis den ikke allerede gør)
function spilBaggrund() {
  klarLyd();
  if (timer === null) {
    timer = setInterval(naesteTrin, TEMPO);
  }
}

// Baggrundsmusikken holder pause
function stopBaggrund() {
  clearInterval(timer);
  timer = null;
}

// ---------- Lydeffekter ----------

// Kort "klik" når man skriver et bogstav (lidt forskellig tone hver gang)
export function spilTastLyd() {
  klarLyd();
  const frekvens = 1100 + Math.random() * 400;
  spilFrekvens(frekvens, 0.04, 'square', 0.03, 0);
}

// Lidt dybere klik, når man sletter et bogstav
export function spilSletLyd() {
  klarLyd();
  spilFrekvens(500, 0.05, 'square', 0.03, 0);
}

// "Bip-bip" når man trykker på en knap
export function spilKlikLyd() {
  klarLyd();
  spilFrekvens(660, 0.06, 'square', 0.04, 0);
  spilFrekvens(990, 0.08, 'square', 0.04, 0.06);
}

// Spiller en lille melodi. noder = liste med [node, start i sek., længde i sek.]
// Baggrundsmusikken holder pause imens og kommer igen bagefter.
function spilJingle(noder, type, styrke) {
  klarLyd();
  stopBaggrund();
  clearTimeout(pauseTimer);

  let slut = 0;
  for (let i = 0; i < noder.length; i++) {
    const node = noder[i][0];
    const start = noder[i][1];
    const laengde = noder[i][2];
    spilFrekvens(nodeTilFrekvens(node), laengde, type, styrke, start);
    if (start + laengde > slut) {
      slut = start + laengde;
    }
  }

  // når melodien er færdig: baggrundsmusik igen, hvis den var slået til
  pauseTimer = setTimeout(function () {
    if (taendt) {
      spilBaggrund();
    }
  }, slut * 1000 + 500);
}

// Sejrsfanfare (op og op og en lang høj tone)
export function spilSejrMelodi() {
  spilJingle([
    ['C5', 0, 0.15], ['E5', 0.13, 0.15], ['G5', 0.26, 0.15], ['C6', 0.39, 0.5],
    ['G5', 0.8, 0.15], ['C6', 0.95, 1.0],
    ['C3', 0, 0.4], ['G3', 0.39, 0.4], ['C4', 0.95, 1.0]
  ], 'square', 0.06);
}

// Tabermelodi (langsomt ned, lidt trist)
export function spilTabMelodi() {
  spilJingle([
    ['G4', 0, 0.35], ['F#4', 0.35, 0.35], ['F4', 0.7, 0.35], ['E4', 1.05, 1.0],
    ['C3', 0, 0.7], ['A#2', 0.7, 0.35], ['A2', 1.05, 1.0]
  ], 'sawtooth', 0.05);
}

// Alle knapper (undtagen tasterne på skærmtastaturet) siger "bip-bip"
export function lavKnapLyde() {
  document.addEventListener('click', function (event) {
    const knap = event.target.closest('button');
    if (knap !== null && !knap.classList.contains('tast')) {
      spilKlikLyd();
    }
  });
}

// Laver knappen nederst i hjørnet. Den ligger i body, så den bliver,
// når skærmene i #app tegnes om.
export function lavMusikKnap() {
  const knap = document.createElement('button');
  knap.type = 'button';
  knap.className = 'knap knap-lille knap-cyan musik-knap';
  knap.textContent = 'MUSIK: FRA';

  knap.addEventListener('click', function () {
    knap.blur(); // så Enter i spillet ikke trykker på knappen
    if (taendt) {
      taendt = false;
      stopBaggrund();
      knap.textContent = 'MUSIK: FRA';
    } else {
      taendt = true;
      spilBaggrund();
      knap.textContent = 'MUSIK: TIL';
    }
  });

  document.body.appendChild(knap);
}
