import { useEffect, useState, useRef } from "react";
import { Locate, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDraftlyStore, Location } from "@/lib/store";

interface MapViewProps {
  mapMode: "pickup" | "dropoff" | null;
  onMapModeChange: (mode: "pickup" | "dropoff" | null) => void;
}

const MapView = ({ mapMode, onMapModeChange }: MapViewProps) => {
  const {
    setPickupCoords,
    setDropoffCoords,
    pickupCoords,
    dropoffCoords,
    currentLocation,
    setCurrentLocation,
  } = useDraftlyStore();

  const [mapCenter, setMapCenter] = useState<[number, number]>([28.6139, 77.2090]);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Load Google Maps API
  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "AIzaSyDummy"}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setMapLoaded(true);
    };
    script.onerror = () => {
      console.error("Failed to load Google Maps API");
    };
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current) return;

    // Request user location
    if (navigator.geolocation && !currentLocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: Location = {
            name: "Your Current Location",
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCurrentLocation(location);
          setMapCenter([location.lat, location.lng]);
        },
        (error) => {
          console.warn("Location permission denied:", error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    }

    const map = new (window as any).google.maps.Map(mapContainerRef.current, {
      zoom: 15,
      center: {
        lat: mapCenter[0],
        lng: mapCenter[1],
      },
      mapTypeId: "roadmap",
      fullscreenControl: false,
      streetViewControl: false,
    });

    mapRef.current = map;

    // Add click listener for location selection
    map.addListener("click", (event: any) => {
      if (!mapMode) return;

      const location: Location = {
        name: `${event.latLng.lat().toFixed(4)}, ${event.latLng.lng().toFixed(4)}`,
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      };

      if (mapMode === "pickup") {
        setPickupCoords(location);
      } else {
        setDropoffCoords(location);
      }
      onMapModeChange(null);
    });

    // Add current location marker
    if (currentLocation) {
      new (window as any).google.maps.Marker({
        position: {
          lat: currentLocation.lat,
          lng: currentLocation.lng,
        },
        map: map,
        title: "Your Location",
        icon: "https://maps.google.com/mapfiles/ms/micons/blue-dot.png",
      });
    }

    // Add pickup marker
    if (pickupCoords) {
      new (window as any).google.maps.Marker({
        position: {
          lat: pickupCoords.lat,
          lng: pickupCoords.lng,
        },
        map: map,
        title: `${pickupCoords.name} (Pickup)`,
        icon: "https://maps.google.com/mapfiles/ms/micons/green-dot.png",
      });
    }

    // Add dropoff marker
    if (dropoffCoords) {
      new (window as any).google.maps.Marker({
        position: {
          lat: dropoffCoords.lat,
          lng: dropoffCoords.lng,
        },
        map: map,
        title: `${dropoffCoords.name} (Dropoff)`,
        icon: "https://maps.google.com/mapfiles/ms/micons/red-dot.png",
      });
    }

    return () => {
      // Cleanup not needed for Google Maps
    };
  }, [mapLoaded, mapCenter, currentLocation, pickupCoords, dropoffCoords, mapMode]);

  // Handle current location button
  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const location: Location = {
          name: "Your Current Location",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentLocation(location);
        setMapCenter([location.lat, location.lng]);
        if (mapRef.current) {
          mapRef.current.setCenter({
            lat: location.lat,
            lng: location.lng,
          });
        }
      });
    }
  };

  return (
    <div className="flex-1 relative bg-muted/30 overflow-hidden flex flex-col">
      <div ref={mapContainerRef} className="flex-1 w-full" />

      {/* Map mode indicator */}
      {mapMode && (
        <div className="absolute top-4 left-4 bg-card/95 backdrop-blur-sm rounded-lg border shadow-card px-3 py-2 z-[400]">
          <p className="text-small font-semibold text-primary">
            Click map to set {mapMode === "pickup" ? "Pickup" : "Destination"} location
          </p>
        </div>
      )}

      {/* Map controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-[400]">
        <Button
          size="icon"
          variant="secondary"
          className="bg-card shadow-card h-9 w-9"
          onClick={handleCurrentLocation}
          title="Get current location"
        >
          <Locate className="w-4 h-4" />
        </Button>
      </div>

      {/* Mode selection panel */}
      {!mapMode && (
        <div className="absolute bottom-4 left-4 right-4 z-[400]">
          <div className="bg-card/95 backdrop-blur-sm rounded-xl border shadow-card p-3 flex gap-2 flex-wrap">
            <Button
              size="sm"
              variant={mapMode === "pickup" ? "default" : "outline"}
              onClick={() => onMapModeChange("pickup")}
              className="text-xs"
            >
              Select Pickup
            </Button>
            <Button
              size="sm"
              variant={mapMode === "dropoff" ? "default" : "outline"}
              onClick={() => onMapModeChange("dropoff")}
              className="text-xs"
            >
              Select Destination
            </Button>
          </div>
        </div>
      )}

      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-[300]">
          <div className="bg-card rounded-lg p-4 shadow-lg">
            <p className="text-small font-medium text-foreground">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
