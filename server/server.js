// server/server.js: starter webserveren og Socket.io
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { opsaetSocketHandlers } = require('./socketHandlers');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// alt i public-mappen sendes til browseren (html, css, js, billeder)
app.use(express.static(path.join(__dirname, '../public')));

// her lytter vi på opretRum, joinRum og gaet
opsaetSocketHandlers(io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, function () {
  console.log('Ordbaskeren kører på http://localhost:' + PORT);
});
