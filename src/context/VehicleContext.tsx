import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { listVehicles } from "@/db/client";
import type { Vehicle } from "@/types";

interface VehicleContextValue {
  vehicles: Vehicle[];
  selectedVehicle: Vehicle | null;
  selectVehicle: (id: string) => void;
  refreshVehicles: () => Promise<void>;
  loading: boolean;
}

const VehicleContext = createContext<VehicleContextValue | undefined>(
  undefined
);

export function VehicleProvider({ children }: { children: React.ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshVehicles = useCallback(async () => {
    const rows = await listVehicles();
    setVehicles(rows);
    // Keep the current selection if it still exists, otherwise default
    // to the most recently added vehicle.
    setSelectedId((current) => {
      if (current && rows.some((v) => v.id === current)) return current;
      return rows.length > 0 ? rows[rows.length - 1].id : null;
    });
  }, []);

  useEffect(() => {
    refreshVehicles().finally(() => setLoading(false));
  }, [refreshVehicles]);

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedId) ?? null;

  return (
    <VehicleContext.Provider
      value={{
        vehicles,
        selectedVehicle,
        selectVehicle: setSelectedId,
        refreshVehicles,
        loading,
      }}
    >
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicle() {
  const ctx = useContext(VehicleContext);
  if (!ctx) throw new Error("useVehicle must be used within VehicleProvider");
  return ctx;
}
