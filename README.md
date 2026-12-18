# Ordbaskeren

Et turbaseret Wordle-duel til to spillere på hver sin computer, i arkade-stil.

- Begge spillere får det samme skjulte **engelske ord på 5 bogstaver**.
- Man gætter på skift: **8 gæt i alt, 4 hver**. Begge ser alle gæt og farver med det samme.
- Den første, der rammer ordet, vinder. Er alle 8 gæt brugt, uden at nogen har ramt, er det **uafgjort**.
- Hver tur varer **1 minut**. Løber tiden ud, er gættet brugt, og turen går videre.
- Mister en spiller forbindelsen, har spilleren **30 sekunder** til at komme tilbage. Ellers vinder modstanderen.
- Når spillet er slut, kan begge trykke **REMATCH** for at spille igen i samme rum.

**Farverne:**

| Farve | Betyder |
|---|---|
| Grøn | Rigtigt bogstav på rigtig plads |
| Gul | Bogstavet er i ordet, men på en forkert plads |
| Grå | Bogstavet er ikke i ordet |

---

## 1. Det skal du have

- **Node.js** version 20 eller nyere. Hent det på [nodejs.org](https://nodejs.org) (vælg "LTS").
  Tjek, at det virker, ved at skrive dette i terminalen:
  ```
  node -v
  ```
- En browser (Chrome, Edge, Firefox eller Safari).
- VS Code eller en anden editor (ikke et krav, men det er nemmest).

---

## 2. Installer (kun første gang)

Åbn en terminal **i projektmappen** (i VS Code: *Terminal → New Terminal*) og skriv:

```
npm install
```

Det henter de to pakker, spillet bruger: **Express** (webserveren) og **Socket.io** (live-forbindelsen mellem spillerne). De lægges i mappen `node_modules`.

Du skal også køre `npm install` igen, hvis `package.json` er blevet ændret, eller hvis du har hentet projektet ned på en ny computer.

---

## 3. Start spillet

```
npm run dev
```

Der står nu: `Ordbaskeren kører på http://localhost:3000`

- `npm run dev` genstarter serveren af sig selv, når du gemmer en fil. Brug den, mens I udvikler.
- `npm start` starter serveren uden at genstarte af sig selv.
- Stop serveren med **Ctrl + C** i terminalen.
- Lad terminalen stå åben, så længe I spiller.

> **Brug IKKE Live Server** (port 5500). Live Server viser kun filerne og kører ikke vores Node-server. Så kan siden ikke forbinde, og den bliver tom.

---

## 4. Spil

### På én computer (til at teste)
1. Åbn `http://localhost:3000` i **to faner**.
2. **Fane 1:** skriv et navn og tryk **OPRET RUM**. Der kommer en kode på 4 tegn, fx `K7QD`.
3. **Fane 2:** skriv et andet navn og koden, og tryk **JOIN RUM**.
4. Spillet starter. Spiller 1 gætter først.

### På to computere (samme netværk)
1. Find IP-adressen på den computer, der kører serveren:
   - **Windows:** skriv `ipconfig` i terminalen og find "IPv4 Address", fx `192.168.1.23`.
   - **Mac:** *Systemindstillinger → Netværk*, eller skriv `ipconfig getifaddr en0` i terminalen.
2. Den anden computer åbner `http://192.168.1.23:3000` (med jeres egen IP-adresse).
3. Spørger Windows om firewall-adgang til Node, så tryk **Tillad**.

### Sådan gætter du
- Skriv med tastaturet, eller klik på tasterne på skærmen.
- **Enter** sender gættet. **Backspace** (eller SLET) fjerner et bogstav.
- Du kan kun skrive, når det er din tur.

### Test-skærm
Åbn `http://localhost:3000/#spil` for at se spilskærmen med testdata uden at spille. Det er nyttigt, når man arbejder med CSS.

### Musik og lyd
- Knappen **MUSIK: FRA/TIL** nederst til højre tænder og slukker baggrundsmusikken.
- Der er lydeffekter, når man skriver, trykker på knapper, vinder og taber. De spiller, også selv om musikken er slået fra.
- Al lyd laves i browseren med Web Audio. Der er ingen lydfiler.

---

## 5. Filstruktur

```
package.json              pakker og start-kommandoer
server/
  server.js               starter Express og Socket.io
  socketHandlers.js       modtager events fra klienterne og sender spilstatus
  game/
    spilregler.js         reglerne: farver, tur, timere, vinder, rematch
    rumstyring.js         alle rum og spillere, rumkoder, comeback
    ordliste.js           læser ordlisterne og vælger det skjulte ord
  data/
    answers.txt           de ord, der kan blive det skjulte ord (ét pr. linje)
    valid-guesses.txt     alle ord, man må gætte på (ét pr. linje)
public/
  index.html              én tom <div id="app">, resten tegnes med JavaScript
  css/
    main.css              farver, fonte og fælles klasser. Importerer de andre:
    lobby.css  braet.css  tastatur.css  status.css  sejr.css  figurer.css
  img/                    baggrund, favicon og ikoner (SVG)
  js/
    main.js               starter appen
    socketClient.js       al snak med serveren
    musik.js              baggrundsmusik og lydeffekter
    model/spilstatus.js   det klienten ved: status fra serveren og det man skriver
    view/                 tegner skærmene
      lobbyvisning.js  braetvisning.js  tastaturvisning.js
      statusvisning.js  figurvisning.js
    controller/
      spilstyring.js      binder model, views og server sammen
```

**Klienten følger MVC:**
- **Model:** gemmer det, serveren har sendt.
- **View:** tegner skærmene.
- **Controller:** reagerer på klik og taster og på det, serveren sender.

---

## 6. Vigtige regler i koden

- **Serveren er dommer.** Klienten ændrer aldrig selve spillet. Den sender kun det, spilleren gør, og viser det, serveren svarer.
- **Det skjulte ord og ordlisterne sendes aldrig til klienten.** Først når spillet er slut, kommer det rigtige ord med i `resultat`.
- **Tekst, som spillerne selv skriver (fx navne), sættes altid med `textContent`**, aldrig med `innerHTML`.
- **Farver og fonte står kun i `:root` i `main.css`.** Alle andre CSS-filer bruger `var(--navn)`.
- **En ny CSS-fil kræver én ny `@import`-linje i `main.css`.**
- **Navne i koden er uden æ, ø og å.**

---

## 7. Socket-events

**Klient → server**

| Event | Data | Hvad sker der |
|---|---|---|
| `opretRum` | navn | Laver et nyt rum. Man bliver spiller 1. |
| `joinRum` | navn, rumkode | Går ind i et rum som spiller 2, eller kommer tilbage efter en disconnect. |
| `gaet` | ordet | Sender et gæt. Serveren tjekker det. |
| `rematch` | – | Vil spille igen. Når begge har trykket, starter et nyt spil. |
| `forladRum` | – | Forlader rummet. Modstanderen ser, at man er gået. |

**Server → klient**

| Event | Data | Hvad betyder det |
|---|---|---|
| `rumKlar` | rumkode, spillernummer (1 eller 2) | Du er inde i rummet. |
| `spilstatus` | hele gamestate (se nedenfor) | Noget har ændret sig. Tegn skærmen igen. |
| `fejl` | kort besked | Noget gik galt, fx "ORDET FINDES IKKE". |

### Gamestate (det, der står i `spilstatus`)

| Felt | Indhold |
|---|---|
| `rumkode` | fx `"K7QD"` |
| `status` | `"venter"`, `"spiller"` eller `"slut"` |
| `spillere` | liste med `{ navn, nummer, online }` |
| `antalBogstaver` | ordets længde (aldrig selve ordet) |
| `gaet` | liste med `{ spiller, ord, farver }`. `farver` er `"groen"`, `"gul"` eller `"graa"` pr. bogstav. Et tomt `ord` betyder, at tiden løb ud. |
| `tur` | `1` eller `2` |
| `starter` | hvem der gættede først i dette spil (skifter ved rematch) |
| `turSlutter` | tidspunkt (ms), hvor turen udløber |
| `offlineSlutter` | tidspunkt (ms), hvor en offline-spiller taber, eller `null` |
| `resultat` | `{ vinder, aarsag, ord }` eller `null`. `vinder` er `1`, `2` eller `"uafgjort"`. `aarsag` er `"gaettet"`, `"offline"` eller `"ingen-gaet"`. |
| `rematch` | liste med de spillere, der har trykket REMATCH |

Serveren sender **tidspunkter**, ikke sekunder. Klienten regner selv nedtællingen ud.

---

## 8. Det kan I nemt ændre

| Hvad | Hvor |
|---|---|
| Tid pr. tur | `TUR_TID` i `server/game/spilregler.js` **og** `public/js/view/statusvisning.js` |
| Tid til at komme tilbage | `OFFLINE_TID` i de samme to filer |
| Antal gæt | `MAKS_GAET` i `spilregler.js`, `braetvisning.js` og `statusvisning.js` |
| Ordlængde | `ORD_LAENGDE` i `server/game/ordliste.js` (husk også nye ordlister) |
| Fjerne et ord, man ikke kan lide | Slet linjen i `server/data/answers.txt` |
| Farver | `:root` i `public/css/main.css` |
| Musikkens tempo og melodi | `TEMPO`, `MELODI` og `TROMMER` i `public/js/musik.js` |
| Figurerne i baggrunden | `MAKS_FIGURER` og `NY_FLOK_HVER` i `figurvisning.js`, og `opacity` og `width` i `figurer.css` |

Genstart serveren efter ændringer i `server/` (det sker af sig selv med `npm run dev`). Genindlæs siden med **F5** efter ændringer i `public/`.

---

## 9. Hvis noget ikke virker

| Problem | Løsning |
|---|---|
| Siden er helt tom | Bruger du Live Server? Brug `npm run dev` og `http://localhost:3000` i stedet. |
| `Cannot find module 'express'` | Kør `npm install`. |
| `EADDRINUSE: port 3000` | Serveren kører allerede i en anden terminal. Luk den med Ctrl + C, eller luk den gamle terminal. |
| "RUMMET FINDES IKKE" | Koden er forkert, eller rummet er slettet (et rum slettes, når ingen har været online i 1 minut). |
| "RUMMET ER FULDT" | Begge spillere er online. Er du selv faldet ud, så vent et øjeblik og prøv igen med det samme navn. |
| Den anden computer kan ikke forbinde | Tjek, at I er på samme netværk, at IP-adressen er rigtig, og at firewallen tillader Node. |
| Ingen lyd | Klik én gang på siden. Browsere må ikke spille lyd, før man har klikket. Tjek også computerens lydstyrke. |
| Ændringer i CSS eller JS kan ikke ses | Genindlæs med F5, eller Ctrl + F5 for at tømme cachen. |

---

## 10. Git

Vi arbejder i `main`. Små commits ofte, med en kort besked på dansk.

```
git status                      se, hvad der er ændret
git add .                       gør alle ændringer klar
git commit -m "Tilføj rematch"  gem ændringerne med en kort besked
git push                        send dem op til GitHub
git pull                        hent det nyeste ned fra GitHub
```

`node_modules` kommer ikke med i Git (det står i `.gitignore`). Kør `npm install` efter at have hentet projektet.

---

## 11. Ordlister

- `answers.txt` (1.058 ord) er almindelige engelske hverdagsord fra listen [google-10000-english](https://github.com/first20hours/google-10000-english). Navne, steder, mærker og slang er fjernet.
- `valid-guesses.txt` (15.921 ord) er alle engelske ord på 5 bogstaver fra [dwyl/english-words](https://github.com/dwyl/english-words), så man kan gætte på alle rigtige ord.
