const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

let dbInstance = null;

const connectDB = async () => {
  if (dbInstance) return dbInstance;

  const configuredPath = process.env.DB_PATH || './bloodbank.sqlite';
  const resolvedPath = configuredPath === ':memory:'
    ? ':memory:'
    : path.isAbsolute(configuredPath)
      ? configuredPath
      : path.resolve(__dirname, '..', configuredPath);

  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  dbInstance = await open({ filename: resolvedPath, driver: sqlite3.Database });
  await dbInstance.exec('PRAGMA foreign_keys = ON;');
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'donor' CHECK (role IN ('donor', 'needed', 'admin')),
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS donors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      bloodGroup TEXT NOT NULL CHECK (bloodGroup IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
      age INTEGER NOT NULL CHECK (age >= 18 AND age <= 65),
      city TEXT NOT NULL,
      lastDonationDate TEXT DEFAULT NULL,
      isAvailable INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE TABLE IF NOT EXISTS blood_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bloodGroup TEXT NOT NULL UNIQUE CHECK (bloodGroup IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
      unitsAvailable INTEGER NOT NULL DEFAULT 0 CHECK (unitsAvailable >= 0),
      isAvailable INTEGER NOT NULL DEFAULT 0,
      availabilityStatus TEXT NOT NULL DEFAULT 'Out of Stock' CHECK (availabilityStatus IN ('Available', 'Low Stock', 'Out of Stock')),
      lastUpdatedBy INTEGER DEFAULT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lastUpdatedBy) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE TABLE IF NOT EXISTS blood_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      patientName TEXT NOT NULL,
      bloodGroup TEXT NOT NULL CHECK (bloodGroup IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
      unitsRequired INTEGER NOT NULL CHECK (unitsRequired >= 1 AND unitsRequired <= 20),
      hospital TEXT NOT NULL,
      city TEXT NOT NULL,
      phone TEXT NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'Normal' CHECK (urgency IN ('Normal', 'Urgent', 'Critical')),
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Fulfilled', 'Rejected')),
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  console.log(`SQLite Connected: ${resolvedPath}`);
  return dbInstance;
};

const getDB = () => {
  if (!dbInstance) throw new Error('Database has not been initialized. Call connectDB() first.');
  return dbInstance;
};

const closeDB = async () => {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
};

module.exports = { connectDB, getDB, closeDB };
