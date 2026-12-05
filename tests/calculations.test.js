/* ==================================================
   HYDROPRESS - Engineering calculation tests
   Automatizovane testy hydraulickych vypoctov
   ================================================== */

import test from "node:test";
import assert from "node:assert/strict";

import {
    calculatePistonArea,
    calculateForce,
    calculatePressure,
    calculateHydraulicPower,
    calculateElectricalPower,
    calculatePistonSpeed
} from "../data/calculations.js";


/* Porovnanie desatinnych cisel s toleranciou */

function assertClose(actual, expected, tolerance = 0.01) {

    assert.ok(
        Math.abs(actual - expected) <= tolerance,
        `Ocakavana hodnota ${expected}, skutocna ${actual}`
    );

}


/* TEST 01 - Plocha piesta */

test("01 - Piston area calculation", () => {

    const area = calculatePistonArea(100);

    assertClose(area, 7853.98);

});


/* TEST 02 - Maximalna teoreticka sila */

test("02 - Maximum hydraulic force", () => {

    const force = calculateForce(200, 100);

    assertClose(force, 157.08);

});


/* TEST 03 - Potrebny hydraulicky tlak */

test("03 - Required pressure calculation", () => {

    const pressure = calculatePressure(80, 100);

    assertClose(pressure, 101.86);

    assertClose(
        calculateForce(pressure, 100),
        80
    );

});


/* TEST 04 - Hydraulicky vykon */

test("04 - Hydraulic power calculation", () => {

    const power = calculateHydraulicPower(160, 20);

    assertClose(power, 5.33);

});


/* TEST 05 - Elektricky prikon */

test("05 - Electrical power calculation", () => {

    const power = calculateElectricalPower(
        160,
        20,
        0.85
    );

    assertClose(power, 6.27);

});


/* TEST 06 - Rychlost piesta */

test("06 - Piston speed calculation", () => {

    assertClose(
        calculatePistonSpeed(20, 100),
        42.44
    );

    assertClose(
        calculatePistonSpeed(5, 100),
        10.61
    );

});


/* TEST 07 - Neplatne fyzikalne hodnoty */

test("07 - Invalid physical input rejection", () => {

    assert.throws(
        () => calculatePistonArea(0),
        RangeError
    );

    assert.throws(
        () => calculateForce(-10, 100),
        RangeError
    );

    assert.throws(
        () => calculatePressure(NaN, 100),
        RangeError
    );

    assert.throws(
        () => calculatePistonSpeed(-5, 100),
        RangeError
    );

    assert.throws(
        () => calculateForce("100", 100),
        RangeError
    );

});


/* TEST 08 - Neplatna ucinnost */

test("08 - Invalid efficiency rejection", () => {

    assert.throws(
        () => calculateElectricalPower(160, 20, 0),
        RangeError
    );

    assert.throws(
        () => calculateElectricalPower(160, 20, 1.5),
        RangeError
    );

});
