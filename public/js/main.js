// main.js: her starter hele appen
import { startSpil, visSpil } from './controller/spilstyring.js';
import { falskStatus } from './model/spilstatus.js';

const app = document.getElementById('app');

// Åbn siden med #spil bagefter (fx localhost:3000/#spil) for at se spilskærmen direkte
if (window.location.hash === '#spil') {
  visSpil(app, falskStatus, 2);
} else {
  startSpil(app);
}
