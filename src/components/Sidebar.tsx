import { useState } from "react";
import { Bookmark, Clock, MapPin, Route, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import LocationInput from "./LocationInput";
import JourneyCard from "./JourneyCard";
import SOSButton from "./SOSButton";
import MeshCard from "./MeshCard";
import { useDraftlyStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";

const mockJourneys = [
  { modes: ["walking" as const, "metro" as const, "cab" as const], totalTime: "32 min", totalCost: "$8", safetyScore: 340, congestion: "low" as const, incidents: 0 },
  { modes: ["bus" as const, "walking" as const], totalTime: "45 min", totalCost: "$3", safetyScore: 280, congestion: "medium" as const, incidents: 1 },
  { modes: ["cab" as const], totalTime: "22 min", totalCost: "$18", safetyScore: 195, congestion: "high" as const, incidents: 2 },
  { modes: ["walking" as const, "bus" as const, "metro" as const], totalTime: "55 min", totalCost: "$4", safetyScore: 365, congestion: "low" as const, incidents: 0 },
];

const bookmarks = [
  { name: "Home → Office", icon: "🏠" },
  { name: "Office → Gym", icon: "💪" },
  { name: "Home → Airport", icon: "✈️" },
];

interface SidebarProps {
  onSelectPickupOnMap?: () => void;
  onSelectDropoffOnMap?: () => void;
}

const Sidebar = ({ onSelectPickupOnMap, onSelectDropoffOnMap }: SidebarProps) => {
  const { pickup, dropoff, setPickup, setDropoff, showResults, setShowResults, sosActive } = useDraftlyStore();
  const [showBookmarks, setShowBookmarks] = useState(true);

  const handleSearch = () => {
    if (pickup && dropoff) {
      setShowResults(true);
    }
  };

  return (
    <div className="w-[380px] h-full bg-card border-r flex flex-col shrink-0">
      {/* Search section */}
      <div className="p-4 space-y-3 border-b">
        <LocationInput 
          label="Pickup" 
          placeholder="Enter or click map" 
          value={pickup} 
          onChange={setPickup} 
          icon="pickup"
          onMapSelect={onSelectPickupOnMap}
        />
        <LocationInput 
          label="Destination" 
          placeholder="Where are you going?" 
          value={dropoff} 
          onChange={setDropoff} 
          icon="drop"
          onMapSelect={onSelectDropoffOnMap}
        />
        <Button onClick={handleSearch} className="w-full h-11 gradient-primary shadow-primary-glow font-semibold text-body">
          <Route className="w-4 h-4 mr-2" />
          Find Safe Rides
        </Button>
      </div>

      {/* Mesh status */}
      <div className="px-4 pt-3">
        <MeshCard />
      </div>

      {/* SOS active indicator in sidebar */}
      {sosActive && (
        <div className="mx-4 mt-3 rounded-xl bg-sos-red/10 border border-sos-red/20 p-3 flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-sos-red animate-pulse" />
          <span className="text-small font-bold text-sos-red">SOS Active — Broadcasting via Mesh</span>
        </div>
      )}

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {showResults ? (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-h3 text-foreground">Routes Found</h3>
                <button onClick={() => setShowResults(false)} className="text-small text-primary font-medium hover:underline">
                  Clear
                </button>
              </div>
              {mockJourneys.map((journey, i) => (
                <JourneyCard key={i} {...journey} index={i} />
              ))}
            </motion.div>
          ) : (
            <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 space-y-4">
              <div>
                <button onClick={() => setShowBookmarks(!showBookmarks)} className="flex items-center justify-between w-full mb-2">
                  <span className="flex items-center gap-2 text-h3 text-foreground">
                    <Bookmark className="w-4 h-4 text-primary" />
                    Saved Routes
                  </span>
                  <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showBookmarks ? "rotate-180" : ""}`} />
                </button>
                {showBookmarks && (
                  <div className="space-y-1.5">
                    {bookmarks.map((b, i) => (
                      <button key={i} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors text-left">
                        <span className="text-lg">{b.icon}</span>
                        <span className="text-body font-medium text-foreground">{b.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <span className="flex items-center gap-2 text-h3 text-foreground mb-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  Recent
                </span>
                <div className="space-y-1.5">
                  {["Central Station → Downtown Mall", "Airport → Hotel Marriott"].map((r, i) => (
                    <button key={i} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors text-left">
                      <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-body text-foreground truncate">{r}</span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SOS Button */}
      <SOSButton />
    </div>
  );
};

export default Sidebar;
