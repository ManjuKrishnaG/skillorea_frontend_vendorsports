import { useState } from "react";

export const useCurrentLocation = () => {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationError, setLocationError] = useState("");

  const getCurrentLocation = async (GOOGLE_API_KEY) => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported");
      return;
    }

    setLocationError("Getting your location...");

    try {
      // Google Geolocation API
      const response = await fetch(
        `https://www.googleapis.com/geolocation/v1/geolocate?key=${GOOGLE_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ considerIp: true }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const lat = data.location.lat;
        const lng = data.location.lng;
        const accuracy = data.accuracy;

        setLatitude(lat);
        setLongitude(lng);

        let accuracyStatus = "";
        if (accuracy < 50) accuracyStatus = "Excellent";
        else if (accuracy < 200) accuracyStatus = "Good";
        else if (accuracy < 1000)
          accuracyStatus = "Fair - Please adjust marker if needed";
        else accuracyStatus = "Poor (IP-based) - Please drag marker";

        setLocationError(`📍 ${accuracyStatus} (±${Math.round(accuracy)}m)`);

        return { lat, lng, accuracy };
      } else {
        fallbackToNavigator();
      }
    } catch (error) {
      console.error("Google Geolocation failed:", error);
      fallbackToNavigator();
    }
  };

  const fallbackToNavigator = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        setLatitude(lat);
        setLongitude(lng);

        let accuracyStatus = "";
        if (accuracy < 50) accuracyStatus = "Excellent";
        else if (accuracy < 200) accuracyStatus = "Good";
        else if (accuracy < 1000) accuracyStatus = "Fair - Please adjust marker";
        else accuracyStatus = "Poor - Please drag marker";

        setLocationError(`📍 ${accuracyStatus} (±${Math.round(accuracy)}m)`);

        return { lat, lng, accuracy };
      },
      (error) => {
        let errorMsg = "Unable to get location. ";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg += "Please enable location permissions.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg += "Location unavailable.";
            break;
          case error.TIMEOUT:
            errorMsg += "Request timed out.";
            break;
        }
        setLocationError(errorMsg);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  return { latitude, longitude, locationError, getCurrentLocation };
};
