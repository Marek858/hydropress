/* ==================================================
   HYDROPRESS - Simulation module
   Simulacia technologickeho cyklu hydraulickeho lisu
   ================================================== */

import {
    calculateForce,
    calculatePressure,
    calculatePistonSpeed,
    calculateElectricalPower
} from "./calculations.js";


/* 1. Technicke parametre modeloveho lisu */

export const MACHINE_CONFIG = Object.freeze({

    machineId: "HP-01",

    pistonDiameter: 100,
    maximumPressure: 200,
    maximumStroke: 200,

    pumpFlow: 20,
    pressingFlow: 5,
    holdingFlow: 1,

    efficiency: 0.85,

    minimumTargetForce: 10,
    maximumTargetForce: 150,

    minimumTargetStroke: 20,
    maximumTargetStroke: 200,

    ambientTemperature: 23,

    standbyPressure: 8,
    approachPressure: 10,
    returnPressure: 15,

    contactRatio: 0.8,
    holdingTime: 3,

    coolingPower: 0.15,
    warningTemperature: 55,
    criticalTemperature: 70,

    warningOilLevel: 40,
    criticalOilLevel: 20,

    oilLeakRate: 5,

    updateInterval: 1000

});


/* 2. Pociatocny stav zariadenia */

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
        faultSimulation: {
    oilLeak: false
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
    message: "Simulácia inicializovaná. Lis je vypnutý.",
    activeCodes: [],
    alarms: []
},

        activeCycle: null,

        cycleHistory: [],

        lastUpdate: new Date().toISOString()

    };

}


/* 3. JSON reprezentacia zariadenia */

export function serializeState(state) {

    return JSON.stringify(state, null, 2);

}


/* 4. Aktualizacia casu */

function updateTimestamp(state) {

    state.lastUpdate = new Date().toISOString();

}


/* 5. Validacia rozsahu */

export function isValidRange(value, minimum, maximum) {

    return Number.isFinite(value)
        && value >= minimum
        && value <= maximum;

}


/* 6. Ovladanie hydraulickeho cerpadla */

export function setPump(state, enabled) {
    if (state.status === "fault") {
    return false;
}

    if (typeof enabled !== "boolean") {
        return false;
    }

    if (state.devices.pump === enabled) {
        return true;
    }

    if (!enabled && (
        state.status === "running"
        || state.sensors.pistonPosition > 0
    )) {
        return stopCycle(state);
    }

    state.devices.pump = enabled;

    if (enabled) {

        state.status = "ready";

        state.phase = state.sensors.pistonPosition > 0
            ? "stopped"
            : "idle";

        state.diagnostics.message =
            "Čerpadlo je zapnuté. Lis je pripravený.";

    } else {

        state.status = "idle";
        state.phase = "idle";

        state.sensors.pressure = 0;
        state.sensors.force = 0;
        state.sensors.pistonSpeed = 0;

        state.sensors.power = state.devices.cooling
            ? MACHINE_CONFIG.coolingPower
            : 0;

        state.diagnostics.message =
            "Hydraulické čerpadlo je vypnuté.";

    }

    updateTimestamp(state);

    return true;

}


/* 7. Ovladanie chladenia */

export function setCooling(state, enabled) {

    if (typeof enabled !== "boolean") {
        return false;
    }

    state.devices.cooling = enabled;

    updateTimestamp(state);

    return true;

}


/* 8. Nastavenie lisovacej sily */

export function setTargetForce(state, value) {

    if (
        state.status === "running"
        || !isValidRange(
            value,
            MACHINE_CONFIG.minimumTargetForce,
            MACHINE_CONFIG.maximumTargetForce
        )
    ) {
        return false;
    }

    state.settings.targetForce = value;

    updateTimestamp(state);

    return true;

}


/* 9. Nastavenie zdvihu */

export function setTargetStroke(state, value) {

    if (
        state.status === "running"
        || !isValidRange(
            value,
            MACHINE_CONFIG.minimumTargetStroke,
            MACHINE_CONFIG.maximumTargetStroke
        )
    ) {
        return false;
    }

    state.settings.targetStroke = value;

    updateTimestamp(state);

    return true;

}


/* 10. Spustenie lisovacieho cyklu */

export function startCycle(state) {

    if (
        !state.devices.pump
        || state.status === "running"
        || state.status === "fault"
    ) {
        return false;
    }

    state.status = "running";

    // Po zastaveni najskor vratime piest
    // do vychodiskovej polohy.

    if (state.sensors.pistonPosition > 0) {

        state.phase = "returning";
        state.activeCycle = null;

        state.diagnostics.message =
            "Obnova prevádzky: návrat piesta do nulovej polohy.";

        updateTimestamp(state);

        return true;

    }

    state.phase = "approach";

    state.activeCycle = {

        startedAt: new Date().toISOString(),

        targetForce: state.settings.targetForce,
        targetStroke: state.settings.targetStroke,

        elapsedSeconds: 0,
        holdSeconds: 0,
        peakForce: 0

    };

    state.diagnostics.message =
        "Lisovací cyklus bol spustený.";

    updateTimestamp(state);

    return true;

}


/* 11. Zastavenie simulacie */

export function stopCycle(state) {
    if (state.status === "fault") {
    return false;
}

    state.devices.pump = false;

    state.status = "stopped";
    state.phase = "stopped";

    state.sensors.pressure = 0;
    state.sensors.force = 0;
    state.sensors.pistonSpeed = 0;

    state.sensors.power = state.devices.cooling
        ? MACHINE_CONFIG.coolingPower
        : 0;

    // Poloha piesta zostava zachovana.
    // Preruseny cyklus sa nepocita ako dokonceny.

    state.activeCycle = null;

    state.diagnostics.message =
        "STOP: simulácia bola zastavená.";

    updateTimestamp(state);

    return true;

}


/* 12. Pohyb hydraulickeho piesta */

function movePiston(state, target, maximumSpeed, seconds) {

    const previousPosition = state.sensors.pistonPosition;

    const difference = target - previousPosition;

    const maximumMovement = maximumSpeed * seconds;

    if (Math.abs(difference) <= maximumMovement) {

        state.sensors.pistonPosition = target;

    } else {

        state.sensors.pistonPosition +=
            Math.sign(difference) * maximumMovement;

    }

    state.sensors.pistonSpeed =
        (state.sensors.pistonPosition - previousPosition)
        / seconds;

    return state.sensors.pistonPosition === target;

}


/* 13. Dokoncenie lisovacieho cyklu */

function completeCycle(state) {

    const cycle = state.activeCycle;

    if (cycle) {

        state.production.cycleCount += 1;

        state.cycleHistory.push({

            cycle: state.production.cycleCount,

            completedAt: new Date().toISOString(),

            force: cycle.peakForce,
            stroke: cycle.targetStroke,

            duration: cycle.elapsedSeconds,

            result: "OK"

        });

        // Obmedzenie velkosti historie v pamati.

        if (state.cycleHistory.length > 100) {
            state.cycleHistory.shift();
        }

        state.diagnostics.message =
            "Lisovací cyklus bol úspešne dokončený.";

    } else {

        state.diagnostics.message =
            "Piest je v nulovej polohe. Lis je pripravený.";

    }

    state.activeCycle = null;

    state.status = "ready";
    state.phase = "idle";

    state.sensors.pressure =
        MACHINE_CONFIG.standbyPressure;

    state.sensors.force = 0;
    state.sensors.pistonSpeed = 0;

}


/* 14. Aktualizacia technologickeho cyklu */

function updateCycle(state, seconds) {

    const config = MACHINE_CONFIG;
    const sensors = state.sensors;
    const cycle = state.activeCycle;

    const approachSpeed = calculatePistonSpeed(
        config.pumpFlow,
        config.pistonDiameter
    );

    const pressingSpeed = calculatePistonSpeed(
        config.pressingFlow,
        config.pistonDiameter
    );

    if (cycle) {
        cycle.elapsedSeconds += seconds;
    }

    switch (state.phase) {

        // Priblizovanie piesta k suciastke.

        case "approach": {

            const contactPosition =
                cycle.targetStroke * config.contactRatio;

            sensors.pressure = config.approachPressure;
            sensors.force = 0;

            const reached = movePiston(
                state,
                contactPosition,
                approachSpeed,
                seconds
            );

            if (reached) {
                state.phase = "pressing";
            }

            return config.pumpFlow;

        }


        // Lisovanie a postupny narast sily.

        case "pressing": {

            const contactPosition =
                cycle.targetStroke * config.contactRatio;

            const reached = movePiston(
                state,
                cycle.targetStroke,
                pressingSpeed,
                seconds
            );

            const progress = Math.min(
                1,
                Math.max(
                    0,
                    (sensors.pistonPosition - contactPosition)
                    / (cycle.targetStroke - contactPosition)
                )
            );

            const requiredPressure = calculatePressure(
                cycle.targetForce,
                config.pistonDiameter
            );

            sensors.pressure = Math.min(
                requiredPressure * progress,
                config.maximumPressure
            );

            sensors.force = calculateForce(
                sensors.pressure,
                config.pistonDiameter
            );

            cycle.peakForce = Math.max(
                cycle.peakForce,
                sensors.force
            );

            if (reached) {
                state.phase = "holding";
            }

            return config.pressingFlow;

        }


        // Vydrz pod tlakom.

        case "holding": {

            sensors.pistonSpeed = 0;

            sensors.pressure = Math.min(
                calculatePressure(
                    cycle.targetForce,
                    config.pistonDiameter
                ),
                config.maximumPressure
            );

            sensors.force = calculateForce(
                sensors.pressure,
                config.pistonDiameter
            );

            cycle.peakForce = Math.max(
                cycle.peakForce,
                sensors.force
            );

            cycle.holdSeconds += seconds;

            if (cycle.holdSeconds >= config.holdingTime) {
                state.phase = "returning";
            }

            return config.holdingFlow;

        }


        // Navrat piesta do vychodiskovej polohy.

        case "returning": {

            sensors.pressure = config.returnPressure;
            sensors.force = 0;

            const reached = movePiston(
                state,
                0,
                approachSpeed,
                seconds
            );

            if (reached) {
                completeCycle(state);
            }

            return config.pumpFlow;

        }


        default: {

            sensors.pistonSpeed = 0;
            sensors.force = 0;
            sensors.pressure = config.standbyPressure;

            return config.pumpFlow;

        }

    }

}


/* 15. Automaticka simulacia prevadzkovych velicin */

export function updateSimulation(state) {

    const config = MACHINE_CONFIG;
    const sensors = state.sensors;

    const seconds = config.updateInterval / 1000;

    let flow = 0;

sensors.pistonSpeed = 0;


/* Simulovany unik hydraulickeho oleja */

if (
    state.devices.pump
    && state.faultSimulation.oilLeak
) {

    sensors.oilLevel = Math.max(
        0,
        sensors.oilLevel - config.oilLeakRate * seconds
    );

}


/* Kontrola pred pohybom piesta */

evaluateDiagnostics(state);

    if (state.devices.pump) {

        state.production.operatingTime += seconds;

        if (state.status === "running") {

            flow = updateCycle(state, seconds);

        } else {

            sensors.pressure = config.standbyPressure;
            sensors.force = 0;

            flow = config.pumpFlow;

        }

    } else {

        sensors.pressure = 0;
        sensors.force = 0;

    }


    /* Vypocet elektrickeho prikonu */

    const pumpPower = calculateElectricalPower(
        sensors.pressure,
        flow,
        config.efficiency
    );

    sensors.power = pumpPower;

    if (state.devices.cooling) {
        sensors.power += config.coolingPower;
    }


    /* Zjednoduseny tepelny model oleja */

    const heatGeneration = pumpPower * 0.012;

    const coolingCoefficient = state.devices.cooling
        ? 0.035
        : 0.005;

    const heatLoss = (
        sensors.oilTemperature
        - config.ambientTemperature
    ) * coolingCoefficient;

    sensors.oilTemperature = Math.max(
        config.ambientTemperature,
        sensors.oilTemperature
        + (heatGeneration - heatLoss) * seconds
    );


/* Diagnostika po aktualizacii senzorov */

evaluateDiagnostics(state);


/* Aktualizacia casu */

updateTimestamp(state);

return state;

}

/* ==================================================
   16. Diagnostika a poruchove stavy
   ================================================== */


/* Aktivacia simulovaneho uniku oleja */

export function setOilLeak(state, enabled) {

    if (typeof enabled !== "boolean") {
        return false;
    }

    state.faultSimulation.oilLeak = enabled;

    updateTimestamp(state);

    return true;

}


/* Vyhodnotenie prevadzkovych podmienok */

function collectDiagnosticConditions(state) {

    const config = MACHINE_CONFIG;
    const sensors = state.sensors;

    const conditions = [];


    // Kontrola teploty hydraulickeho oleja.

    if (sensors.oilTemperature >= config.criticalTemperature) {

        conditions.push({
            code: "TEMP_CRITICAL",
            level: "critical",
            message: "Kritická teplota hydraulického oleja."
        });

    } else if (
        sensors.oilTemperature >= config.warningTemperature
    ) {

        conditions.push({
            code: "TEMP_WARNING",
            level: "warning",
            message: "Zvýšená teplota hydraulického oleja."
        });

    }


    // Kontrola hladiny hydraulickeho oleja.

    if (sensors.oilLevel <= config.criticalOilLevel) {

        conditions.push({
            code: "OIL_CRITICAL",
            level: "critical",
            message: "Kriticky nízka hladina hydraulického oleja."
        });

    } else if (
        sensors.oilLevel <= config.warningOilLevel
    ) {

        conditions.push({
            code: "OIL_WARNING",
            level: "warning",
            message: "Nízka hladina hydraulického oleja."
        });

    }


    // Indikacia simulovaneho uniku.

    if (
        state.faultSimulation.oilLeak
        && state.devices.pump
    ) {

        conditions.push({
            code: "OIL_LEAK",
            level: "warning",
            message: "Aktívna simulácia úniku hydraulického oleja."
        });

    }

    return conditions;

}


/* Zaznamenanie alarmu */

function addAlarm(state, condition) {

    state.diagnostics.alarms.unshift({

        time: new Date().toISOString(),

        code: condition.code,

        level: condition.level,

        message: condition.message

    });

    // V pamati uchovavame poslednych 100 alarmov.

    if (state.diagnostics.alarms.length > 100) {
        state.diagnostics.alarms.pop();
    }

}


/* Automaticke vyhodnotenie diagnostiky */

export function evaluateDiagnostics(state) {

    const diagnostics = state.diagnostics;

    const conditions =
        collectDiagnosticConditions(state);


    // Zaznamenanie iba novo vzniknutych alarmov.

    conditions.forEach((condition) => {

        if (!diagnostics.activeCodes.includes(condition.code)) {

            addAlarm(state, condition);

        }

    });

    diagnostics.activeCodes = conditions.map(
        condition => condition.code
    );


    /* Kriticke poruchy */

    const critical = conditions.filter(
        condition => condition.level === "critical"
    );

    if (critical.length > 0) {

        if (state.status !== "fault") {

            stopCycle(state);

            state.status = "fault";

        }

        diagnostics.level = "critical";

        diagnostics.message = critical
            .map(condition => condition.message)
            .join(" ")
            + " Simulácia bola automaticky zastavená.";

        return diagnostics.level;

    }


    /* Porucha zostava zablokovana */

    if (state.status === "fault") {

        diagnostics.level = "critical";

        diagnostics.message =
            "Porucha je zablokovaná. Odstráňte príčinu a potvrďte reset poruchy.";

        return diagnostics.level;

    }


    /* Varovne stavy */

    if (conditions.length > 0) {

        diagnostics.level = "warning";

        diagnostics.message = conditions
            .map(condition => condition.message)
            .join(" ");

        return diagnostics.level;

    }


    /* Navrat do normalneho stavu */

    if (diagnostics.level !== "normal") {

        diagnostics.message =
            "Sledované veličiny sú opäť v normálnom rozsahu.";

    }

    diagnostics.level = "normal";

    return diagnostics.level;

}


/* Doplnenie hydraulickeho oleja */

export function refillOil(state) {

    if (
        state.devices.pump
        || state.status === "running"
        || state.faultSimulation.oilLeak
    ) {

        return false;

    }

    state.sensors.oilLevel = 100;

    if (state.status !== "fault") {

        state.diagnostics.message =
            "Hydraulický olej bol doplnený.";

    }

    evaluateDiagnostics(state);

    updateTimestamp(state);

    return true;

}


/* Potvrdenie odstranenia poruchy */

export function resetFault(state) {

    if (state.status !== "fault") {
        return false;
    }

    const config = MACHINE_CONFIG;

    // Reset povolime az po odstraneni priciny poruchy.

    if (
        state.sensors.oilTemperature >= config.warningTemperature
        || state.sensors.oilLevel <= config.warningOilLevel
        || state.faultSimulation.oilLeak
    ) {

        return false;

    }

    state.status = state.sensors.pistonPosition > 0
        ? "stopped"
        : "idle";

    state.phase = state.sensors.pistonPosition > 0
        ? "stopped"
        : "idle";

    state.diagnostics.level = "normal";

    state.diagnostics.activeCodes = [];

    state.diagnostics.message =
        "Porucha bola odstránená. Čerpadlo je vypnuté.";

    updateTimestamp(state);

    return true;

}

/* ==================================================
   17. Reset vyrobnych udajov
   ================================================== */

export function resetProductionCounter(state) {

    if (
        state.devices.pump
        || state.status === "running"
        || state.status === "fault"
    ) {

        return false;

    }

    state.production.cycleCount = 0;

    state.cycleHistory = [];

    state.diagnostics.message =
        "Počítadlo a história výroby boli vynulované.";

    updateTimestamp(state);

    return true;

}