/* ==================================================
   HYDROPRESS - Application module
   Prepojenie simulacie a weboveho rozhrania
   ================================================== */

import {
    MACHINE_CONFIG,
    createInitialState,
    serializeState,
    setPump,
    setCooling,
    setTargetForce,
    setTargetStroke,
    startCycle,
    stopCycle,
    updateSimulation,
    setOilLeak,
    refillOil,
    resetFault,
    resetProductionCounter
} from "./simulation.js";

import {
    calculateForce,
    calculatePressure
} from "./calculations.js";

import { renderPress } from "./visualization.js";

import {
    beginCycleChart,
    recordCycleSample,
    renderCycleCharts
} from "./charts.js";

import {
    renderHistory,
    downloadCSV
} from "./history.js";



/* 1. Inicializacia zariadenia */

const state = createInitialState();


/* 2. Slovenske nazvy prevadzkovych stavov */

const STATUS_LABELS = {
    idle: "Vypnutý",
    ready: "Pripravený",
    running: "V prevádzke",
    stopped: "Zastavený",
    fault: "Porucha"
};

const PHASE_LABELS = {
    idle: "Nečinnosť",
    approach: "Približovanie",
    pressing: "Lisovanie",
    holding: "Výdrž pod tlakom",
    returning: "Návrat piesta",
    stopped: "Zastavené"
};


/* 3. Pomocna funkcia na aktualizaciu HTML */

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }

}


/* 4. Formatovanie meranych hodnot */

function formatNumber(value, decimals = 1) {

    return value.toLocaleString("sk-SK", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });

}


/* 5. Zobrazenie hodnot senzorov */

function renderSensors() {

    setText(
        "pressure",
        formatNumber(state.sensors.pressure)
    );

    setText(
        "force",
        formatNumber(state.sensors.force)
    );

    setText(
        "oil-temperature",
        formatNumber(state.sensors.oilTemperature)
    );

    setText(
        "oil-level",
        formatNumber(state.sensors.oilLevel)
    );

    setText(
        "piston-position",
        formatNumber(state.sensors.pistonPosition)
    );

    setText(
        "piston-speed",
        formatNumber(state.sensors.pistonSpeed)
    );

    setText(
        "power",
        formatNumber(state.sensors.power, 2)
    );

    setText(
        "cycle-count",
        state.production.cycleCount
    );

}


/* 6. Zobrazenie stavu komponentov */

function renderDevices() {

    setText(
        "pump-status",
        state.devices.pump ? "Zapnuté" : "Vypnuté"
    );

    setText(
        "cooling-status",
        state.devices.cooling ? "Zapnuté" : "Vypnuté"
    );

    document
        .getElementById("pump-toggle")
        .setAttribute("aria-pressed", String(state.devices.pump));

    document
        .getElementById("cooling-toggle")
        .setAttribute("aria-pressed", String(state.devices.cooling));

}


/* 7. Zobrazenie nastavenych hodnot */

function renderSettings() {

    document.getElementById("target-force").value =
        state.settings.targetForce;

    document.getElementById("target-stroke").value =
        state.settings.targetStroke;

    setText(
        "target-force-value",
        state.settings.targetForce
    );

    setText(
        "target-stroke-value",
        state.settings.targetStroke
    );

}


/* 8. Zobrazenie prevadzkoveho stavu */

function renderMachineStatus() {

    setText(
        "machine-status",
        STATUS_LABELS[state.status] || "Neznámy stav"
    );

    setText(
        "cycle-phase",
        PHASE_LABELS[state.phase] || "Neznáma fáza"
    );

    setText(
        "visualization-phase",
        PHASE_LABELS[state.phase] || "Neznáma fáza"
    );

    setText(
        "last-update",
        new Date(state.lastUpdate).toLocaleTimeString("sk-SK")
    );

}


/* 9. Zobrazenie diagnostiky */

function renderDiagnostics() {

    const element =
        document.getElementById("diagnostic-status");

    if (element.textContent !== state.diagnostics.message) {

        element.textContent =
            state.diagnostics.message;

    }

    element.classList.remove(
        "status-normal",
        "status-warning",
        "status-critical"
    );

    element.classList.add(
        `status-${state.diagnostics.level}`
    );


    /* Farebna indikacia stavu stroja */

    const machineStatus =
        document.getElementById("machine-status");

    machineStatus.classList.remove(
        "status-normal",
        "status-warning",
        "status-critical"
    );

    machineStatus.classList.add(
        `status-${state.diagnostics.level}`
    );


    /* Historia alarmov */

    const alarmList =
        document.getElementById("alarm-list");

    alarmList.replaceChildren();

    state.diagnostics.alarms.forEach((alarm) => {

        const item = document.createElement("li");

        item.dataset.level = alarm.level;

        const time = new Date(alarm.time)
            .toLocaleTimeString("sk-SK");

        item.textContent =
            `[${time}] ${alarm.code}: ${alarm.message}`;

        alarmList.appendChild(item);

    });

}



/* 10. Zobrazenie JSON vystupu */

function renderJSON() {

    setText("json-output", serializeState(state));

}

/* Zobrazenie strojarskych vypoctov */

function renderCalculations() {

    const maximumForce = calculateForce(
        MACHINE_CONFIG.maximumPressure,
        MACHINE_CONFIG.pistonDiameter
    );

    const requiredPressure = calculatePressure(
        state.settings.targetForce,
        MACHINE_CONFIG.pistonDiameter
    );

    setText(
        "maximum-force",
        `${formatNumber(maximumForce, 2)} kN`
    );

    setText(
        "required-pressure",
        formatNumber(requiredPressure, 2)
    );

}
/* Dostupnost ovladacich prvkov */

function renderCycleControls() {

    const running = state.status === "running";
    const fault = state.status === "fault";
    const leak = state.faultSimulation.oilLeak;


    /* Ovladanie hydraulickeho lisu */

    document.getElementById("pump-toggle").disabled =
        fault;

    document.getElementById("start-cycle").disabled =
        !state.devices.pump || running || fault;

    document.getElementById("stop-cycle").disabled =
        fault || (!state.devices.pump && !running);

    document.getElementById("target-force").disabled =
        running || fault;

    document.getElementById("target-stroke").disabled =
        running || fault;

    /* Dostupnost vyrobnych funkcii */

document.getElementById("reset-counter").disabled =
    state.devices.pump
    || running
    || fault
    || state.production.cycleCount === 0;

document.getElementById("export-csv").disabled =
    state.cycleHistory.length === 0;


    /* Simulacia poruchy */

    const leakButton =
        document.getElementById("leak-toggle");

    leakButton.setAttribute(
        "aria-pressed",
        String(leak)
    );

    leakButton.textContent = leak
        ? "Simulácia úniku: ZAP"
        : "Simulácia úniku: VYP";


    /* Servisne funkcie */

    document.getElementById("refill-oil").disabled =
        state.devices.pump || running || leak;

    document.getElementById("reset-fault").disabled =
        !fault;

}

/* 11. Aktualizacia celeho dashboardu */

function renderDashboard() {

    renderSensors();
    renderDevices();
    renderSettings();
    renderMachineStatus();
    renderDiagnostics();
    renderCalculations();
    renderCycleControls();
    renderPress(state);
    renderCycleCharts(state);
    renderHistory(state);
    renderJSON();

}


/* 12. Spracovanie vysledku ovladania */

function handleControlResult(success) {

    renderDashboard();

    setText(
        "control-feedback",
        success ? "" : "Príkaz nie je dostupný alebo vstup je neplatný."
    );

}


/* 13. Ovladanie hydraulickeho cerpadla */

document
    .getElementById("pump-toggle")
    .addEventListener("click", () => {

        const success = setPump(
            state,
            !state.devices.pump
        );

        handleControlResult(success);

    });


/* 14. Ovladanie chladenia oleja */

document
    .getElementById("cooling-toggle")
    .addEventListener("click", () => {

        const success = setCooling(
            state,
            !state.devices.cooling
        );

        handleControlResult(success);

    });


/* 15. Nastavenie pozadovanej lisovacej sily */

document
    .getElementById("target-force")
    .addEventListener("input", (event) => {

        const value = event.target.valueAsNumber;

        const success = setTargetForce(state, value);

        handleControlResult(success);

    });


/* 16. Nastavenie pozadovaneho zdvihu */

document
    .getElementById("target-stroke")
    .addEventListener("input", (event) => {

        const value = event.target.valueAsNumber;

        const success = setTargetStroke(state, value);

        handleControlResult(success);

    });

/* Spustenie lisovacieho cyklu */

/* Spustenie lisovacieho cyklu */

document
    .getElementById("start-cycle")
    .addEventListener("click", () => {

        const success = startCycle(state);

        if (success && state.activeCycle) {

            beginCycleChart(state);

        }

        handleControlResult(success);

    });



/* Zastavenie lisovacieho cyklu */

document
    .getElementById("stop-cycle")
    .addEventListener("click", () => {

        const success = stopCycle(state);

        handleControlResult(success);

    });

    /* Simulacia uniku hydraulickeho oleja */

document
    .getElementById("leak-toggle")
    .addEventListener("click", () => {

        const success = setOilLeak(
            state,
            !state.faultSimulation.oilLeak
        );

        handleControlResult(success);

    });


/* Doplnenie hydraulickeho oleja */

document
    .getElementById("refill-oil")
    .addEventListener("click", () => {

        const success = refillOil(state);

        handleControlResult(success);

    });


/* Reset poruchoveho stavu */

document
    .getElementById("reset-fault")
    .addEventListener("click", () => {

        const success = resetFault(state);

        handleControlResult(success);

        if (!success) {

            setText(
                "control-feedback",
                "Najskôr odstráňte príčinu poruchy."
            );

        }

    });

/* 17. Docasne vypnutie neimplementovanych funkcii */

/* Reset pocitadla a historie vyroby */

document
    .getElementById("reset-counter")
    .addEventListener("click", () => {

        const confirmed = window.confirm(
            "Naozaj chcete vynulovať počítadlo "
            + "a vymazať históriu výroby?"
        );

        if (!confirmed) {
            return;
        }

        const success = resetProductionCounter(state);

        handleControlResult(success);

        if (success) {

            setText("export-feedback", "");

        }

    });


/* Export vyrobnych udajov do CSV */

document
    .getElementById("export-csv")
    .addEventListener("click", () => {

        const success = downloadCSV(
            state.cycleHistory
        );

        setText(
            "export-feedback",
            success
                ? "Export CSV bol pripravený."
                : "Nie sú dostupné žiadne výrobné údaje."
        );

    });



/* 18. Prve spustenie aplikacie */

renderDashboard();

console.log("HydroPress initialized successfully.");
console.log("Machine state:", state);

/* Automaticka aktualizacia simulacie */

setInterval(() => {

    // Zachovanie odkazu na aktualny cyklus.
    const activeCycle = state.activeCycle;

    // Vypocet novych prevadzkovych hodnot.
    updateSimulation(state);

    // Zaznamenanie hodnot do technickych grafov.
    if (activeCycle) {

        recordCycleSample(
            state,
            activeCycle.elapsedSeconds
        );

    }

    // Aktualizacia pouzivatelskeho rozhrania.
    renderDashboard();

}, MACHINE_CONFIG.updateInterval);

