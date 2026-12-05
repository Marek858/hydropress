/* ==================================================
   HYDROPRESS - Simulation tests
   Testy ovladania, simulacie a diagnostiky
   ================================================== */

import test from "node:test";
import assert from "node:assert/strict";

import {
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
} from "../data/simulation.js";


/* Pomocna funkcia na dokoncenie simulovaneho cyklu */

function runCycle(state) {

    assert.equal(startCycle(state), true);

    for (
        let i = 0;
        i < 60 && state.status === "running";
        i++
    ) {

        updateSimulation(state);

    }

    assert.equal(state.status, "ready");

}


/* TEST 09 - Pociatocny stav */

test("09 - Initial machine state", () => {

    const state = createInitialState();

    assert.equal(state.machineId, "HP-01");
    assert.equal(state.mode, "simulation");
    assert.equal(state.status, "idle");

    assert.equal(state.devices.pump, false);
    assert.equal(state.devices.cooling, false);

    assert.equal(state.sensors.pressure, 0);
    assert.equal(state.sensors.force, 0);
    assert.equal(state.sensors.oilTemperature, 23);
    assert.equal(state.sensors.oilLevel, 85);

    assert.equal(state.production.cycleCount, 0);
    assert.equal(state.cycleHistory.length, 0);

});


/* TEST 10 - Nezavisle ovladanie komponentov */

test("10 - Independent pump and cooling controls", () => {

    const state = createInitialState();

    assert.equal(setCooling(state, true), true);

    assert.equal(state.devices.cooling, true);
    assert.equal(state.devices.pump, false);

    assert.equal(setPump(state, true), true);

    assert.equal(state.devices.pump, true);
    assert.equal(state.devices.cooling, true);
    assert.equal(state.status, "ready");

    assert.equal(setPump(state, false), true);

    assert.equal(state.devices.pump, false);
    assert.equal(state.devices.cooling, true);

});


/* TEST 11 - Platne nastavenia */

test("11 - Valid target settings", () => {

    const state = createInitialState();

    assert.equal(setTargetForce(state, 150), true);
    assert.equal(setTargetStroke(state, 200), true);

    assert.equal(state.settings.targetForce, 150);
    assert.equal(state.settings.targetStroke, 200);

    assert.equal(setTargetForce(state, 10), true);
    assert.equal(setTargetStroke(state, 20), true);

});


/* TEST 12 - Neplatne nastavenia */

test("12 - Invalid target settings", () => {

    const state = createInitialState();

    assert.equal(setTargetForce(state, 999), false);
    assert.equal(setTargetForce(state, -10), false);
    assert.equal(setTargetForce(state, NaN), false);

    assert.equal(setTargetStroke(state, 0), false);
    assert.equal(setTargetStroke(state, 201), false);

    assert.equal(setTargetStroke(state, "120"), false);

    assert.equal(setPump(state, "true"), false);
    assert.equal(setCooling(state, 1), false);

    assert.equal(state.settings.targetForce, 80);
    assert.equal(state.settings.targetStroke, 120);

});


/* TEST 13 - Start pri vypnutom cerpadle */

test("13 - Start blocked when pump is off", () => {

    const state = createInitialState();

    assert.equal(startCycle(state), false);
    assert.equal(state.status, "idle");
    assert.equal(state.activeCycle, null);

});


/* TEST 14 - Dokoncenie technologickeho cyklu */

test("14 - Complete hydraulic press cycle", () => {

    const state = createInitialState();

    setPump(state, true);

    runCycle(state);

    assert.equal(state.production.cycleCount, 1);
    assert.equal(state.cycleHistory.length, 1);

    assert.equal(state.sensors.pistonPosition, 0);
    assert.equal(state.sensors.pistonSpeed, 0);
    assert.equal(state.sensors.force, 0);

    const cycle = state.cycleHistory[0];

    assert.ok(Math.abs(cycle.force - 80) < 0.01);

    assert.equal(cycle.stroke, 120);
    assert.equal(cycle.duration, 12);
    assert.equal(cycle.result, "OK");

    assert.equal(state.activeCycle, null);

});


/* TEST 15 - Blokovanie nastaveni pocas cyklu */

test("15 - Settings locked during active cycle", () => {

    const state = createInitialState();

    setPump(state, true);
    startCycle(state);

    assert.equal(setTargetForce(state, 100), false);
    assert.equal(setTargetStroke(state, 150), false);

    assert.equal(state.settings.targetForce, 80);
    assert.equal(state.settings.targetStroke, 120);

    assert.equal(startCycle(state), false);

});


/* TEST 16 - STOP a navrat piesta */

test("16 - Cycle interruption and recovery", () => {

    const state = createInitialState();

    setPump(state, true);
    startCycle(state);

    updateSimulation(state);

    const position = state.sensors.pistonPosition;

    assert.ok(position > 0);

    assert.equal(stopCycle(state), true);

    assert.equal(state.status, "stopped");
    assert.equal(state.devices.pump, false);
    assert.equal(state.sensors.pistonSpeed, 0);
    assert.equal(state.sensors.pressure, 0);

    assert.equal(
        state.sensors.pistonPosition,
        position
    );

    assert.equal(state.production.cycleCount, 0);

    updateSimulation(state);

    assert.equal(
        state.sensors.pistonPosition,
        position
    );

    setPump(state, true);

    runCycle(state);

    assert.equal(state.sensors.pistonPosition, 0);
    assert.equal(state.production.cycleCount, 0);

});


/* TEST 17 - Varovanie a neopakovanie alarmov */

test("17 - Oil warning and alarm deduplication", () => {

    const state = createInitialState();

    setPump(state, true);
    setOilLeak(state, true);

    for (let i = 0; i < 9; i++) {
        updateSimulation(state);
    }

    assert.equal(state.sensors.oilLevel, 40);
    assert.equal(state.diagnostics.level, "warning");

    const alarmCount = state.diagnostics.alarms.length;

    assert.ok(
        state.diagnostics.alarms.some(
            alarm => alarm.code === "OIL_WARNING"
        )
    );

    updateSimulation(state);

    assert.equal(
        state.diagnostics.alarms.length,
        alarmCount
    );

});


/* TEST 18 - Kriticky unik oleja a reset poruchy */

test("18 - Critical oil leak and fault recovery", () => {

    const state = createInitialState();

    setTargetStroke(state, 200);
    setPump(state, true);
    setOilLeak(state, true);
    startCycle(state);

    for (let i = 0; i < 13; i++) {
        updateSimulation(state);
    }

    assert.equal(state.sensors.oilLevel, 20);
    assert.equal(state.status, "fault");
    assert.equal(state.diagnostics.level, "critical");
    assert.equal(state.devices.pump, false);

    assert.equal(state.production.cycleCount, 0);
    assert.equal(state.cycleHistory.length, 0);

    assert.equal(resetFault(state), false);
    assert.equal(setPump(state, true), false);
    assert.equal(startCycle(state), false);
    assert.equal(refillOil(state), false);

    setOilLeak(state, false);

    assert.equal(refillOil(state), true);

    assert.equal(state.sensors.oilLevel, 100);

    // Doplnenie oleja nesmie samo odblokovat poruchu.
    assert.equal(state.status, "fault");

    assert.equal(resetFault(state), true);
    assert.equal(state.diagnostics.level, "normal");

    assert.equal(state.devices.pump, false);
    assert.equal(setPump(state, true), true);

});


/* TEST 19 - Kriticka teplota oleja */

test("19 - Critical temperature shutdown", () => {

    const state = createInitialState();

    setPump(state, true);

    state.sensors.oilTemperature = 75;

    updateSimulation(state);

    assert.equal(state.status, "fault");
    assert.equal(state.diagnostics.level, "critical");
    assert.equal(state.devices.pump, false);

    assert.ok(
        state.diagnostics.alarms.some(
            alarm => alarm.code === "TEMP_CRITICAL"
        )
    );

    assert.equal(resetFault(state), false);

});


/* TEST 20 - Ucinok chladenia */

test("20 - Oil cooling effectiveness", () => {

    const normal = createInitialState();
    const cooled = createInitialState();

    normal.sensors.oilTemperature = 50;
    cooled.sensors.oilTemperature = 50;

    setCooling(cooled, true);

    for (let i = 0; i < 20; i++) {

        updateSimulation(normal);
        updateSimulation(cooled);

    }

    assert.ok(
        cooled.sensors.oilTemperature
        < normal.sensors.oilTemperature
    );

    assert.ok(cooled.sensors.oilTemperature >= 23);
    assert.equal(cooled.devices.pump, false);

    assert.equal(cooled.sensors.power, 0.15);

});


/* TEST 21 - Reset vyrobnych udajov */

test("21 - Production counter reset", () => {

    const state = createInitialState();

    setPump(state, true);

    runCycle(state);

    assert.equal(state.production.cycleCount, 1);

    assert.equal(
        resetProductionCounter(state),
        false
    );

    setPump(state, false);

    const operatingTime =
        state.production.operatingTime;

    assert.equal(
        resetProductionCounter(state),
        true
    );

    assert.equal(state.production.cycleCount, 0);
    assert.equal(state.cycleHistory.length, 0);

    assert.equal(
        state.production.operatingTime,
        operatingTime
    );

});


/* TEST 22 - JSON reprezentacia zariadenia */

test("22 - JSON state serialization", () => {

    const state = createInitialState();

    setPump(state, true);

    updateSimulation(state);

    const json = serializeState(state);

    const decoded = JSON.parse(json);

    assert.deepEqual(decoded, state);

    assert.equal(decoded.machineId, "HP-01");
    assert.equal(decoded.devices.pump, true);
    assert.equal(decoded.sensors.pressure, 8);

});
