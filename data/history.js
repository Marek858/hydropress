/* ==================================================
   HYDROPRESS - Production history module
   Historia vyroby, statistiky a export CSV
   ================================================== */


/* 1. Formatovanie ciselnych hodnot */

function formatNumber(value, decimals = 1) {

    return value.toLocaleString("sk-SK", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });

}


/* 2. Vypocet vyrobnych statistik */

export function calculateProductionStatistics(history) {

    if (history.length === 0) {

        return {
            recordedCycles: 0,
            averageForce: 0,
            averageDuration: 0,
            maximumForce: 0
        };

    }

    const totalForce = history.reduce(
        (sum, cycle) => sum + cycle.force,
        0
    );

    const totalDuration = history.reduce(
        (sum, cycle) => sum + cycle.duration,
        0
    );

    const maximumForce = Math.max(
        ...history.map(cycle => cycle.force)
    );

    return {

        recordedCycles: history.length,

        averageForce: totalForce / history.length,

        averageDuration: totalDuration / history.length,

        maximumForce: maximumForce

    };

}


/* 3. Zobrazenie vyrobnych statistik */

function renderProductionStatistics(state) {

    const statistics = calculateProductionStatistics(
        state.cycleHistory
    );

    document.getElementById("production-total")
        .textContent = state.production.cycleCount;

    document.getElementById("production-average-force")
        .textContent =
            `${formatNumber(statistics.averageForce)} kN`;

    document.getElementById("production-average-duration")
        .textContent =
            `${formatNumber(statistics.averageDuration)} s`;

    document.getElementById("production-maximum-force")
        .textContent =
            `${formatNumber(statistics.maximumForce)} kN`;

}


/* 4. Zobrazenie historie lisovacich cyklov */

export function renderHistory(state) {

    const tableBody =
        document.getElementById("cycle-history");

    tableBody.replaceChildren();

    renderProductionStatistics(state);


    /* Prazdna historia */

    if (state.cycleHistory.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.className = "history-empty";

        cell.textContent =
            "Zatiaľ nebol dokončený žiadny lisovací cyklus.";

        row.appendChild(cell);

        tableBody.appendChild(row);

        return;

    }


    /* Najnovsie cykly zobrazujeme ako prve */

    const history = [...state.cycleHistory].reverse();

    history.forEach((cycle) => {

        const row = document.createElement("tr");

        const values = [

            cycle.cycle,

            new Date(cycle.completedAt)
                .toLocaleString("sk-SK"),

            formatNumber(cycle.force, 2),

            formatNumber(cycle.stroke),

            formatNumber(cycle.duration),

            cycle.result

        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (index === 5 && value === "OK") {

                cell.className = "cycle-result-ok";

            }

            row.appendChild(cell);

        });

        tableBody.appendChild(row);

    });

}


/* 5. Bezpecne formatovanie polozky CSV */

function escapeCSV(value) {

    const text = String(value).replace(/"/g, '""');

    return `"${text}"`;

}


/* 6. Formatovanie desatinnych cisel pre CSV */

function csvNumber(value) {

    return value.toFixed(2).replace(".", ",");

}


/* 7. Vytvorenie CSV obsahu */

export function generateCSV(history) {

    const header = [

        "Cyklus",
        "Cas dokoncenia UTC",
        "Maximalna sila [kN]",
        "Zdvih [mm]",
        "Trvanie [s]",
        "Vysledok"

    ];

    const rows = [
        header.map(escapeCSV).join(";")
    ];

    history.forEach((cycle) => {

        const values = [

            cycle.cycle,

            cycle.completedAt,

            csvNumber(cycle.force),

            csvNumber(cycle.stroke),

            csvNumber(cycle.duration),

            cycle.result

        ];

        rows.push(
            values.map(escapeCSV).join(";")
        );

    });

    return rows.join("\r\n");

}


/* 8. Stiahnutie CSV suboru */

export function downloadCSV(history) {

    if (history.length === 0) {
        return false;
    }

    const csv = generateCSV(history);

    // UTF-8 BOM pre kompatibilitu s Excelom.
    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-");

    link.href = url;

    link.download =
        `hydropress-production-${timestamp}.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    return true;

}
