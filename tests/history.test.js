/* ==================================================
   HYDROPRESS - Production history tests
   Testy statistik a CSV exportu
   ================================================== */

import test from "node:test";
import assert from "node:assert/strict";

import {
    calculateProductionStatistics,
    generateCSV
} from "../data/history.js";


/* Testovacie vyrobne zaznamy */

const history = [

    {
        cycle: 1,
        completedAt: "2026-01-01T10:00:00.000Z",
        force: 80,
        stroke: 120,
        duration: 12,
        result: "OK"
    },

    {
        cycle: 2,
        completedAt: "2026-01-01T10:01:00.000Z",
        force: 100,
        stroke: 150,
        duration: 13,
        result: "OK"
    },

    {
        cycle: 3,
        completedAt: "2026-01-01T10:02:00.000Z",
        force: 150,
        stroke: 200,
        duration: 17,
        result: "OK"
    }

];


/* TEST 23 - Vyrobne statistiky */

test("23 - Production statistics calculation", () => {

    const statistics =
        calculateProductionStatistics(history);

    assert.equal(statistics.recordedCycles, 3);

    assert.equal(statistics.averageForce, 110);

    assert.equal(statistics.averageDuration, 14);

    assert.equal(statistics.maximumForce, 150);


    // Kontrola prazdnej historie.

    assert.deepEqual(
        calculateProductionStatistics([]),
        {
            recordedCycles: 0,
            averageForce: 0,
            averageDuration: 0,
            maximumForce: 0
        }
    );

});


/* TEST 24 - CSV export */

test("24 - CSV formatting and escaping", () => {

    const csv = generateCSV(history);

    const rows = csv.split("\r\n");

    // Hlavicka a tri datove riadky.
    assert.equal(rows.length, 4);

    assert.equal(
        rows[0],
        '"Cyklus";"Cas dokoncenia UTC";'
        + '"Maximalna sila [kN]";"Zdvih [mm]";'
        + '"Trvanie [s]";"Vysledok"'
    );

    assert.equal(
        rows[1],
        '"1";"2026-01-01T10:00:00.000Z";'
        + '"80,00";"120,00";"12,00";"OK"'
    );

    assert.ok(rows[3].includes('"150,00"'));

    // Prazdna historia obsahuje iba hlavicku.

    assert.equal(
        generateCSV([]).split("\r\n").length,
        1
    );

    // Kontrola spravneho osetrenia uvodzoviek.

    const escaped = generateCSV([{
        ...history[0],
        result: 'Test "A"'
    }]);

    assert.ok(
        escaped.includes('"Test ""A"""')
    );

});
