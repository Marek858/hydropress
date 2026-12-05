/* ==================================================
   HYDROPRESS - Chart module
   Dynamicke grafy technologickeho cyklu
   ================================================== */


/* 1. Ulozenie nameranych hodnot */

let samples = [];
let chartStatus = "idle";


/* 2. Konfiguracia grafov */

const CHART_CONFIG = [

    {
        id: "force-chart",
        key: "force",
        label: "Sila [kN]",
        color: "#f59e0b",
        maximum: 160
    },

    {
        id: "pressure-chart",
        key: "pressure",
        label: "Tlak [bar]",
        color: "#38bdf8",
        maximum: 200
    },

    {
        id: "position-chart",
        key: "position",
        label: "Poloha [mm]",
        color: "#4ade80",
        maximum: 200
    }

];


/* 3. Vytvorenie zaznamu merania */

function createSample(state, time) {

    return {

        time: time,

        force: state.sensors.force,

        pressure: state.sensors.pressure,

        position: state.sensors.pistonPosition

    };

}


/* 4. Zaciatok noveho merania */

export function beginCycleChart(state) {

    samples = [createSample(state, 0)];

    chartStatus = "running";

}


/* 5. Zaznamenanie hodnot pocas cyklu */

export function recordCycleSample(state, elapsedSeconds) {

    if (chartStatus !== "running") {
        return;
    }

    if (!Number.isFinite(elapsedSeconds)) {
        return;
    }

    const lastSample = samples[samples.length - 1];

    // Zamedzenie duplicitnym zaznamom.
    if (elapsedSeconds > lastSample.time) {

        samples.push(
            createSample(state, elapsedSeconds)
        );

    }

    if (!state.activeCycle) {

        chartStatus = state.status === "ready"
            ? "completed"
            : "interrupted";

    }

}


/* 6. Priprava vykreslovacej plochy */

function prepareCanvas(canvas) {

    const width = Math.max(200, canvas.clientWidth);
    const height = Math.max(150, canvas.clientHeight);

    const pixelRatio = window.devicePixelRatio || 1;

    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);

    if (canvas.width !== pixelWidth) {
        canvas.width = pixelWidth;
    }

    if (canvas.height !== pixelHeight) {
        canvas.height = pixelHeight;
    }

    const context = canvas.getContext("2d");

    context.setTransform(
        pixelRatio, 0,
        0, pixelRatio,
        0, 0
    );

    return { context, width, height };

}


/* 7. Vykreslenie jedneho grafu */

function drawChart(config) {

    const canvas = document.getElementById(config.id);

    const {
        context: ctx,
        width,
        height
    } = prepareCanvas(canvas);

    const left = 48;
    const right = width - 18;
    const top = 28;
    const bottom = height - 42;

    const plotWidth = right - left;
    const plotHeight = bottom - top;

    const lastTime = samples.length > 0
        ? samples[samples.length - 1].time
        : 0;

    const maximumTime = Math.max(
        20,
        Math.ceil(lastTime / 5) * 5
    );


    /* Pozadie grafu */

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#111c2a";
    ctx.fillRect(0, 0, width, height);

    ctx.font = "11px Segoe UI, Arial, sans-serif";


    /* Horizontalna mriezka a os Y */

    for (let i = 0; i <= 4; i++) {

        const value = config.maximum * i / 4;

        const y = bottom - plotHeight * i / 4;

        ctx.strokeStyle = "#334155";

        ctx.setLineDash([4, 4]);

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "right";

        ctx.fillText(
            String(value),
            left - 8,
            y + 4
        );

    }


    /* Vertikalna mriezka a casova os */

    for (let i = 0; i <= 4; i++) {

        const time = maximumTime * i / 4;

        const x = left + plotWidth * i / 4;

        ctx.strokeStyle = "#334155";

        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "center";

        ctx.fillText(
            String(time),
            x,
            bottom + 16
        );

    }

    ctx.setLineDash([]);


    /* Hlavne osi */

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);

    ctx.stroke();


    /* Popisy osi */

    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "left";

    ctx.fillText(config.label, left, 16);

    ctx.textAlign = "center";

    ctx.fillText(
        "Čas [s]",
        (left + right) / 2,
        height - 8
    );


    /* Stav pred prvym meranim */

    if (samples.length === 0) {

        ctx.fillStyle = "#94a3b8";

        ctx.fillText(
            "Čaká sa na lisovací cyklus",
            (left + right) / 2,
            (top + bottom) / 2
        );

        return;

    }


    /* Prevod fyzikalnych hodnot na suradnice */

    function getX(sample) {

        return left
            + sample.time / maximumTime * plotWidth;

    }

    function getY(sample) {

        return bottom
            - sample[config.key] / config.maximum
            * plotHeight;

    }


    /* Farebna plocha pod krivkou */

    ctx.beginPath();

    ctx.moveTo(getX(samples[0]), bottom);

    samples.forEach((sample) => {

        ctx.lineTo(
            getX(sample),
            getY(sample)
        );

    });

    ctx.lineTo(
        getX(samples[samples.length - 1]),
        bottom
    );

    ctx.closePath();

    ctx.fillStyle = config.color + "18";
    ctx.fill();


    /* Vykreslenie meranej krivky */

    ctx.beginPath();

    ctx.strokeStyle = config.color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";

    samples.forEach((sample, index) => {

        const x = getX(sample);
        const y = getY(sample);

        if (index === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);

        }

    });

    ctx.stroke();


    /* Jednotlive body merania */

    ctx.fillStyle = config.color;

    samples.forEach((sample) => {

        ctx.beginPath();

        ctx.arc(
            getX(sample),
            getY(sample),
            2.5,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

}


/* 8. Formatovanie hodnot */

function formatValue(value, decimals = 1) {

    return value.toLocaleString("sk-SK", {

        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals

    });

}


/* 9. Suhrnne vysledky merania */

function renderSummary() {

    const maximumForce = Math.max(
        0,
        ...samples.map(sample => sample.force)
    );

    const maximumPressure = Math.max(
        0,
        ...samples.map(sample => sample.pressure)
    );

    const maximumPosition = Math.max(
        0,
        ...samples.map(sample => sample.position)
    );

    const duration = samples.length > 0
        ? samples[samples.length - 1].time
        : 0;

    document.getElementById("chart-maximum-force")
        .textContent = `${formatValue(maximumForce)} kN`;

    document.getElementById("chart-maximum-pressure")
        .textContent = `${formatValue(maximumPressure)} bar`;

    document.getElementById("chart-maximum-position")
        .textContent = `${formatValue(maximumPosition)} mm`;

    document.getElementById("chart-duration")
        .textContent = `${formatValue(duration, 0)} s`;

}


/* 10. Aktualizacia stavu merania */

function renderChartStatus() {

    const labels = {

        idle: "Čaká sa na lisovací cyklus.",

        running: "Prebieha zaznamenávanie údajov.",

        completed: "Meranie úspešne dokončené.",

        interrupted: "Meranie bolo prerušené."

    };

    const element =
        document.getElementById("chart-status");

    element.textContent = labels[chartStatus];

    element.dataset.status = chartStatus;

}


/* 11. Hlavna funkcia grafickeho modulu */

export function renderCycleCharts(state) {

    // Zachovanie nameranych hodnot pri prikaze STOP.

    if (
        chartStatus === "running"
        && !state.activeCycle
    ) {

        chartStatus = "interrupted";

    }

    CHART_CONFIG.forEach(drawChart);

    renderSummary();

    renderChartStatus();

}
