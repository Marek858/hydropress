# HydroPress – inteligentný IoT monitorovací systém hydraulického lisu

[![CI Status](https://github.com/Marek858/hydropress/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Marek858/hydropress/actions)
![Tests](https://img.shields.io/badge/tests-24-blue)
![Version](https://img.shields.io/badge/version-0.1.0-orange)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux-blue)
![IoT](https://img.shields.io/badge/IoT-ESP8266-red)

---

## Obsah

1. [Základné informácie](#1-základné-informácie)
2. [Opis projektu](#2-opis-projektu)
3. [Používateľské rozhranie](#3-používateľské-rozhranie)
4. [Technické parametre](#4-technické-parametre-modelového-zariadenia)
5. [Implementované funkcie](#5-implementované-funkcie)
6. [Strojárske a hydraulické výpočty](#6-strojárske-a-hydraulické-výpočty)
7. [Použité technológie](#7-použité-technológie)
8. [Štruktúra projektu](#8-štruktúra-projektu)
9. [Inštalácia nástrojov](#9-inštalácia-potrebných-nástrojov)
10. [Lokálne spustenie](#10-lokálne-spustenie-projektu)
11. [Makefile](#11-príkazy-makefile)
12. [Automatizované testovanie](#12-automatizované-testovanie)
13. [GitHub Actions](#13-github-actions--kontinuálna-integrácia)
14. [Správa verzií](#14-správa-verzií)
15. [Integrácia ESP8266](#15-návrh-budúcej-integrácie-esp8266)
16. [Demonštrácia projektu](#16-demonštrácia-projektu)
17. [Obmedzenia](#17-obmedzenia-aktuálnej-verzie)
18. [Ďalší rozvoj](#18-možnosti-ďalšieho-rozvoja)
19. [Záver](#19-záver)

---

## 1. Základné informácie

| Parameter | Hodnota |
|---|---|
| Názov projektu | HydroPress |
| Autor | Marek Jašš |
| Predmet | Laboratórny tréning |
| Rok | 2026 |
| Označenie zariadenia | HP-01 |
| Verzia | 0.1.0 |
| Oblasť | Strojárstvo, hydraulika, automatizácia a IoT |
| Typ projektu | Webový dashboard a softvérová simulácia |
| Cieľová platforma budúcej integrácie | ESP8266 / LittleFS |

**GitHub repozitár:**

https://github.com/Marek858/hydropress

---

## 2. Opis projektu

HydroPress je interaktívna webová aplikácia určená
na monitorovanie a simuláciu prevádzky hydraulického lisu.

Projekt spája poznatky zo strojárstva, hydrauliky,
priemyselnej automatizácie, programovania a technológií
internetu vecí (IoT).

Hlavným cieľom projektu je vytvorenie používateľského
rozhrania, prostredníctvom ktorého môže operátor sledovať
prevádzkové veličiny zariadenia, nastavovať technologické
parametre, vykonávať simulované lisovacie cykly
a analyzovať výsledky výroby.

Aplikácia využíva matematický a stavový model hydraulického
lisu, ktorý simuluje pohyb piesta, hydraulický tlak,
lisovaciu silu, teplotu oleja, elektrický príkon
a ďalšie prevádzkové parametre.

Súčasťou systému je diagnostika poruchových stavov,
automatické zastavenie simulácie pri kritických hodnotách,
grafické zobrazovanie meraných veličín a evidencia výroby.

Projekt je navrhnutý ako základ budúceho IoT systému
s možnosťou prepojenia s vývojovou doskou ESP8266.

Na spustenie aktuálnej verzie nie je potrebný
fyzický hydraulický lis ani vývojová doska.

> HydroPress je vzdelávacia softvérová simulácia.
> Nie je určený na priame riadenie skutočného stroja
> a nenahrádza certifikovaný bezpečnostný systém.

---

## 3. Používateľské rozhranie

![Hlavný panel HydroPress](docs/images/01-dashboard.png)

Webové rozhranie využíva tmavý priemyselný dizajn,
responzívne usporiadanie, farebnú indikáciu prevádzkových
stavov a dynamické zobrazovanie údajov.

Používateľské rozhranie je rozdelené na nasledujúce časti:

- Hlavný informačný panel zariadenia.
- Monitorovanie prevádzkových veličín.
- Ovládanie hydraulického lisu.
- Animovanú vizualizáciu zariadenia.
- Technické parametre modelového lisu.
- Dynamické grafy meraných veličín.
- Diagnostiku a históriu alarmov.
- Výrobnú evidenciu a štatistiky.
- Export výrobných údajov.
- JSON reprezentáciu aktuálneho stavu zariadenia.

Rozhranie je navrhnuté pre používanie na počítačoch,
tabletoch a mobilných zariadeniach.

---

## 4. Technické parametre modelového zariadenia

| Parameter | Hodnota |
|---|---:|
| Označenie zariadenia | HP-01 |
| Priemer piesta | 100 mm |
| Plocha piesta | 7 853,98 mm² |
| Maximálny modelový tlak | 200 bar |
| Maximálny zdvih piesta | 200 mm |
| Maximálna teoretická sila | 157,08 kN |
| Nastaviteľná lisovacia sila | 10 – 150 kN |
| Krok nastavenia sily v rozhraní | 5 kN |
| Nastaviteľný zdvih | 20 – 200 mm |
| Krok nastavenia zdvihu v rozhraní | 5 mm |
| Prietok čerpadla | 20 l/min |
| Prietok pri lisovaní | 5 l/min |
| Prietok počas výdrže | 1 l/min |
| Modelová účinnosť pohonu | 85 % |
| Výdrž pod tlakom | 3 s |
| Okolitá teplota | 23 °C |
| Počiatočná hladina oleja | 85 % |
| Príkon chladenia | 0,15 kW |
| Interval aktualizácie | 1000 ms |

Uvedené parametre predstavujú návrhové hodnoty
fiktívneho hydraulického lisu HP-01.

Nejde o technické parametre konkrétneho
komerčne vyrábaného hydraulického lisu.

---

## 5. Implementované funkcie

### 5.1 Monitorovanie prevádzkových veličín

Aplikácia automaticky aktualizuje osem prevádzkových veličín:

| Veličina | Jednotka |
|---|---|
| Hydraulický tlak | bar |
| Lisovacia sila | kN |
| Teplota hydraulického oleja | °C |
| Hladina hydraulického oleja | % |
| Poloha piesta | mm |
| Rýchlosť piesta | mm/s |
| Elektrický príkon | kW |
| Počet dokončených cyklov | ks |

Hodnoty sa aktualizujú automaticky v intervale jednej
simulovanej sekundy bez potreby obnovenia webovej stránky.

Rozhranie zobrazuje aj aktuálny prevádzkový stav,
fázu technologického cyklu a čas poslednej aktualizácie.

---

### 5.2 Ovládanie zariadenia

Aplikácia obsahuje nasledujúce ovládacie prvky:

- Nezávislé zapnutie a vypnutie hydraulického čerpadla.
- Nezávislé zapnutie a vypnutie chladenia oleja.
- Nastavenie požadovanej lisovacej sily.
- Nastavenie požadovaného zdvihu piesta.
- Spustenie automatického lisovacieho cyklu.
- Zastavenie simulácie pomocou STOP.
- Aktiváciu a deaktiváciu simulovaného úniku oleja.
- Doplnenie hydraulického oleja.
- Reset poruchového stavu.
- Reset počítadla a histórie výroby.
- Export výrobných údajov do CSV.

Nastavenie technologických parametrov je realizované
pomocou interaktívnych posuvníkov.

Pri zmene požadovanej lisovacej sily sa automaticky
prepočíta potrebný teoretický hydraulický tlak.

![Nastavenie technologických parametrov](docs/images/06-control-settings.png)

Ovládacie prvky sú dynamicky aktivované alebo blokované
podľa aktuálneho stavu zariadenia.

Systém kontroluje platnosť vstupných hodnôt a zabraňuje
vykonávaniu nepovolených operácií.

---

### 5.3 Automatický lisovací cyklus

Simulácia využíva stavový model technologického procesu.

Automatický lisovací cyklus pozostáva z nasledujúcich fáz:

1. Pripravenosť zariadenia.
2. Približovanie piesta k obrobku.
3. Lisovanie.
4. Výdrž pod tlakom.
5. Návrat piesta do nulovej polohy.
6. Dokončenie cyklu a uloženie výrobného záznamu.

```mermaid
flowchart TD
    A[Pripravený stav] --> B[Spustenie cyklu]
    B --> C[Približovanie piesta]
    C --> D[Lisovanie]
    D --> E[Výdrž pod tlakom]
    E --> F[Návrat piesta]
    F --> G[Dokončenie cyklu]
    G --> A

    C -. STOP alebo porucha .-> H[Zastavenie simulácie]
    D -. STOP alebo porucha .-> H
    E -. STOP alebo porucha .-> H
    F -. STOP alebo porucha .-> H
```

Počas približovania sa piest pohybuje vyššou rýchlosťou.

Po dosiahnutí modelovej kontaktnej polohy sa rýchlosť
zníži a postupne narastá lisovacia sila.

Po dosiahnutí požadovaného zdvihu nasleduje výdrž
pod tlakom a následný návrat piesta do nulovej polohy.

Pri úspešnom dokončení sa zvýši počítadlo vyrobených
kusov a vytvorí sa výrobný záznam.

Pri prerušení cyklu sa počet dokončených cyklov nezvyšuje.

---

### 5.4 Animovaná vizualizácia hydraulického lisu

![Ovládanie a animácia hydraulického lisu](docs/images/02-press-cycle.png)

Pohyb hydraulického piesta je zobrazovaný pomocou
vektorovej grafiky SVG.

Animácia reaguje na vypočítanú polohu piesta,
aktuálnu fázu technologického cyklu a stav jednotlivých
komponentov zariadenia.

Vizualizácia umožňuje sledovať:

- Pohyb hydraulického piesta.
- Aktuálnu polohu lisovacej dosky.
- Približovanie k obrobku.
- Modelovú deformáciu obrobku.
- Návrat piesta.
- Stav hydraulického čerpadla.
- Stav chladenia.
- Hladinu hydraulického oleja.

Vektorová grafika umožňuje škálovanie vizualizácie
pri rôznych rozmeroch obrazovky.

---

### 5.5 Dynamické technické grafy

![Dynamické technické grafy](docs/images/03-measurement-charts.png)

Pomocou technológie HTML Canvas sú zobrazované
tri dynamické technické grafy:

1. Priebeh lisovacej sily v čase.
2. Priebeh hydraulického tlaku v čase.
3. Priebeh polohy piesta v čase.

Údaje sú zaznamenávané počas simulovaného
lisovacieho cyklu.

Po dokončení cyklu zostávajú namerané priebehy
dostupné na ďalšie vyhodnotenie.

Súčasťou grafickej analýzy je súhrn merania:

- Maximálna dosiahnutá lisovacia sila.
- Maximálny hydraulický tlak.
- Maximálna poloha piesta.
- Trvanie merania.
- Stav dokončenia alebo prerušenia merania.

Grafy sú vytvorené bez použitia externých
grafických JavaScript knižníc.

---

### 5.6 Diagnostika a alarmy

Diagnostický systém automaticky vyhodnocuje
prevádzkové podmienky hydraulického lisu.

Rozlišuje tri úrovne závažnosti:

| Úroveň | Význam | Reakcia |
|---|---|---|
| NORMAL | Normálny stav | Bežná prevádzka |
| WARNING | Varovanie | Upozornenie operátora |
| CRITICAL | Kritická porucha | Automatické zastavenie simulácie |

Modelové diagnostické hranice:

| Veličina | Normálny stav | Varovanie | Kritická porucha |
|---|---|---|---|
| Teplota oleja | pod 55 °C | 55 až pod 70 °C | od 70 °C |
| Hladina oleja | nad 40 % | nad 20 % až 40 % | 20 % a menej |

Diagnostické udalosti obsahujú:

- Čas vzniku alarmu.
- Identifikačný kód alarmu.
- Úroveň závažnosti.
- Textový opis poruchového stavu.

Systém uchováva posledných 100 diagnostických udalostí.

Rovnaké aktívne alarmy sa nezaznamenávajú
opakovane pri každej aktualizácii simulácie.

![História alarmov a diagnostika](docs/images/04-fault-diagnostics.png)

#### Simulácia úniku hydraulického oleja

Pri zapnutom hydraulickom čerpadle a aktivovanej
simulácii úniku klesá hladina oleja o 5 percentuálnych
bodov za simulovanú sekundu.

Pri počiatočnej hladine 85 %:

- Aktivácia úniku vyvolá diagnostické varovanie
  pri najbližšom simulačnom kroku.
- Po deviatich simulačných krokoch dosiahne
  hladina oleja varovnú hranicu 40 %.
- Po trinástich simulačných krokoch dosiahne
  hladina kritickú hranicu 20 %.
- Pri kritickej hladine dôjde k automatickému
  vypnutiu hydraulického čerpadla.

![Indikácia kritickej poruchy v hlavnom paneli](docs/images/07-machine-fault.png)

#### Obnovenie prevádzky

Po vzniku kritickej poruchy zostáva zariadenie
zablokované v poruchovom stave.

Na obnovenie prevádzky po simulovanom úniku
je potrebné:

1. Vypnúť simuláciu úniku oleja.
2. Doplniť hydraulický olej.
3. Potvrdiť reset poruchy.
4. Opätovne zapnúť hydraulické čerpadlo.

Ak je piest vysunutý, nasledujúci príkaz START
najskôr zabezpečí jeho návrat do nulovej polohy.

Pri kritickej teplote je potrebné počkať
na ochladenie oleja pod varovnú hranicu.

Po odstránení poruchy sa čerpadlo automaticky nezapína.

Tento princíp predstavuje softvérovú simuláciu
blokovania poruchového stavu.

---

### 5.7 Výrobná evidencia a štatistiky

![Výrobná evidencia a export CSV](docs/images/05-production-history.png)

Po každom úspešne dokončenom lisovacom cykle
sa automaticky vytvorí výrobný záznam.

Každý záznam obsahuje:

- Poradové číslo cyklu.
- Čas dokončenia cyklu.
- Maximálnu dosiahnutú lisovaciu silu.
- Nastavený zdvih piesta.
- Trvanie cyklu.
- Výsledok cyklu.

Aplikácia automaticky vypočítava výrobné štatistiky:

- Celkový počet dokončených cyklov.
- Priemernú maximálnu lisovaciu silu.
- Priemerné trvanie cyklu.
- Najvyššiu dosiahnutú lisovaciu silu.

Štatistiky sily a trvania vychádzajú z uchovávaných
výrobných záznamov.

Systém uchováva maximálne posledných 100 dokončených cyklov.

Výrobnú históriu je možné exportovať do formátu CSV
na ďalšie spracovanie v programe Microsoft Excel,
LibreOffice Calc alebo pomocou Pythonu.

CSV export používa:

- Kódovanie UTF-8 s BOM.
- Bodkočiarku ako oddeľovač.
- Desatinnú čiarku.
- Čas dokončenia vo formáte ISO 8601 v UTC.

Príklad exportovaných údajov:

```csv
"Cyklus";"Cas dokoncenia UTC";"Maximalna sila [kN]";"Zdvih [mm]";"Trvanie [s]";"Vysledok"
"1";"2026-12-05T14:30:12.000Z";"80,00";"120,00";"12,00";"OK"
```

Počítadlo a výrobnú históriu je možné vynulovať
po vypnutí čerpadla a potvrdení používateľa,
pokiaľ zariadenie nie je v poruchovom stave.

Údaje sa uchovávajú v pamäti počas aktuálnej relácie.

---

### 5.8 JSON reprezentácia zariadenia

Aktuálny stav zariadenia je reprezentovaný
štruktúrovaným JavaScript objektom.

Používateľ môže zobraziť jeho JSON reprezentáciu
priamo vo webovom rozhraní.

Dátová štruktúra obsahuje:

- Identifikáciu zariadenia.
- Režim prevádzky.
- Prevádzkový stav.
- Aktuálnu fázu cyklu.
- Senzorové hodnoty.
- Stav čerpadla a chladenia.
- Nastavené technologické parametre.
- Diagnostické informácie.
- Výrobné údaje.
- Čas poslednej aktualizácie.

Zjednodušený príklad dátovej reprezentácie:

```json
{
    "machineId": "HP-01",
    "mode": "simulation",
    "status": "idle",
    "phase": "idle",
    "sensors": {
        "pressure": 0,
        "force": 0,
        "oilTemperature": 23,
        "oilLevel": 85,
        "pistonPosition": 0,
        "pistonSpeed": 0,
        "power": 0
    },
    "devices": {
        "pump": false,
        "cooling": false
    },
    "settings": {
        "targetForce": 80,
        "targetStroke": 120
    },
    "production": {
        "cycleCount": 0,
        "operatingTime": 0
    }
}
```

JSON reprezentácia predstavuje základ
pre budúce prepojenie s IoT zariadením.

---

## 6. Strojárske a hydraulické výpočty

Simulačný model využíva základné fyzikálne vzťahy
z oblasti hydrauliky a mechaniky.

Výpočtové funkcie sú implementované v samostatnom
module `data/calculations.js`.

### 6.1 Plocha piesta

Plocha kruhového prierezu piesta sa vypočíta:

$$
A = \frac{\pi D^2}{4}
$$

Kde:

- A je plocha piesta [mm²].
- D je priemer piesta [mm].

Pre priemer piesta 100 mm:

$$
A = \frac{\pi \cdot 100^2}{4}
$$

$$
A = 7853{,}98\ \mathrm{mm^2}
$$

### 6.2 Hydraulická sila

Základný fyzikálny vzťah:

$$
F = pA
$$

Pri použití tlaku v baroch a plochy v mm²:

$$
F_{\mathrm{kN}} =
\frac{p_{\mathrm{bar}} \cdot 0{,}1
\cdot A_{\mathrm{mm^2}}}{1000}
$$

Pre maximálny modelový tlak 200 bar:

$$
F =
\frac{200 \cdot 0{,}1 \cdot 7853{,}98}{1000}
$$

$$
F = 157{,}08\ \mathrm{kN}
$$

Maximálna teoretická sila modelového
hydraulického lisu je 157,08 kN.

Používateľ môže nastaviť požadovanú silu
v rozsahu od 10 do 150 kN.

### 6.3 Potrebný hydraulický tlak

Potrebný tlak pre požadovanú lisovaciu silu:

$$
p_{\mathrm{bar}} =
\frac{F_{\mathrm{kN}} \cdot 1000}
{0{,}1 \cdot A_{\mathrm{mm^2}}}
$$

Pre požadovanú silu 80 kN:

$$
p =
\frac{80 \cdot 1000}
{0{,}1 \cdot 7853{,}98}
$$

$$
p = 101{,}86\ \mathrm{bar}
$$

### 6.4 Hydraulický výkon

Hydraulický výkon sa vypočíta:

$$
P_h = \frac{pQ}{600}
$$

Kde:

- P_h je hydraulický výkon [kW].
- p je hydraulický tlak [bar].
- Q je objemový prietok [l/min].

Pre tlak 160 bar a prietok 20 l/min:

$$
P_h = \frac{160 \cdot 20}{600}
$$

$$
P_h = 5{,}33\ \mathrm{kW}
$$

### 6.5 Elektrický príkon

Elektrický príkon hydraulického pohonu
sa vypočíta s ohľadom na modelovú účinnosť:

$$
P_e = \frac{P_h}{\eta}
$$

Kde:

- P_e je elektrický príkon [kW].
- P_h je hydraulický výkon [kW].
- Eta je účinnosť pohonu.

Pri modelovej účinnosti 85 %:

$$
P_e = \frac{5{,}3333}{0{,}85}
$$

$$
P_e \approx 6{,}27\ \mathrm{kW}
$$

Pri zapnutom chladení sa k príkonu
pripočítava modelový príkon 0,15 kW.

### 6.6 Rýchlosť piesta

Teoretická rýchlosť piesta sa vypočíta:

$$
v = \frac{Q \cdot 10^6}{60A}
$$

Kde:

- v je rýchlosť piesta [mm/s].
- Q je objemový prietok [l/min].
- A je plocha piesta [mm²].

Pre prietok 20 l/min:

$$
v \approx 42{,}44\ \mathrm{mm/s}
$$

Pre prietok 5 l/min:

$$
v \approx 10{,}61\ \mathrm{mm/s}
$$

### 6.7 Tepelný model

Teplota hydraulického oleja sa mení
v závislosti od modelového príkonu pohonu,
okolitej teploty a intenzity chladenia.

Zapnutie chladenia zvyšuje modelový odvod tepla.

Tepelný model je zjednodušený a slúži
na demonštráciu prevádzkového správania
hydraulického zariadenia.

Všetky uvedené výpočty predstavujú teoretické
alebo zjednodušené modelové hodnoty.

---

## 7. Použité technológie

| Technológia | Účel |
|---|---|
| HTML5 | Štruktúra webového rozhrania |
| CSS3 | Dizajn a responzivita |
| JavaScript ES Modules | Programová logika |
| SVG | Animovaná vizualizácia lisu |
| HTML Canvas | Dynamické technické grafy |
| JSON | Reprezentácia dát |
| CSV | Export výrobných údajov |
| Node.js | Testovanie a zostavenie projektu |
| Python | Lokálny HTTP server a kontrola JSON |
| GNU Make | Automatizácia vývojových činností |
| Git | Správa verzií |
| GitHub | Vzdialený repozitár |
| GitHub Actions | Kontinuálna integrácia |
| Markdown | Projektová dokumentácia |
| Visual Studio Code | Vývojové prostredie |

Projekt nevyužíva externé JavaScript knižnice
ani frontendové frameworky.

---

## 8. Štruktúra projektu

```text
hydropress/
├── .github/
│   └── workflows/
│       └── ci.yml
├── data/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── calculations.js
│   ├── simulation.js
│   ├── visualization.js
│   ├── charts.js
│   └── history.js
├── docs/
│   └── images/
│       ├── 01-dashboard.png
│       ├── 02-press-cycle.png
│       ├── 03-measurement-charts.png
│       ├── 04-fault-diagnostics.png
│       ├── 05-production-history.png
│       ├── 06-control-settings.png
│       └── 07-machine-fault.png
├── tests/
│   ├── calculations.test.js
│   ├── simulation.test.js
│   └── history.test.js
├── dist/
├── .gitignore
├── Makefile
├── package.json
└── README.md
```

Adresár `dist/` je generovaný automaticky
pomocou príkazu `make build`.

Nie je súčasťou zdrojového kódu ani Git histórie.

### 8.1 Zodpovednosť JavaScript modulov

| Súbor | Zodpovednosť |
|---|---|
| app.js | Používateľské rozhranie a udalosti |
| calculations.js | Hydraulické a strojárske výpočty |
| simulation.js | Stav zariadenia, simulácia a diagnostika |
| visualization.js | Animovaná SVG vizualizácia |
| charts.js | Zber údajov a vykresľovanie grafov |
| history.js | Výrobná evidencia, štatistiky a CSV |

### 8.2 Architektúra aplikácie

```mermaid
flowchart TD
    A[Používateľ]
    B[HTML a CSS rozhranie]
    C[app.js]
    D[simulation.js]
    E[calculations.js]
    F[visualization.js]
    G[charts.js]
    H[history.js]
    I[JSON stav zariadenia]
    J[CSV export]

    A --> B
    B <--> C
    C <--> D
    D --> E
    C --> F
    C --> G
    C --> H
    D --> I
    H --> J
```

Modulárna architektúra umožňuje jednoduchšiu
údržbu, testovanie a budúce rozširovanie projektu.

Webové súbory sú uložené v adresári `data/`
pre budúcu integráciu súborového systému LittleFS.

---

## 9. Inštalácia potrebných nástrojov

Na vývoj a testovanie projektu sú potrebné:

- Git.
- Node.js 24 alebo kompatibilná novšia verzia.
- Python 3.12 alebo kompatibilná novšia verzia.
- GNU Make.
- Moderný webový prehliadač.

### 9.1 Windows

Nástroje je možné nainštalovať
z oficiálnych webových stránok:

- Git: https://git-scm.com/
- Node.js: https://nodejs.org/
- Python: https://www.python.org/
- Visual Studio Code: https://code.visualstudio.com/

GNU Make je možné nainštalovať pomocou WinGet:

```powershell
winget install --id GnuWin32.Make -e
```

Po inštalácii musí byť adresár obsahujúci `make.exe`
zahrnutý v systémovej alebo používateľskej
premennej prostredia PATH.

### 9.2 Linux

Git, Python a GNU Make je možné
nainštalovať prostredníctvom správcu balíkov.

Príklad pre Ubuntu:

```bash
sudo apt update
sudo apt install git python3 make
```

Node.js je potrebné nainštalovať v kompatibilnej
verzii podľa oficiálnych inštalačných postupov.

### 9.3 Overenie inštalácie

```bash
git --version
node --version
python --version
make --version
```

Ak je Python v Linuxe dostupný iba ako `python3`,
je možné použiť napríklad:

```bash
make run PYTHON=python3
```

Na projekte nie je potrebné vykonávať
`npm install`, pretože neobsahuje externé balíčky.

---

## 10. Lokálne spustenie projektu

### 10.1 Naklonovanie repozitára

```bash
git clone https://github.com/Marek858/hydropress.git
cd hydropress
```

### 10.2 Spustenie webového servera

```bash
make run
```

V internetovom prehliadači otvorte:

http://localhost:8000

### 10.3 Alternatívne spustenie

Projekt je možné spustiť aj bez Makefile:

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory data
```

Ak je port 8000 obsadený, použite iný port:

```bash
make run PORT=8080
```

Aplikácia bude dostupná na adrese:

http://localhost:8080

Webový server zastavíte kombináciou `Ctrl + C`.

Aplikáciu je potrebné spúšťať prostredníctvom
HTTP servera z dôvodu používania JavaScript modulov.

### 10.4 Odporúčanie pre Windows

Pri problémoch s odstraňovaním generovaného adresára
`dist/` je potrebné skontrolovať, či nie je blokovaný
webovým serverom alebo iným procesom.

Synchronizované priečinky, napríklad OneDrive,
môžu dočasne obmedziť súborové operácie.

V takom prípade je vhodné zastaviť webový server
alebo projekt uložiť mimo synchronizovaného priečinka.

---

## 11. Príkazy Makefile

Makefile automatizuje základné vývojové činnosti.

| Príkaz | Funkcia |
|---|---|
| make help | Zobrazenie dostupných príkazov |
| make run | Spustenie lokálneho webového servera |
| make check | Kontrola syntaxe JavaScriptu a JSON |
| make test | Spustenie automatizovaných testov |
| make build | Vytvorenie distribučnej verzie |
| make clean | Odstránenie generovanej distribúcie |

### 11.1 Kontrola zdrojového kódu

```bash
make check
```

Príkaz kontroluje syntax JavaScript modulov,
testovacích súborov a konfigurácie package.json.

### 11.2 Automatizované testovanie

```bash
make test
```

### 11.3 Zostavenie projektu

```bash
make build
```

Distribučná verzia sa vytvorí v adresári `dist/`.

Pred vytvorením novej distribúcie sa odstráni
predchádzajúca generovaná verzia.

Kopírovanie a odstraňovanie súborov je realizované
prostredníctvom vstavaného modulu Node.js `fs`,
čo umožňuje kompatibilitu s Windowsom aj Linuxom.

### 11.4 Odstránenie generovaných súborov

```bash
make clean
```

Príkaz odstráni adresár `dist/`.

Zdrojové súbory v adresári `data/` zostanú zachované.

### 11.5 Kompletná vývojová kontrola

```bash
make check
make test
make build
```

Jednotlivé ciele Makefile sú označené
pomocou `.PHONY`.

Generované súbory sú vylúčené zo správy verzií
prostredníctvom súboru `.gitignore`.

---

## 12. Automatizované testovanie

Projekt využíva vstavaný testovací nástroj Node.js
`node:test` a modul `node:assert/strict`.

Testovacia sada obsahuje 24 automatizovaných testov.

| Oblasť | Počet testov |
|---|---:|
| Hydraulické výpočty | 8 |
| Simulácia, ovládanie a diagnostika | 14 |
| Výrobná evidencia a CSV | 2 |
| **Celkovo** | **24** |

### 12.1 Zoznam automatizovaných testov

| Číslo | Testovaná funkcionalita |
|---:|---|
| 01 | Výpočet plochy piesta |
| 02 | Výpočet maximálnej hydraulickej sily |
| 03 | Výpočet potrebného tlaku |
| 04 | Výpočet hydraulického výkonu |
| 05 | Výpočet elektrického príkonu |
| 06 | Výpočet rýchlosti piesta |
| 07 | Zamietnutie neplatných fyzikálnych vstupov |
| 08 | Zamietnutie neplatnej účinnosti |
| 09 | Inicializácia zariadenia |
| 10 | Nezávislé ovládanie čerpadla a chladenia |
| 11 | Platné technologické nastavenia |
| 12 | Neplatné technologické nastavenia |
| 13 | Blokovanie štartu pri vypnutom čerpadle |
| 14 | Dokončenie lisovacieho cyklu |
| 15 | Blokovanie nastavení počas cyklu |
| 16 | Prerušenie cyklu a návrat piesta |
| 17 | Varovná hladina a neopakovanie alarmov |
| 18 | Kritický únik oleja a obnovenie prevádzky |
| 19 | Kritická teplota oleja |
| 20 | Účinok chladenia |
| 21 | Reset počítadla výroby |
| 22 | JSON serializácia |
| 23 | Výrobné štatistiky |
| 24 | Formátovanie a export CSV |

### 12.2 Spustenie testov

```bash
make test
```

Alternatívne:

```bash
node --test
```

Prípadne pomocou npm:

```bash
npm test
```

Vo Windows PowerShelli je pri obmedzení
spúšťania skriptov možné použiť:

```powershell
npm.cmd test
```

### 12.3 Výsledky testovania

Pri lokálnom overení úspešne prešlo
všetkých 24 automatizovaných testov.

```text
tests 24
pass 24
fail 0
cancelled 0
skipped 0
todo 0
```

Automatizované testy nevyžadujú fyzické zariadenie
ani webový prehliadač.

Testujú výpočtovú a programovú logiku aplikácie.

Grafické rozhranie, responzivita a interakcie
v prehliadači sú predmetom manuálnej kontroly.

---

## 13. GitHub Actions – kontinuálna integrácia

Konfigurácia CI procesu sa nachádza v súbore:

`.github/workflows/ci.yml`

Workflow sa automaticky spúšťa pri udalostiach:

- push
- pull_request

Podporované je aj manuálne spustenie
prostredníctvom workflow_dispatch.

### 13.1 Prostredie CI

| Parameter | Hodnota |
|---|---|
| Operačný systém | Ubuntu 24.04 |
| Node.js | 24 |
| Python | 3.12 |
| Automatizácia | GNU Make |
| Názov workflow | HydroPress CI |

### 13.2 Priebeh automatizovaného procesu

```mermaid
flowchart TD
    A[Push alebo Pull Request]
    B[Checkout repozitára]
    C[Príprava vývojového prostredia]
    D[make check]
    E[make test]
    F[make build]
    G[Kontrola distribučných súborov]
    H[Upload artefaktu]
    I[CI SUCCESS]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

CI proces vykonáva:

1. Získanie aktuálneho zdrojového kódu.
2. Prípravu Node.js a Pythonu.
3. Kontrolu vývojového prostredia.
4. Kontrolu syntaxe pomocou `make check`.
5. Spustenie testov pomocou `make test`.
6. Zostavenie projektu pomocou `make build`.
7. Kontrolu distribučných súborov.
8. Nahratie distribučného artefaktu.

Pri zlyhaní niektorej kontroly sa CI proces
ukončí neúspešne.

### 13.3 Distribučný artefakt

Po úspešnom vykonaní workflow vznikne artefakt:

`hydropress-distribution`

Obsahuje zostavenú webovú aplikáciu
z adresára `dist/`.

Artefakt sa uchováva 30 dní.

### 13.4 Výsledky CI

Úspešné vykonanie CI bolo overené
pri udalostiach push a pull_request.

Aktuálny stav hlavnej vetvy je zobrazený
pomocou CI odznaku v úvode dokumentácie.

História automatizovaných kontrol je dostupná na:

https://github.com/Marek858/hydropress/actions

---

## 14. Správa verzií

Projekt využíva Git a vzdialený repozitár GitHub.

Vývojové vetvy:

| Vetva | Účel |
|---|---|
| main | Hlavná verzia projektu |
| feature/dashboard | Vývoj rozhrania a funkcionality |
| docs/project-documentation | Projektová dokumentácia |

Vývoj prebiehal postupným vytváraním
samostatných funkčných celkov.

Jednotlivé etapy boli zaznamenávané
prostredníctvom zmysluplných Git commitov.

Vývojová vetva feature/dashboard bola zlúčená
do hlavnej vetvy prostredníctvom Pull Requestu
a klasického merge commitu.

Tým bola zachovaná kompletná história vývoja.

Históriu projektu je možné zobraziť príkazom:

```bash
git log --oneline --graph --all
```

Zoznam vývojových vetiev:

```bash
git branch -a
```

Stav pracovného priečinka:

```bash
git status
```

---

## 15. Návrh budúcej integrácie ESP8266

Webová aplikácia je pripravená ako základ
budúceho IoT monitorovacieho systému.

Cieľom ďalšieho vývoja je nahradenie simulovaných
prevádzkových veličín údajmi získavanými
z fyzických snímačov.

### 15.1 Navrhovaná architektúra

```mermaid
flowchart TD
    A[Snímače hydraulického zariadenia]
    B[Úprava a izolácia signálov]
    C[ESP8266]
    D[Wi-Fi a HTTP API]
    E[Webový dashboard HydroPress]
    F[LittleFS]

    A --> B
    B --> C
    C --> D
    D --> E
    F --> C
```

### 15.2 Navrhované komponenty

- Vývojová doska ESP8266.
- Priemyselný snímač hydraulického tlaku.
- Snímač teploty hydraulického oleja.
- Snímač hladiny oleja.
- Snímač polohy hydraulického piesta.
- Vhodný externý analógovo-digitálny prevodník.
- Napájacie rozhranie.
- Galvanicky oddelené signálové rozhranie.

Konkrétne komponenty je potrebné zvoliť podľa
technických parametrov skutočného zariadenia.

### 15.3 Integrácia LittleFS

Obsah adresára `data/` je navrhnutý
pre budúce uloženie do súborového systému
LittleFS na vývojovej doske ESP8266.

ESP8266 bude poskytovať statické webové súbory
a dátové rozhranie dostupné prostredníctvom Wi-Fi.

Pred nasadením bude potrebné overiť dostupnú
kapacitu pamäte, veľkosť súborového systému
a správnu obsluhu JavaScript modulov.

### 15.4 Navrhované HTTP API

| Metóda | Endpoint | Účel |
|---|---|---|
| GET | /api/state | Získanie aktuálneho stavu |
| GET | /api/sensors | Získanie údajov snímačov |
| GET | /api/diagnostics | Diagnostické informácie |
| GET | /api/history | Výrobné záznamy |

Simulované hodnoty bude možné v budúcnosti
nahradiť údajmi získavanými prostredníctvom
HTTP API vo formáte JSON.

Samotné API ani firmvér ESP8266 nie sú
súčasťou aktuálnej softvérovej verzie.

### 15.5 Bezpečnostné obmedzenia

ESP8266 je navrhovaný primárne
na monitorovanie a prenos prevádzkových údajov.

Pri reálnom hydraulickom lise musí byť riadenie,
núdzové zastavenie, ochrana obsluhy a ostatné
bezpečnostné funkcie realizované samostatným
vhodným priemyselným riadiacim a bezpečnostným systémom.

Webová aplikácia ani vývojová doska ESP8266
nenahrádzajú bezpečnostné obvody stroja.

---

## 16. Demonštrácia projektu

### 16.1 Bežný lisovací cyklus

1. Spustite aplikáciu pomocou `make run`.
2. Otvorte webové rozhranie v prehliadači.
3. Zapnite hydraulické čerpadlo.
4. Nastavte požadovanú silu na 80 kN.
5. Nastavte zdvih piesta na 120 mm.
6. Spustite lisovací cyklus.
7. Sledujte animáciu a prevádzkové veličiny.
8. Po dokončení skontrolujte technické grafy.
9. Skontrolujte vytvorený výrobný záznam.

Pri uvedenom nastavení je modelové trvanie cyklu
približne 12 simulačných sekúnd.

Maximálna dosiahnutá sila je približne 80 kN
a potrebný tlak približne 101,86 bar.

### 16.2 Demonštrácia poruchového stavu

Pri počiatočnej hladine oleja 85 %:

1. Nastavte zdvih piesta na 200 mm.
2. Zapnite hydraulické čerpadlo.
3. Spustite lisovací cyklus.
4. Bezprostredne aktivujte simuláciu úniku oleja.
5. Sledujte pokles hladiny a vznik alarmov.
6. Overte automatické vypnutie čerpadla
   pri kritickej hladine 20 %.
7. Vyskúšajte predčasný reset poruchy.
8. Vypnite simuláciu úniku.
9. Doplňte hydraulický olej.
10. Potvrďte reset poruchového stavu.
11. Opätovne zapnite čerpadlo.
12. Ak je piest vysunutý, spustite jeho návrat.

Týmto postupom je možné demonštrovať
diagnostiku, blokovanie poruchy a obnovenie
simulovanej prevádzky.

### 16.3 Demonštrácia výrobnej evidencie

1. Dokončite niekoľko lisovacích cyklov.
2. Zmeňte požadovanú silu a zdvih.
3. Sledujte aktualizáciu výrobnej histórie.
4. Skontrolujte súhrnné výrobné štatistiky.
5. Exportujte údaje do CSV.
6. Vypnite hydraulické čerpadlo.
7. Vykonajte reset počítadla a histórie.

### 16.4 Demonštrácia automatizácie

V termináli vykonajte:

```bash
make help
make check
make test
make build
make clean
```

Následne zobrazte výsledky CI
v sekcii GitHub Actions.

---

## 17. Obmedzenia aktuálnej verzie

- Prevádzkové údaje vznikajú softvérovou simuláciou.
- Tepelný model je zjednodušený.
- Hydraulické výpočty predstavujú teoretické hodnoty.
- Model nezohľadňuje všetky mechanické a hydraulické straty.
- Simulácia využíva diskrétny časový krok jednej sekundy.
- Skutočný interval aktualizácie prehliadača sa môže líšiť.
- Výrobná história je uložená v pamäti prehliadača.
- Po obnovení stránky sa simulačný stav inicializuje.
- Uchováva sa maximálne 100 výrobných záznamov.
- Uchováva sa maximálne 100 diagnostických udalostí.
- Export CSV slúži na uchovanie výrobných výsledkov.
- Fyzická integrácia ESP8266 zatiaľ nie je realizovaná.
- Modelové diagnostické hranice nie sú certifikovanými
  bezpečnostnými limitmi skutočného zariadenia.

Projekt nepredstavuje plnohodnotný fyzikálny
digitálny model konkrétneho hydraulického lisu.

---

## 18. Možnosti ďalšieho rozvoja

V budúcnosti je možné projekt rozšíriť o:

- Pripojenie fyzických snímačov.
- Implementáciu firmvéru ESP8266.
- Prenos údajov prostredníctvom HTTP alebo MQTT.
- Trvalé ukladanie histórie výroby.
- Databázu diagnostických udalostí.
- Rozšírený tepelný model hydraulického systému.
- Výpočet spotrebovanej elektrickej energie.
- Analýzu energetickej efektívnosti.
- Prediktívnu údržbu hydraulických komponentov.
- Vyhodnocovanie produktivity zariadenia.
- Monitorovanie viacerých zariadení.
- Autentifikáciu používateľov.
- Rozšírené priemyselné dátové rozhrania.

---

## 19. Záver

HydroPress predstavuje funkčný softvérový model
moderného monitorovacieho systému hydraulického lisu.

Projekt demonštruje prepojenie strojárskych
a hydraulických výpočtov, automatizácie technologických
procesov, webových technológií, správy verzií
a automatizovaného testovania.

Výsledná aplikácia umožňuje monitorovanie
prevádzkových veličín, nastavovanie technologických
parametrov, simuláciu automatického lisovacieho cyklu,
diagnostiku poruchových stavov a vyhodnocovanie výroby.

Vďaka modulárnej architektúre, automatizovaným testom,
Makefile a kontinuálnej integrácii je projekt
pripravený na ďalšie rozširovanie.

HydroPress vytvára základ pre budúcu integráciu
s vývojovou doskou ESP8266 a praktické využitie
v oblasti priemyselného monitorovania.

---

**HydroPress | Laboratórny tréning | 2026**
