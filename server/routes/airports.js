import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const airportsFilePath = path.join(__dirname, '../data/airports.json');
let airports = [];

try {
  airports = JSON.parse(fs.readFileSync(airportsFilePath, 'utf-8'));
} catch (err) {
  console.error('Error loading airports data:', err);
}

// GET /api/airports - Search or list airports
router.get('/', (req, res) => {
  const query = (req.query.q || '').trim().toLowerCase();
  if (!query) {
    return res.json(airports.slice(0, 15));
  }

  const results = airports.filter(
    (a) =>
      a.code.toLowerCase().includes(query) ||
      a.city.toLowerCase().includes(query) ||
      a.name.toLowerCase().includes(query) ||
      a.country.toLowerCase().includes(query)
  );

  res.json(results);
});

// GET /api/airports/:code - Get single airport by code
router.get('/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const airport = airports.find((a) => a.code === code);
  if (!airport) {
    return res.status(404).json({ error: 'Airport not found' });
  }
  res.json(airport);
});

export default router;
