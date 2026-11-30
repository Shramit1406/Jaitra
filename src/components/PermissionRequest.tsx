import { useEffect, useState } from "react";
import { AlertCircle, MapPin, Bluetooth } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface PermissionRequestProps {
  onComplete: () => void;
}

const PermissionRequest = ({ onComplete }: PermissionRequestProps) => {
  const [locationGranted, setLocationGranted] = useState(false);
  const [bluetoothGranted, setBluetoothGranted] = useState(false);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    // Auto-request permissions on mount
    if (!asked) {
      requestLocationPermission();
      requestBluetoothPermission();
      setAsked(true);
    }
  }, [asked]);

  const requestLocationPermission = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationGranted(true);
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
  };

  const requestBluetoothPermission = async () => {
    try {
      if ((navigator as any).bluetooth && (navigator as any).bluetooth.requestDevice) {
        // Just check if we can access Bluetooth API
        setBluetoothGranted(true);
      }
    } catch (error) {
      console.warn("Bluetooth not available:", error);
    }
  };

  const handleContinue = () => {
    onComplete();
  };

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-card border max-w-md w-full p-6 space-y-4 relative z-[10000]">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Permissions Required</h2>
        </div>

        <p className="text-sm text-muted-foreground">
          Jaitra needs some permissions to provide the best experience:
        </p>

        <div className="space-y-3">
          {/* Location Permission */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-accent/50">
            <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sm text-foreground">Location Access</p>
              <p className="text-xs text-muted-foreground">
                Show your current location on the map and identify nearby roads
              </p>
            </div>
            {locationGranted && (
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                <svg
                  className="w-3 h-3 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Bluetooth Permission */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-accent/50">
            <Bluetooth className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sm text-foreground">Bluetooth Access</p>
              <p className="text-xs text-muted-foreground">
                Connect to nearby devices for mesh networking and SOS broadcasting
              </p>
            </div>
            {bluetoothGranted && (
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                <svg
                  className="w-3 h-3 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        <Alert className="bg-blue-500/10 border-blue-500/20">
          <AlertCircle className="w-4 h-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-700">
            You can change these permissions anytime in your browser settings
          </AlertDescription>
        </Alert>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => onComplete()}>
            Skip for Now
          </Button>
          <Button className="flex-1" onClick={handleContinue}>
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PermissionRequest;
