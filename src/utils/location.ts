import { GpsReading } from '../types';

export function captureCurrentLocation(timeoutMs = 7000): Promise<GpsReading> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ latitude: 0, longitude: 0, accuracyMeters: 0, hasGpsFix: false });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
          accuracyMeters: Math.round(position.coords.accuracy || 0),
          hasGpsFix: true,
        });
      },
      () => {
        resolve({ latitude: 0, longitude: 0, accuracyMeters: 0, hasGpsFix: false });
      },
      {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 15000,
      }
    );
  });
}
