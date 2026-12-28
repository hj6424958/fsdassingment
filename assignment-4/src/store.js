const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

const EMPTY_STORE = { trains: [], passengers: [], bookings: [] };

function readStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(EMPTY_STORE, null, 2), 'utf8');
  }
  const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  return {
    trains: Array.isArray(parsed.trains) ? parsed.trains : [],
    passengers: Array.isArray(parsed.passengers) ? parsed.passengers : [],
    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
  };
}

function writeStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempFile, DATA_FILE);
}

function generatePassengerId(passengers) {
  const nums = passengers
    .map((p) => {
      const m = /^ps-(\d+)$/.exec(String(p.id || ''));
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `ps-${next}`;
}

function generatePNR(bookings) {
  const existing = new Set(bookings.map((b) => String(b.pnr).toUpperCase()));
  let pnr;
  do {
    const digits = Math.floor(1000000 + Math.random() * 9000000);
    pnr = `PNR${digits}`;
  } while (existing.has(pnr));
  return pnr;
}

module.exports = {
  readStore,
  writeStore,
  generatePassengerId,
  generatePNR,
};
