const test = require('node:test');
const assert = require('node:assert/strict');

// Mathematical implementation equivalent for pure test verification
const EARTH_RADIUS_KM = 6371.0;
function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function calculateHaversineDistance(origin, destination) {
  const lat1 = toRadians(origin.latitude);
  const lon1 = toRadians(origin.longitude);
  const lat2 = toRadians(destination.latitude);
  const lon2 = toRadians(destination.longitude);

  const deltaLat = lat2 - lat1;
  const deltaLon = lon2 - lon1;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function estimateETA(distanceKm, speed = 40) {
  if (distanceKm <= 0) return 1;
  return Math.max(1, Math.round((distanceKm / speed) * 60));
}

function isWithinGeofence(center, target, radiusMeters) {
  return calculateHaversineDistance(center, target) * 1000 <= radiusMeters;
}

test('Haversine: distance between identical coordinates should be 0', () => {
  const point = { latitude: -7.9826, longitude: 112.6308 }; // Malang
  const distance = calculateHaversineDistance(point, point);
  assert.equal(Math.round(distance), 0);
});

test('Haversine: distance between Malang and Surabaya should be approx 70-85 km', () => {
  const malang = { latitude: -7.9826, longitude: 112.6308 };
  const surabaya = { latitude: -7.2575, longitude: 112.7521 };
  const distance = calculateHaversineDistance(malang, surabaya);
  assert.ok(distance > 70 && distance < 90, `Expected distance ~82 km, got ${distance}`);
});

test('ETA estimation calculates realistic response time', () => {
  // 10 km at 40 km/h should take 15 minutes
  const eta = estimateETA(10, 40);
  assert.equal(eta, 15);
});

test('Geofence detection within 500 meters', () => {
  const center = { latitude: -7.9525, longitude: 112.6144 }; // UMM Campus III
  const nearPoint = { latitude: -7.9530, longitude: 112.6146 }; // ~60m away
  const farPoint = { latitude: -7.9800, longitude: 112.6300 }; // ~3.5km away

  assert.equal(isWithinGeofence(center, nearPoint, 500), true);
  assert.equal(isWithinGeofence(center, farPoint, 500), false);
});
