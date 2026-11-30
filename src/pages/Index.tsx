import { useState } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import MapView from "@/components/MapView";
import SOSActivePanel from "@/components/SOSActivePanel";
import PermissionRequest from "@/components/PermissionRequest";
import { useDraftlyStore } from "@/lib/store";

const Index = () => {
  const { sosActive } = useDraftlyStore();
  const [mapMode, setMapMode] = useState<"pickup" | "dropoff" | null>(null);
  const [permissionsShown, setPermissionsShown] = useState(false);

  const handleSelectPickupOnMap = () => {
    setMapMode("pickup");
  };

  const handleSelectDropoffOnMap = () => {
    setMapMode("dropoff");
  };

  const handlePermissionComplete = () => {
    setPermissionsShown(true);
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {!permissionsShown && <PermissionRequest onComplete={handlePermissionComplete} />}
      <Header />
      <div className="flex flex-1 min-h-0 relative">
        <Sidebar onSelectPickupOnMap={handleSelectPickupOnMap} onSelectDropoffOnMap={handleSelectDropoffOnMap} />
        <MapView mapMode={mapMode} onMapModeChange={setMapMode} />
        {sosActive && <SOSActivePanel />}
      </div>
    </div>
  );
};

export default Index;
