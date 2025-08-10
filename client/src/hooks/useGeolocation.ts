import { useState } from "react";

interface GeolocationPosition {
  coords: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  timestamp: number;
}

interface GeolocationError {
  code: number;
  message: string;
}

export function useGeolocation() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getCurrentLocation = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("La geolocalización no está soportada en este navegador"));
        return;
      }

      setIsLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLoading(false);
          resolve(position);
        },
        (error: GeolocationError) => {
          setIsLoading(false);
          let errorMessage = "Error desconocido al obtener la ubicación";
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Permisos de ubicación denegados. Por favor, habilita la ubicación en tu navegador.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "La información de ubicación no está disponible.";
              break;
            case error.TIMEOUT:
              errorMessage = "La solicitud de ubicación tardó demasiado tiempo.";
              break;
          }
          
          setError(errorMessage);
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000, // 1 minute
        }
      );
    });
  };

  const watchLocation = (callback: (position: GeolocationPosition) => void) => {
    if (!navigator.geolocation) {
      setError("La geolocalización no está soportada en este navegador");
      return null;
    }

    const watchId = navigator.geolocation.watchPosition(
      callback,
      (error: GeolocationError) => {
        let errorMessage = "Error al rastrear la ubicación";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Permisos de ubicación denegados";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "La información de ubicación no está disponible";
            break;
          case error.TIMEOUT:
            errorMessage = "La solicitud de ubicación tardó demasiado tiempo";
            break;
        }
        
        setError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000, // 30 seconds
      }
    );

    return watchId;
  };

  const clearWatch = (watchId: number) => {
    navigator.geolocation.clearWatch(watchId);
  };

  const checkPermission = async (): Promise<PermissionState> => {
    if (!navigator.permissions) {
      throw new Error("Permissions API no soportada");
    }

    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state;
  };

  return {
    getCurrentLocation,
    watchLocation,
    clearWatch,
    checkPermission,
    isLoading,
    error,
  };
}
