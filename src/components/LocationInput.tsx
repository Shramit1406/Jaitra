import { MapPin, Navigation, Search, Crosshair } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDraftlyStore } from "@/lib/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface LocationInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon?: "pickup" | "drop";
  onMapSelect?: () => void;
}

const LocationInput = ({ label, placeholder, value, onChange, icon = "pickup", onMapSelect }: LocationInputProps) => {
  const { currentLocation, pickupCoords, dropoffCoords } = useDraftlyStore();
  const selectedCoords = icon === "pickup" ? pickupCoords : dropoffCoords;

  const handleCurrentLocation = () => {
    if (currentLocation) {
      onChange(currentLocation.name);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-small font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
      <div className="relative flex gap-1">
        <div className="relative flex-1">
          <div className="absolute left-3 top-1/2 -translate-y-1/2">
            {icon === "pickup" ? (
              <div className="w-3 h-3 rounded-full bg-safety-green border-2 border-card shadow-sm" />
            ) : (
              <div className="w-3 h-3 rounded-sm bg-sos-red border-2 border-card shadow-sm" />
            )}
          </div>
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="pl-9 pr-10 h-11 bg-accent/50 border-transparent focus:border-primary/30 focus:bg-card transition-colors text-body"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors">
                {icon === "pickup" ? <Navigation className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {currentLocation && (
                <>
                  <DropdownMenuItem onClick={handleCurrentLocation}>
                    <Crosshair className="w-4 h-4 mr-2" />
                    <span>Current Location</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={onMapSelect}>
                <MapPin className="w-4 h-4 mr-2" />
                <span>Select on Map</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {selectedCoords && (
        <div className="text-xs text-muted-foreground px-3 py-1 bg-accent/30 rounded-md">
          {selectedCoords.lat.toFixed(4)}, {selectedCoords.lng.toFixed(4)}
        </div>
      )}
    </div>
  );
};

export default LocationInput;
