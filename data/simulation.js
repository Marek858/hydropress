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
