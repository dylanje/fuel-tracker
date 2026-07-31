import * as SQLite from "expo-sqlite";

// Bump this and add a new entry to MIGRATIONS when the schema changes.
const CURRENT_VERSION = 1;

const MIGRATIONS: Record<number, string> = {
  1: `
    CREATE TABLE vehicles (
      id TEXT PRIMARY KEY,
      name TEXT,
      year INTEGER,
      make TEXT,
      model TEXT,
      fuel_type TEXT,
      odometer_unit TEXT NOT NULL DEFAULT 'mi',
      volume_unit TEXT NOT NULL DEFAULT 'gal',
      currency TEXT NOT NULL DEFAULT 'USD',
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE fill_ups (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL REFERENCES vehicles(id),
      date INTEGER NOT NULL,
      odometer REAL NOT NULL,
      volume REAL NOT NULL,
      total_cost REAL NOT NULL,
      price_per_unit REAL NOT NULL,
      is_full_tank INTEGER NOT NULL DEFAULT 1,
      station_name TEXT,
      notes TEXT,
      photo_uri TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX idx_fill_ups_vehicle_date ON fill_ups(vehicle_id, date);

    CREATE TABLE maintenance_types (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      default_interval_miles INTEGER,
      default_interval_months INTEGER,
      is_preset INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE maintenance_logs (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL REFERENCES vehicles(id),
      maintenance_type_id TEXT NOT NULL REFERENCES maintenance_types(id),
      date INTEGER NOT NULL,
      odometer REAL NOT NULL,
      cost REAL,
      notes TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX idx_maint_logs_vehicle_type_date
      ON maintenance_logs(vehicle_id, maintenance_type_id, date);

    -- Per-vehicle override of a maintenance type's default interval.
    CREATE TABLE vehicle_maintenance_settings (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL REFERENCES vehicles(id),
      maintenance_type_id TEXT NOT NULL REFERENCES maintenance_types(id),
      interval_miles INTEGER,
      interval_months INTEGER,
      UNIQUE(vehicle_id, maintenance_type_id)
    );

    -- Reference data bundled with the app (seeded from a build-time NHTSA
    -- vPIC snapshot) so year/make/model pickers work fully offline.
    CREATE TABLE ref_makes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE ref_models (
      id TEXT PRIMARY KEY,
      make_id TEXT NOT NULL REFERENCES ref_makes(id),
      name TEXT NOT NULL,
      year_start INTEGER,
      year_end INTEGER
    );
    CREATE INDEX idx_ref_models_make ON ref_models(make_id);

    CREATE TABLE app_meta (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `,
};

const DEFAULT_MAINTENANCE_PRESETS: Array<{
  name: string;
  intervalMiles: number | null;
  intervalMonths: number | null;
}> = [
  { name: "Oil change", intervalMiles: 5000, intervalMonths: 6 },
  { name: "Tires rotated", intervalMiles: 6000, intervalMonths: null },
  { name: "Wiper blades", intervalMiles: null, intervalMonths: 12 },
  { name: "Spark plugs", intervalMiles: 30000, intervalMonths: null },
  { name: "Air filter", intervalMiles: 15000, intervalMonths: null },
  { name: "Battery", intervalMiles: null, intervalMonths: 48 },
];

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync("fuel-tracker.db");
  await db.execAsync("PRAGMA foreign_keys = ON;");
  await runMigrations(db);
  return db;
}

async function runMigrations(db: SQLite.SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version;"
  );
  let version = row?.user_version ?? 0;

  while (version < CURRENT_VERSION) {
    const next = version + 1;
    const statements = MIGRATIONS[next];
    if (!statements) break;

    await db.execAsync(statements);

    if (next === 1) {
      await seedMaintenancePresets(db);
    }

    await db.execAsync(`PRAGMA user_version = ${next};`);
    version = next;
  }
}

async function seedMaintenancePresets(db: SQLite.SQLiteDatabase) {
  for (const preset of DEFAULT_MAINTENANCE_PRESETS) {
    await db.runAsync(
      `INSERT INTO maintenance_types
         (id, name, default_interval_miles, default_interval_months, is_preset)
       VALUES (lower(hex(randomblob(16))), ?, ?, ?, 1)`,
      [preset.name, preset.intervalMiles, preset.intervalMonths]
    );
  }
}
