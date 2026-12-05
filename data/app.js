/* ==================================================
   HYDROPRESS - Application module
   Prepojenie simulacie a weboveho rozhrania
   ================================================== */

import {
    createInitialState,
    serializeState
} from "./simulation.js";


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

    const element = document.getElementById("diagnostic-status");

    element.textContent = state.diagnostics.message;

    element.classList.remove(
        "status-normal",
        "status-warning",
        "status-critical"
    );

    element.classList.add(
        `status-${state.diagnostics.level}`
    );

}


/* 10. Zobrazenie JSON vystupu */

function renderJSON() {

    setText("json-output", serializeState(state));

}


/* 11. Aktualizacia celeho dashboardu */

function renderDashboard() {

    renderSensors();
    renderDevices();
    renderSettings();
    renderMachineStatus();
    renderDiagnostics();
    renderJSON();

}


/* 12. Prve spustenie aplikacie */

renderDashboard();

console.log("HydroPress initialized successfully.");
console.log("Machine state:", state);
