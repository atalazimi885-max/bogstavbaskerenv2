// main.js: her starter hele appen
import { startSpil, visSpil } from './controller/spilstyring.js';
import { falskStatus } from './model/spilstatus.js';
import { lavMusikKnap, lavKnapLyde } from './musik.js';
import { startFigurer } from './view/figurvisning.js';

const app = document.getElementById('app');

// knappen til musik nederst i hjørnet, og "bip" på alle knapper
lavMusikKnap();
lavKnapLyde();

// små figurer, der løber rundt i baggrunden
startFigurer();

// Åbn siden med #spil bagefter (fx localhost:3000/#spil) for at se spilskærmen direkte
if (window.location.hash === '#spil') {
  visSpil(app, falskStatus, 2);
} else {
  startSpil(app);
}
