/* ==================================================
   HYDROPRESS - Visualization module
   Dynamicka SVG vizualizacia hydraulickeho lisu
   ================================================== */

import { MACHINE_CONFIG } from "./simulation.js";


/* 1. Parametre grafickeho modelu */

const SCALE = 0.8;
const BASE_POSITION = 125;
const ANIMATION_DURATION = 650;

let displayedPosition = 0;
let targetPosition = 0;
let fixtureStroke = 120;

let animationId = null;


/* 2. Pomocne funkcie */

function setAttribute(id, attribute, value) {

    document
        .getElementById(id)
        .setAttribute(attribute, String(value));

}

function setText(id, value) {

    document.getElementById(id).textContent = value;

}

function clamp(value, minimum, maximum) {

    return Math.max(minimum, Math.min(maximum, value));

}

function formatNumber(value) {

    return value.toLocaleString("sk-SK", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    });

}


/* 3. Vykreslenie mechanickeho pohybu */

function drawPiston(position) {

    const movement = position * SCALE;

    // Predlzenie piestnice.
    setAttribute(
        "piston-rod",
        "height",
        20 + movement
    );

    // Posunutie lisovacej dosky.
    setAttribute(
        "press-plate",
        "y",
        113 + movement
    );

    // Posunutie ukazovatela na stupnici.
    setAttribute(
        "position-indicator",
        "transform",
        `translate(0 ${movement})`
    );


    /* Vizualizacia deformacie suciastky */

    const contactPosition =
        fixtureStroke * MACHINE_CONFIG.contactRatio;

    const initialTop =
        BASE_POSITION + contactPosition * SCALE;

    const supportTop =
        BASE_POSITION + fixtureStroke * SCALE + 20;

    const plateBottom =
        BASE_POSITION + movement;

    const workpieceTop = Math.min(
        supportTop - 8,
        Math.max(initialTop, plateBottom)
    );

    setAttribute(
        "workpiece",
        "y",
        workpieceTop
    );

    setAttribute(
        "workpiece",
        "height",
        supportTop - workpieceTop
    );

    setAttribute(
        "workpiece-support",
        "y",
        supportTop
    );

    setAttribute(
        "workpiece-support",
        "height",
        327 - supportTop
    );

}


/* 4. Plynula animacia piesta */

function animatePiston(position, immediate = false) {

    const nextPosition = clamp(
        position,
        0,
        MACHINE_CONFIG.maximumStroke
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Pri zastaveni alebo obmedzeni animacii
    // zobrazime aktualnu polohu okamzite.
    if (immediate || reducedMotion) {

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        targetPosition = nextPosition;
        displayedPosition = nextPosition;

        drawPiston(displayedPosition);

        return;

    }

    // Ak sa poloha nezmenila, nespustame novu animaciu.
    if (nextPosition === targetPosition) {

        drawPiston(displayedPosition);

        return;

    }

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    targetPosition = nextPosition;

    const startPosition = displayedPosition;
    const startTime = performance.now();

    function animate(currentTime) {

        const progress = clamp(
            (currentTime - startTime) / ANIMATION_DURATION,
            0,
            1
        );

        displayedPosition =
            startPosition
            + (targetPosition - startPosition) * progress;

        drawPiston(displayedPosition);

        if (progress < 1) {

            animationId = requestAnimationFrame(animate);

        } else {

            animationId = null;

        }

    }

    animationId = requestAnimationFrame(animate);

}


/* 5. Vizualizacia hydraulickeho systemu */

function renderHydraulics(state) {

    const pumpActive = state.devices.pump;
    const coolingActive = state.devices.cooling;

    const pumpColor = pumpActive
        ? "#f59e0b"
        : "#64748b";

    const coolingColor = coolingActive
        ? "#38bdf8"
        : "#64748b";

    setAttribute(
        "hydraulic-lines",
        "stroke",
        pumpActive ? "#f59e0b" : "#475569"
    );

    setAttribute(
        "pump-arrow",
        "fill",
        pumpColor
    );

    document
        .getElementById("pump-symbol")
        .classList.toggle("component-active", pumpActive);

    document
        .getElementById("cooling-symbol")
        .classList.toggle("component-active", coolingActive);

    setAttribute(
        "cooling-fan",
        "stroke",
        coolingColor
    );

    setAttribute(
        "cylinder-pressure",
        "fill",
        pumpColor
    );

    // Graficke zobrazenie hladiny oleja.
    const oilLevel = clamp(
        state.sensors.oilLevel,
        0,
        100
    );

    const fillHeight = oilLevel / 100 * 40;

    setAttribute(
        "oil-fill",
        "height",
        fillHeight
    );

    setAttribute(
        "oil-fill",
        "y",
        329 - fillHeight
    );

}


/* 6. Zobrazenie prevadzkovych hodnot */

function renderMeasurements(state) {

    setText(
        "svg-position",
        `${formatNumber(state.sensors.pistonPosition)} mm`
    );

    setText(
        "svg-pressure",
        `${formatNumber(state.sensors.pressure)} bar`
    );

    setText(
        "svg-force",
        `${formatNumber(state.sensors.force)} kN`
    );

}


/* 7. Hlavna funkcia vizualizacie */

export function renderPress(state) {

    // Pocas cyklu pouzivame jeho ulozene nastavenia.
    // Pri zastavenom vysunutom pieste nemenime podperu.

    if (state.activeCycle) {

        fixtureStroke = state.activeCycle.targetStroke;

    } else if (state.sensors.pistonPosition === 0) {

        fixtureStroke = state.settings.targetStroke;

    }

    const immediate =
        state.status === "stopped"
        || state.status === "fault";

    animatePiston(
        state.sensors.pistonPosition,
        immediate
    );

    renderHydraulics(state);

    renderMeasurements(state);

}
