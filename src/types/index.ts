export type DistanceUnit = "mi" | "km";
export type VolumeUnit = "gal" | "L";

export interface Vehicle {
  id: string;
  name: string | null;
  year: number | null;
  make: string | null;
  model: string | null;
  fuelType: string | null;
  odometerUnit: DistanceUnit;
  volumeUnit: VolumeUnit;
  currency: string;
  isArchived: boolean;
  createdAt: number;
}

export interface FillUp {
  id: string;
  vehicleId: string;
  date: number;
  odometer: number;
  volume: number;
  totalCost: number;
  pricePerUnit: number;
  isFullTank: boolean;
  stationName: string | null;
  notes: string | null;
  photoUri: string | null;
  createdAt: number;
}

export interface MaintenanceType {
  id: string;
  name: string;
  defaultIntervalMiles: number | null;
  defaultIntervalMonths: number | null;
  isPreset: boolean;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  maintenanceTypeId: string;
  date: number;
  odometer: number;
  cost: number | null;
  notes: string | null;
  createdAt: number;
}

// Per-vehicle override of a maintenance type's default interval,
// e.g. a vehicle running full-synthetic oil on a 10,000 mi change interval
// instead of the type's global default.
export interface VehicleMaintenanceSetting {
  id: string;
  vehicleId: string;
  maintenanceTypeId: string;
  intervalMiles: number | null;
  intervalMonths: number | null;
}

export interface RefMake {
  id: string;
  name: string;
}

export interface RefModel {
  id: string;
  makeId: string;
  name: string;
  yearStart: number | null;
  yearEnd: number | null;
}
