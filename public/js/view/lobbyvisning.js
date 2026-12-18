// lobbyvisning.js: tegner forsiden, hvor man opretter eller joiner et rum

// Tegner lobbyen i app.
// naarOpret(navn) og naarJoin(navn, rumkode) kommer fra controlleren.
export function visLobby(app, naarOpret, naarJoin) {
  app.innerHTML = `
    <main class="lobby">
      <header class="lobby-top">
        <div class="top-linje pixel">
          <span class="spiller1">1UP</span>
          <span class="midt">INSERT COIN</span>
          <span class="spiller2">2UP</span>
        </div>
        <h1 class="titel">ORDBASKEREN</h1>
        <p class="undertitel">2 SPILLERE · 1 SKJULT ORD · 8 GÆT</p>
      </header>

      <div class="lobby-indhold">
        <section class="rum-knapper" aria-label="Opret eller deltag i et rum">
          <label class="sr-only" for="navn-felt">Dit navn</label>
          <input id="navn-felt" class="felt" type="text" placeholder="DIT NAVN" maxlength="20" autocomplete="off">
          <button id="opret-knap" class="knap knap-gul" type="button">OPRET RUM</button>

          <p class="eller pixel">ELLER</p>

          <label class="sr-only" for="rumkode-felt">Rumkode</label>
          <input id="rumkode-felt" class="felt rumkode-felt" type="text" placeholder="RUMKODE" maxlength="4" autocomplete="off">
          <button id="join-knap" class="knap" type="button">JOIN RUM</button>

          <p id="lobby-fejl" class="lobby-fejl pixel"></p>
        </section>

        <section class="regler gloed-pink" aria-labelledby="regler-titel">
          <h2 id="regler-titel" class="pixel">SÅDAN SPILLER DU</h2>
          <ol>
            <li><span class="regel-nummer">1</span><p>Samme skjulte ord til jer begge <small>(5 bogstaver, på engelsk)</small></p></li>
            <li><span class="regel-nummer">2</span><p>Gæt på skift: 4 gæt hver</p></li>
            <li><span class="regel-nummer">3</span><p>Alle ser alle gæt i realtid</p></li>
            <li><span class="regel-nummer">4</span><p>Første der rammer ordet vinder</p></li>
          </ol>
          <div class="farveforklaring pixel" aria-label="Farvernes betydning">
            <span><i class="farveboks groen"></i> RIGTIG<br>PLADS</span>
            <span><i class="farveboks gul"></i> FORKERT<br>PLADS</span>
            <span><i class="farveboks graa"></i> IKKE I<br>ORDET</span>
          </div>
        </section>
      </div>

      <p id="venter-besked" class="venter-besked pixel">OPRET ET RUM ELLER JOIN MED EN KODE</p>
    </main>
  `;

  // Find felter og knapper
  const navnFelt = document.getElementById('navn-felt');
  const rumkodeFelt = document.getElementById('rumkode-felt');
  const opretKnap = document.getElementById('opret-knap');
  const joinKnap = document.getElementById('join-knap');

  // Klik på OPRET RUM
  opretKnap.addEventListener('click', function () {
    const navn = navnFelt.value.trim();
    if (navn === '') {
      visLobbyFejl('SKRIV DIT NAVN');
      return;
    }
    naarOpret(navn);
  });

  // Klik på JOIN RUM
  joinKnap.addEventListener('click', function () {
    const navn = navnFelt.value.trim();
    const rumkode = rumkodeFelt.value.trim().toUpperCase();
    if (navn === '') {
      visLobbyFejl('SKRIV DIT NAVN');
      return;
    }
    if (rumkode === '') {
      visLobbyFejl('SKRIV EN RUMKODE');
      return;
    }
    naarJoin(navn, rumkode);
  });
}

// Viser rumkoden, når rummet er oprettet (textContent, ikke innerHTML)
export function visRumkode(rumkode) {
  const besked = document.getElementById('venter-besked');
  besked.textContent = 'KODE ';

  const kode = document.createElement('strong');
  kode.textContent = rumkode;
  besked.appendChild(kode);

  const resten = document.createTextNode(' · VENTER PÅ SPILLER 2...');
  besked.appendChild(resten);
}

// Viser en kort fejlbesked i lobbyen
export function visLobbyFejl(besked) {
  const fejl = document.getElementById('lobby-fejl');
  fejl.textContent = besked;
}
