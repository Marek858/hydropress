/* ==================================================
   HYDROPRESS - Simulation module
   Datovy model hydraulickeho lisu HP-01
   ================================================== */


/* 1. Technicke parametre modeloveho lisu */

export const MACHINE_CONFIG = Object.freeze({
    machineId: "HP-01",

    pistonDiameter: 100,
    maximumPressure: 200,
    maximumStroke: 200,
    pumpFlow: 20,
    efficiency: 0.85,

    minimumTargetForce: 10,
    maximumTargetForce: 150,

    minimumTargetStroke: 20,
    maximumTargetStroke: 200,

    ambientTemperature: 23,

    updateInterval: 1000
});


/* 2. Vytvorenie pociatocneho stavu zariadenia */

export function createInitialState() {

    return {

        machineId: MACHINE_CONFIG.machineId,

        mode: "simulation",

        status: "idle",

        phase: "idle",

        sensors: {
            pressure: 0,
            force: 0,
            oilTemperature: MACHINE_CONFIG.ambientTemperature,
            oilLevel: 85,
            pistonPosition: 0,
            pistonSpeed: 0,
            power: 0
        },

        devices: {
            pump: false,
            cooling: false
        },

        settings: {
            targetForce: 80,
            targetStroke: 120
        },

        production: {
            cycleCount: 0,
            operatingTime: 0
        },

        diagnostics: {
            level: "normal",
            message: "Simulacia inicializovana. Lis je vypnuty.",
            alarms: []
        },

        cycleHistory: [],

        lastUpdate: new Date().toISOString()
    };

}


/* 3. Prevod stavu zariadenia do formatu JSON */

export function serializeState(state) {

    return JSON.stringify(state, null, 2);

}


/* 4. Pomocna funkcia na aktualizaciu casu */

function updateTimestamp(state) {

    state.lastUpdate = new Date().toISOString();

}


/* 5. Kontrola povoleneho rozsahu */

export function isValidRange(value, minimum, maximum) {

    return Number.isFinite(value)
        && value >= minimum
        && value <= maximum;

}


/* 6. Nastavenie stavu hydraulickeho cerpadla */

export function setPump(state, enabled) {

    if (typeof enabled !== "boolean") {
        return false;
    }

    state.devices.pump = enabled;

    if (enabled) {

        state.status = "ready";

        state.diagnostics.message =
            "Hydraulické čerpadlo je zapnuté. Lis je pripravený.";

    } else {

        state.status = "idle";

        state.phase = "idle";

        state.sensors.pressure = 0;
        state.sensors.force = 0;
        state.sensors.pistonSpeed = 0;
        state.sensors.power = 0;

        state.diagnostics.message =
            "Hydraulické čerpadlo je vypnuté.";

    }

    updateTimestamp(state);

    return true;

}


/* 7. Nastavenie stavu chladenia */

export function setCooling(state, enabled) {

    if (typeof enabled !== "boolean") {
        return false;
    }

    state.devices.cooling = enabled;

    updateTimestamp(state);

    return true;

}


/* 8. Nastavenie pozadovanej lisovacej sily */

export function setTargetForce(state, value) {

    if (!isValidRange(
        value,
        MACHINE_CONFIG.minimumTargetForce,
        MACHINE_CONFIG.maximumTargetForce
    )) {
        return false;
    }

    state.settings.targetForce = value;

    updateTimestamp(state);

    return true;

}


/* 9. Nastavenie pozadovaneho zdvihu */

export function setTargetStroke(state, value) {

    if (!isValidRange(
        value,
        MACHINE_CONFIG.minimumTargetStroke,
        MACHINE_CONFIG.maximumTargetStroke
    )) {
        return false;
    }

    state.settings.targetStroke = value;

    updateTimestamp(state);

    return true;

}

