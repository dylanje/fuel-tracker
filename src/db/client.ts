import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import * as SQLite from "expo-sqlite";
import { openDatabase } from "./schema";
import type { FillUp, MaintenanceType, Vehicle } from "@/types";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb() {
  if (!dbPromise) dbPromise = openDatabase();
  return dbPromise;
}

// --- Vehicles ---------------------------------------------------------

export async function createVehicle(
  input: Omit<Vehicle, "id" | "createdAt" | "isArchived">
): Promise<Vehicle> {
  const db = await getDb();
  const id = uuidv4();
  const createdAt = Date.now();

  await db.runAsync(
    `INSERT INTO vehicles
       (id, name, year, make, model, fuel_type, odometer_unit, volume_unit, currency, is_archived, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    [
      id,
      input.name,
      input.year,
      input.make,
      input.model,
      input.fuelType,
      input.odometerUnit,
      input.volumeUnit,
      input.currency,
      createdAt,
    ]
  );

  return { ...input, id, isArchived: false, createdAt };
}

export async function listVehicles(): Promise<Vehicle[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM vehicles WHERE is_archived = 0 ORDER BY created_at ASC`
  );
  return rows.map(mapVehicleRow);
}

function mapVehicleRow(row: any): Vehicle {
  return {
    id: row.id,
    name: row.name,
    year: row.year,
    make: row.make,
    model: row.model,
    fuelType: row.fuel_type,
    odometerUnit: row.odometer_unit,
    volumeUnit: row.volume_unit,
    currency: row.currency,
    isArchived: !!row.is_archived,
    createdAt: row.created_at,
  };
}

// Falls back through year/make/model when the user hasn't set a custom name.
export function getVehicleDisplayName(vehicle: Vehicle): string {
  if (vehicle.name && vehicle.name.trim().length > 0) return vehicle.name;
  const parts = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "My vehicle";
}

// --- Fill-ups -----------------------------------------------------------

export async function createFillUp(
  input: Omit<FillUp, "id" | "createdAt" | "pricePerUnit">
): Promise<FillUp> {
  const db = await getDb();
  const id = uuidv4();
  const createdAt = Date.now();
  const pricePerUnit = input.volume > 0 ? input.totalCost / input.volume : 0;

  await db.runAsync(
    `INSERT INTO fill_ups
       (id, vehicle_id, date, odometer, volume, total_cost, price_per_unit,
        is_full_tank, station_name, notes, photo_uri, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.vehicleId,
      input.date,
      input.odometer,
      input.volume,
      input.totalCost,
      pricePerUnit,
      input.isFullTank ? 1 : 0,
      input.stationName,
      input.notes,
      input.photoUri,
      createdAt,
    ]
  );

  return { ...input, id, pricePerUnit, createdAt };
}

export async function listFillUps(vehicleId: string): Promise<FillUp[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM fill_ups WHERE vehicle_id = ? ORDER BY date DESC`,
    [vehicleId]
  );
  return rows.map(mapFillUpRow);
}

function mapFillUpRow(row: any): FillUp {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    date: row.date,
    odometer: row.odometer,
    volume: row.volume,
    totalCost: row.total_cost,
    pricePerUnit: row.price_per_unit,
    isFullTank: !!row.is_full_tank,
    stationName: row.station_name,
    notes: row.notes,
    photoUri: row.photo_uri,
    createdAt: row.created_at,
  };
}

// Projects a likely next odometer reading from the vehicle's fill-up
// history, used to prefill the confirm form with minimal typing.
export async function projectNextOdometer(
  vehicleId: string
): Promise<number | null> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ odometer: number; date: number }>(
    `SELECT odometer, date FROM fill_ups
     WHERE vehicle_id = ? ORDER BY date DESC LIMIT 5`,
    [vehicleId]
  );
  if (rows.length === 0) return null;
  if (rows.length === 1) return rows[0].odometer;

  const oldest = rows[rows.length - 1];
  const newest = rows[0];
  const days = Math.max(1, (newest.date - oldest.date) / 86_400_000);
  const milesPerDay = (newest.odometer - oldest.odometer) / days;
  const daysSinceLast = (Date.now() - newest.date) / 86_400_000;

  return Math.round(newest.odometer + milesPerDay * daysSinceLast);
}

// Average MPG (or L/100km) computed on the fly from consecutive full-tank
// fill-ups only, so a partial fill never silently skews the number.
export async function computeAverageEconomy(
  vehicleId: string
): Promise<number | null> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ odometer: number; volume: number; is_full_tank: number }>(
    `SELECT odometer, volume, is_full_tank FROM fill_ups
     WHERE vehicle_id = ? ORDER BY date ASC`,
    [vehicleId]
  );

  const fullTankRows = rows.filter((r) => r.is_full_tank);
  if (fullTankRows.length < 2) return null;

  let totalDistance = 0;
  let totalVolume = 0;
  for (let i = 1; i < fullTankRows.length; i++) {
    const distance = fullTankRows[i].odometer - fullTankRows[i - 1].odometer;
    if (distance <= 0) continue;
    totalDistance += distance;
    totalVolume += fullTankRows[i].volume;
  }

  return totalVolume > 0 ? totalDistance / totalVolume : null;
}

// --- Maintenance types ----------------------------------------------------

export async function listMaintenanceTypes(): Promise<MaintenanceType[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM maintenance_types ORDER BY is_preset DESC, name ASC`
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    defaultIntervalMiles: row.default_interval_miles,
    defaultIntervalMonths: row.default_interval_months,
    isPreset: !!row.is_preset,
  }));
}
