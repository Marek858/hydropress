/* ==================================================
   HYDROPRESS - Engineering calculations
   Strojarske a hydraulicke vypocty
   ================================================== */


/* 1. Validacia vstupnych hodnot */

function validateNumber(value, name, minimum = 0) {

    if (!Number.isFinite(value) || value < minimum) {
        throw new RangeError(
            `${name}: neplatna vstupna hodnota.`
        );
    }

}


/* 2. Vypocet plochy piesta [mm2] */

export function calculatePistonArea(diameter) {

    validateNumber(diameter, "Priemer piesta", 0.001);

    return Math.PI * diameter ** 2 / 4;

}


/* 3. Vypocet lisovacej sily [kN] */

export function calculateForce(pressure, diameter) {

    validateNumber(pressure, "Hydraulicky tlak");

    const area = calculatePistonArea(diameter);

    // Prevod tlaku z bar na N/mm2
    const pressureMPa = pressure * 0.1;

    // Prevod vyslednej sily z N na kN
    return pressureMPa * area / 1000;

}


/* 4. Vypocet potrebneho tlaku [bar] */

export function calculatePressure(force, diameter) {

    validateNumber(force, "Lisovacia sila");

    const area = calculatePistonArea(diameter);

    return (force * 1000) / area / 0.1;

}


/* 5. Vypocet hydraulickeho vykonu [kW] */

export function calculateHydraulicPower(pressure, flow) {

    validateNumber(pressure, "Hydraulicky tlak");
    validateNumber(flow, "Prietok");

    return pressure * flow / 600;

}


/* 6. Vypocet elektrickeho prikonu [kW] */

export function calculateElectricalPower(
    pressure,
    flow,
    efficiency = 0.85
) {

    validateNumber(efficiency, "Ucinnost", 0.001);

    if (efficiency > 1) {
        throw new RangeError(
            "Ucinnost musi byt mensia alebo rovna 1."
        );
    }

    const hydraulicPower =
        calculateHydraulicPower(pressure, flow);

    return hydraulicPower / efficiency;

}
