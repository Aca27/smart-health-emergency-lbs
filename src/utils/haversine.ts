import { Coordinates, PointOfInterest } from '../types/location';

const EARTH_RADIUS_KM = 6371.0; // Mean radius of the Earth in kilometers

/**
 * Converts degrees to radians.
 */
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates great-circle distance between two geographic coordinates using the Haversine formula.
 * @param origin Starting coordinates { latitude, longitude }
 * @param destination Ending coordinates { latitude, longitude }
 * @returns Distance in kilometers
 */
export function calculateHaversineDistance(
  origin: Coordinates,
  destination: Coordinates
): number {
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

/**
 * Calculates ETA in minutes based on distance and average speed (default 40 km/h for urban emergency vehicles).
 */
export function estimateETA(distanceKm: number, averageSpeedKmH: number = 40): number {
  if (distanceKm <= 0) return 1;
  const hours = distanceKm / averageSpeedKmH;
  return Math.max(1, Math.round(hours * 60));
}

/**
 * Sorts and enriches a list of Points of Interest (POIs) with distance and ETA from user location.
 */
export function sortPOIsByDistance(
  userCoords: Coordinates,
  pois: PointOfInterest[]
): (PointOfInterest & { distanceKm: number; etaMinutes: number })[] {
  return pois
    .map((poi) => {
      const distance = calculateHaversineDistance(userCoords, poi.coords);
      return {
        ...poi,
        distanceKm: Number(distance.toFixed(2)),
        etaMinutes: estimateETA(distance),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Checks whether a target point falls within a geofence radius (in meters) of a center coordinate.
 */
export function isWithinGeofence(
  center: Coordinates,
  target: Coordinates,
  radiusMeters: number
): boolean {
  const distanceKm = calculateHaversineDistance(center, target);
  return distanceKm * 1000 <= radiusMeters;
}
