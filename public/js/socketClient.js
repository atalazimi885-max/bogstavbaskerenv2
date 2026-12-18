// socketClient.js: al snak med serveren går gennem denne fil
// io() kommer fra /socket.io/socket.io.js i index.html
const socket = io();

// ---------- Klient -> server ----------

export function sendOpretRum(navn) {
  socket.emit('opretRum', navn);
}

export function sendJoinRum(navn, rumkode) {
  socket.emit('joinRum', navn, rumkode);
}

export function sendGaet(ord) {
  socket.emit('gaet', ord);
}

export function sendRematch() {
  socket.emit('rematch');
}

export function sendForladRum() {
  socket.emit('forladRum');
}

// ---------- Server -> klient ----------

// funktion(rumkode, spillernummer)
export function naarRumKlar(funktion) {
  socket.on('rumKlar', funktion);
}

// funktion(status) med hele gamestate
export function naarSpilstatus(funktion) {
  socket.on('spilstatus', funktion);
}

// funktion(besked)
export function naarFejl(funktion) {
  socket.on('fejl', funktion);
}

// Kaldes, når vi får forbindelse (også når vi kommer tilbage efter at have været offline)
export function naarForbundet(funktion) {
  socket.on('connect', funktion);
}
