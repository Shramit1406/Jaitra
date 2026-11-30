import { create } from 'zustand';

export type MeshStatus = 'connected' | 'searching' | 'offline';
export type SOSActivationMode = 'confirm' | 'hold';

export interface Location {
  name: string;
  lat: number;
  lng: number;
}

export interface DraftlyState {
  // Location
  pickup: string;
  dropoff: string;
  pickupCoords: Location | null;
  dropoffCoords: Location | null;
  currentLocation: Location | null;
  selectedRoad: string | null;
  setPickup: (pickup: string) => void;
  setDropoff: (dropoff: string) => void;
  setPickupCoords: (coords: Location | null) => void;
  setDropoffCoords: (coords: Location | null) => void;
  setCurrentLocation: (location: Location) => void;
  setSelectedRoad: (roadId: string | null) => void;

  // SOS
  sosActive: boolean;
  sosActivationMode: SOSActivationMode;
  activateSOS: () => void;
  resolveSOS: () => void;
  setSOSActivationMode: (mode: SOSActivationMode) => void;

  // Mesh
  meshStatus: MeshStatus;
  setMeshStatus: (status: MeshStatus) => void;

  // Routes
  showResults: boolean;
  setShowResults: (show: boolean) => void;
}

export const useDraftlyStore = create<DraftlyState>((set) => ({
  pickup: '',
  dropoff: '',
  pickupCoords: null,
  dropoffCoords: null,
  currentLocation: null,
  selectedRoad: null,
  setPickup: (pickup) => set({ pickup }),
  setDropoff: (dropoff) => set({ dropoff }),
  setPickupCoords: (pickupCoords) => set({ pickupCoords }),
  setDropoffCoords: (dropoffCoords) => set({ dropoffCoords }),
  setCurrentLocation: (currentLocation) => set({ currentLocation }),
  setSelectedRoad: (selectedRoad) => set({ selectedRoad }),

  sosActive: false,
  sosActivationMode: 'hold',
  activateSOS: () => set({ sosActive: true }),
  resolveSOS: () => set({ sosActive: false }),
  setSOSActivationMode: (sosActivationMode) => set({ sosActivationMode }),

  meshStatus: 'searching',
  setMeshStatus: (meshStatus) => set({ meshStatus }),

  showResults: false,
  setShowResults: (showResults) => set({ showResults }),
}));
