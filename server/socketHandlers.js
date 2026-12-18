// server/socketHandlers.js: modtager det, spillerne gør, og sender spilstatus tilbage
const rumstyring = require('./game/rumstyring');
const spilregler = require('./game/spilregler');

// Gør et navn klar: kun tekst, uden mellemrum i enderne, højst 20 tegn
function rensNavn(navn) {
  if (typeof navn !== 'string') {
    return '';
  }
  return navn.trim().slice(0, 20);
}

// Gør en rumkode klar: kun tekst, store bogstaver
function rensRumkode(rumkode) {
  if (typeof rumkode !== 'string') {
    return '';
  }
  return rumkode.trim().toUpperCase();
}

function opsaetSocketHandlers(io) {
  // Sender hele gamestate til begge spillere i rummet
  function sendStatus(rum) {
    io.to(rum.rumkode).emit('spilstatus', rumstyring.lavStatus(rum));
  }

  // Socketen går ind i et rum
  function gaaIndIRum(socket, rum, nummer) {
    socket.join(rum.rumkode);
    socket.data.rumkode = rum.rumkode;
    socket.data.nummer = nummer;
    socket.emit('rumKlar', rum.rumkode, nummer);
    sendStatus(rum);
  }

  // Socketen forlader sit gamle rum (hvis den har et)
  function forladGammeltRum(socket) {
    const rum = rumstyring.findRum(socket.data.rumkode);
    if (rum !== null) {
      if (rumstyring.spillerForsvandt(rum, socket.id)) {
        sendStatus(rum);
      }
      socket.leave(rum.rumkode);
    }
    socket.data.rumkode = null;
    socket.data.nummer = null;
  }

  io.on('connection', function (socket) {
    // Klient -> server: opretRum (navn)
    socket.on('opretRum', function (navn) {
      const rentNavn = rensNavn(navn);
      if (rentNavn === '') {
        socket.emit('fejl', 'SKRIV DIT NAVN');
        return;
      }
      forladGammeltRum(socket);
      const rum = rumstyring.opretRum(rentNavn, socket.id);
      gaaIndIRum(socket, rum, 1);
    });

    // Klient -> server: joinRum (navn, rumkode)
    socket.on('joinRum', function (navn, rumkode) {
      const rentNavn = rensNavn(navn);
      const renKode = rensRumkode(rumkode);
      if (rentNavn === '') {
        socket.emit('fejl', 'SKRIV DIT NAVN');
        return;
      }
      if (socket.data.rumkode !== renKode) {
        forladGammeltRum(socket);
      }
      const svar = rumstyring.joinRum(renKode, rentNavn, socket.id);
      if (svar.fejl) {
        socket.emit('fejl', svar.fejl);
        return;
      }
      gaaIndIRum(socket, svar.rum, svar.nummer);
    });

    // Klient -> server: gaet (ordet)
    socket.on('gaet', function (ord) {
      const rum = rumstyring.findRum(socket.data.rumkode);
      if (rum === null) {
        socket.emit('fejl', 'DU ER IKKE I ET RUM');
        return;
      }
      const fejl = spilregler.udfoerGaet(rum, socket.data.nummer, ord);
      if (fejl !== null) {
        socket.emit('fejl', fejl);
        return;
      }
      sendStatus(rum);
    });

    // Klient -> server: rematch (ingen data)
    socket.on('rematch', function () {
      const rum = rumstyring.findRum(socket.data.rumkode);
      if (rum === null) {
        socket.emit('fejl', 'DU ER IKKE I ET RUM');
        return;
      }
      const fejl = spilregler.oenskRematch(rum, socket.data.nummer);
      if (fejl !== null) {
        socket.emit('fejl', fejl);
        return;
      }
      sendStatus(rum);
    });

    // Klient -> server: forladRum (ingen data). Modstanderen ser, at man er gået.
    socket.on('forladRum', function () {
      forladGammeltRum(socket);
    });

    // Forbindelsen er væk
    socket.on('disconnect', function () {
      forladGammeltRum(socket);
    });
  });

  // Hvert sekund: tjek tur-timere, offline-timere og tomme rum
  setInterval(function () {
    rumstyring.tjekAlleRum(Date.now(), sendStatus);
  }, 1000);
}

module.exports = { opsaetSocketHandlers };
