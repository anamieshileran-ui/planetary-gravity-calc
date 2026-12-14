'use strict';

/**
 * @file 13-planetary-gravity-calc.js
 * @description Gravity calculator across solar-system bodies: surface
 * gravity from mass/radius, a traveller's weight on each world, escape
 * velocity, and the period of a low circular orbit at the surface.
 * Run with `node 20-unique-codes/13-planetary-gravity-calc.js`.
 */

/** Gravitational constant, m^3 kg^-1 s^-2. @type {number} */
const G = 6.67430e-11;

const HOUR = 3600;

/**
 * Body data: mass (kg), mean radius (m), day length (hours, may be negative for retrograde spin).
 * @type {Object<string, {massKg: number, radiusM: number, dayHours: number}>}
 */
const BODIES = {
  Mercury: { massKg: 3.3011e23, radiusM: 2439.7e3, dayHours: 4222.6 },
  Venus: { massKg: 4.8675e24, radiusM: 6051.8e3, dayHours: -5832.5 },
  Earth: { massKg: 5.9722e24, radiusM: 6371e3, dayHours: 24 },
  Moon: { massKg: 7.3477e22, radiusM: 1737.4e3, dayHours: 655.7 },
  Mars: { massKg: 6.4171e23, radiusM: 3389.5e3, dayHours: 24.7 },
  Jupiter: { massKg: 1.8982e27, radiusM: 69911e3, dayHours: 9.9 },
  Saturn: { massKg: 5.6834e26, radiusM: 58232e3, dayHours: 10.7 },
  Uranus: { massKg: 8.6812e25, radiusM: 25362e3, dayHours: -17.2 },
  Neptune: { massKg: 1.0241e26, radiusM: 24622e3, dayHours: 16.1 },
  Pluto: { massKg: 1.303e22, radiusM: 1188.3e3, dayHours: 153.3 },
};

/**
 * Surface gravity g = G*M/R^2.
 * @param {{massKg: number, radiusM: number}} body - Body mass and radius.
 * @returns {number} Surface gravity in m/s^2.
 */
function surfaceGravity(body) {
  return (G * body.massKg) / (body.radiusM ** 2);
}

/**
 * Escape velocity v = sqrt(2*G*M/R).
 * @param {{massKg: number, radiusM: number}} body - Body mass and radius.
 * @returns {number} Escape velocity in m/s.
 */
function escapeVelocity(body) {
  return Math.sqrt((2 * G * body.massKg) / body.radiusM);
}

/**
 * Period of a circular orbit skimming the surface: T = 2*pi*R / sqrt(g*R).
 * @param {{massKg: number, radiusM: number}} body - Body mass and radius.
 * @returns {number} Orbital period in seconds.
 */
function surfaceOrbitPeriodSeconds(body) {
  const g = surfaceGravity(body);
  return (2 * Math.PI * body.radiusM) / Math.sqrt(g * body.radiusM);
}

/**
 * Convert a mass (kg) to weight (newtons) on a body.
 * @param {number} massKg - Object mass in kilograms.
 * @param {{massKg: number, radiusM: number}} body - Body to stand on.
 * @returns {number} Weight in newtons.
 */
function weightNewtons(massKg, body) {
  if (!(massKg >= 0)) throw new RangeError('massKg must be non-negative');
  return massKg * surfaceGravity(body);
}

/**
 * Format a duration in seconds compactly.
 * @param {number} seconds - Duration.
 * @returns {string} e.g. "1.52 h" or "84.1 min".
 */
function formatPeriod(seconds) {
  if (seconds >= HOUR) return `${(seconds / HOUR).toFixed(2)} h`;
  return `${(seconds / 60).toFixed(1)} min`;
}

/**
 * Build a full comparison row for one named body.
 * @param {string} name - Body name.
 * @param {{massKg: number, radiusM: number, dayHours: number}} body - Body data.
 * @param {number} travellerMassKg - Mass whose weight to report.
 * @returns {{name: string, gravity: number, gravityVsEarth: number, weightN: number, escapeKmS: number, orbitPeriod: string, dayHours: number}}
 */
function bodyReport(name, body, travellerMassKg) {
  const gravity = surfaceGravity(body);
  const earthGravity = surfaceGravity(BODIES.Earth);
  return {
    name,
    gravity,
    gravityVsEarth: gravity / earthGravity,
    weightN: weightNewtons(travellerMassKg, body),
    escapeKmS: escapeVelocity(body) / 1000,
    orbitPeriod: formatPeriod(surfaceOrbitPeriodSeconds(body)),
    dayHours: body.dayHours,
  };
}

/**
 * Demo entry point printed when run directly with Node.js.
 * @returns {void}
 */
function main() {
  const travellerKg = 70;
  const earthWeight = weightNewtons(travellerKg, BODIES.Earth);
  console.log(`=== Gravity across the solar system (traveller mass ${travellerKg} kg, Earth weight ${earthWeight.toFixed(1)} N) ===`);
  console.log('Body      g(m/s^2)  xEarth   weight(N)  vesc(km/s)  surface orbit  day(h)');
  for (const [name, body] of Object.entries(BODIES)) {
    const r = bodyReport(name, body, travellerKg);
    console.log(
      `${r.name.padEnd(10)}${r.gravity.toFixed(2).padStart(8)}  `
      + `${r.gravityVsEarth.toFixed(3).padStart(6)}  `
      + `${r.weightN.toFixed(1).padStart(9)}  `
      + `${r.escapeKmS.toFixed(2).padStart(10)}  `
      + `${r.orbitPeriod.padStart(13)}  ${r.dayHours}`,
    );
  }
  console.log('\nNote: periods assume a frictionless orbit grazing the mean radius (no atmosphere).');
}

if (require.main === module) main();

module.exports = { G, BODIES, surfaceGravity, escapeVelocity, surfaceOrbitPeriodSeconds, weightNewtons, bodyReport };
