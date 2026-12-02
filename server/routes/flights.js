import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const promosFilePath = path.join(__dirname, '../data/promos.json');
let promos = [];
try {
  promos = JSON.parse(fs.readFileSync(promosFilePath, 'utf-8'));
} catch (err) {
  console.error('Error loading promos:', err);
}

// Master airline templates for realistic flight generation
const AIRLINES = [
  { code: 'EK', name: 'Emirates', color: '#d71921', bg: 'bg-red-600', alliance: 'Independent', rating: 4.8 },
  { code: 'BA', name: 'British Airways', color: '#075aaa', bg: 'bg-blue-800', alliance: 'Oneworld', rating: 4.6 },
  { code: 'DL', name: 'Delta Air Lines', color: '#e01933', bg: 'bg-rose-700', alliance: 'SkyTeam', rating: 4.7 },
  { code: 'AI', name: 'Air India', color: '#ea1b28', bg: 'bg-red-700', alliance: 'Star Alliance', rating: 4.3 },
  { code: '6E', name: 'IndiGo', color: '#001b94', bg: 'bg-blue-900', alliance: 'Independent', rating: 4.4 },
  { code: 'SQ', name: 'Singapore Airlines', color: '#f7931e', bg: 'bg-amber-600', alliance: 'Star Alliance', rating: 4.9 },
  { code: 'LH', name: 'Lufthansa', color: '#05164d', bg: 'bg-indigo-950', alliance: 'Star Alliance', rating: 4.5 },
  { code: 'QR', name: 'Qatar Airways', color: '#5c0632', bg: 'bg-fuchsia-950', alliance: 'Oneworld', rating: 4.8 },
  { code: 'UA', name: 'United Airlines', color: '#002244', bg: 'bg-slate-900', alliance: 'Star Alliance', rating: 4.4 }
];

const AIRCRAFTS = [
  'Boeing 787-9 Dreamliner',
  'Airbus A350-900 Ultra',
  'Boeing 777-300ER',
  'Airbus A321neo',
  'Airbus A320neo'
];

// Helper to generate consistent hash-based pseudo-random numbers
function getSeedNumber(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Generate realistic base distance/duration between airports
function estimateFlightMetrics(fromCode, toCode) {
  const seed = getSeedNumber(`${fromCode}-${toCode}`);
  const baseMinutes = 120 + (seed % 650); // 2 hours to ~13 hours
  const basePrice = 140 + Math.floor((baseMinutes / 60) * 55) + (seed % 90);
  return { baseMinutes, basePrice };
}

// Generate 14-day price trend for low-fare calendar
function generateFareCalendar(from, to, targetDate, basePrice) {
  const dates = [];
  let base = new Date(targetDate);
  if (isNaN(base.getTime())) {
    base = new Date();
  }
  
  for (let i = -6; i <= 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const daySeed = getSeedNumber(`${from}-${to}-${dateStr}`);
    
    // Day of week price fluctuation: weekends slightly higher, Tuesdays/Wednesdays cheaper
    const dayOfWeek = d.getDay();
    let dayMod = (dayOfWeek === 2 || dayOfWeek === 3) ? -35 : (dayOfWeek === 0 || dayOfWeek === 6) ? 45 : 0;
    const variation = (daySeed % 70) - 30 + dayMod;
    const price = Math.max(89, basePrice + variation);
    
    dates.push({
      date: dateStr,
      price,
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      formatted: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    });
  }

  // Find lowest price to mark best value
  const minPrice = Math.min(...dates.map(d => d.price));
  return dates.map(d => ({
    ...d,
    isCheapest: d.price === minPrice,
    isHigh: d.price > minPrice * 1.3
  }));
}

// GET /api/flights/search - Core search endpoint
router.get('/search', (req, res) => {
  const {
    from = 'JFK',
    to = 'LHR',
    departureDate = new Date().toISOString().split('T')[0],
    returnDate,
    tripType = 'one-way',
    passengers = 1,
    cabinClass = 'economy',
    specialFare = 'regular'
  } = req.query;

  // Sanitize and validate departure date (prevent DoS SEC-07)
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  const safeDepartureDate = (departureDate && dateRegex.test(departureDate) && !isNaN(new Date(departureDate).getTime()))
    ? departureDate
    : new Date().toISOString().split('T')[0];

  const numPassengers = Math.max(1, Math.min(9, parseInt(passengers, 10) || 1));
  const { baseMinutes, basePrice: rawBasePrice } = estimateFlightMetrics(from, to);

  // Cabin multiplier
  let cabinMultiplier = 1;
  if (cabinClass === 'premium_economy') cabinMultiplier = 1.45;
  if (cabinClass === 'business') cabinMultiplier = 2.6;
  if (cabinClass === 'first') cabinMultiplier = 4.2;

  // Special fare discount (Student, Senior, etc.)
  let fareDiscountPercent = 0;
  if (specialFare === 'student') fareDiscountPercent = 12;
  if (specialFare === 'senior') fareDiscountPercent = 10;
  if (specialFare === 'armed_forces') fareDiscountPercent = 15;

  const basePrice = Math.round(rawBasePrice * cabinMultiplier * (1 - fareDiscountPercent / 100));

  // Generate 5 distinct flight options for this route
  const flights = AIRLINES.slice(0, 5).map((airline, idx) => {
    const flightSeed = getSeedNumber(`${from}-${to}-${safeDepartureDate}-${airline.code}-${idx}`);
    
    // Departure time spread (morning, afternoon, evening, night)
    const departureHour = 6 + (idx * 2.5 + (flightSeed % 3)) % 16;
    const departureMinute = (flightSeed % 12) * 5;
    const depTimeFormatted = `${String(Math.floor(departureHour)).padStart(2, '0')}:${String(departureMinute).padStart(2, '0')}`;
    
    // Duration and stops
    const isDirect = (flightSeed % 10) > 3; // 60% chance direct
    const stopCount = isDirect ? 0 : 1;
    const layoverMinutes = isDirect ? 0 : 80 + (flightSeed % 90);
    const totalDurationMinutes = baseMinutes + (isDirect ? 0 : layoverMinutes);
    
    // Arrival time calculation
    const totalMinutes = Math.floor(departureHour) * 60 + departureMinute + totalDurationMinutes;
    const arrHour = Math.floor((totalMinutes / 60) % 24);
    const arrMinute = totalMinutes % 60;
    const nextDay = Math.floor(totalMinutes / (24 * 60));
    const arrTimeFormatted = `${String(arrHour).padStart(2, '0')}:${String(arrMinute).padStart(2, '0')}`;

    // Airline price variation
    const priceVariance = (flightSeed % 65) - 25;
    const flightBasePrice = Math.max(99, basePrice + priceVariance + (isDirect ? 35 : -25));
    
    // Eco CO2 comparison
    const co2Reduction = (flightSeed % 28) - 10; // e.g. -14% or +5%
    
    // Layover city if stop
    const hubAirports = ['DXB', 'FRA', 'DOH', 'CDG', 'AMS'];
    const layoverCity = isDirect ? null : hubAirports[flightSeed % hubAirports.length];

    // Aircraft model
    const aircraft = AIRCRAFTS[flightSeed % AIRCRAFTS.length];
    const flightNumber = `${airline.code}-${100 + (flightSeed % 899)}`;

    // Fare tiers (Saver, Standard, Flex)
    const fareTiers = {
      saver: {
        name: 'Saver',
        price: flightBasePrice,
        baggage: 'Personal item + Carry-on (7kg)',
        seatSelection: 'Standard seat auto-assigned',
        cancellation: 'Non-refundable (fee applies for changes)',
        changeable: false
      },
      standard: {
        name: 'Standard Flex',
        price: flightBasePrice + 45,
        baggage: 'Carry-on (7kg) + 1 Checked Bag (23kg)',
        seatSelection: 'Free standard seat selection',
        cancellation: 'Free date change up to 24h before',
        changeable: true
      },
      flex: {
        name: 'Premium Flex',
        price: flightBasePrice + 115,
        baggage: 'Carry-on + 2 Checked Bags (32kg each)',
        seatSelection: 'Free premium or extra-legroom seat selection',
        cancellation: '100% Refundable + Priority check-in & boarding',
        changeable: true
      }
    };

    return {
      id: `fl-${airline.code}-${idx + 1}`,
      flightNumber,
      airline: {
        code: airline.code,
        name: airline.name,
        color: airline.color,
        bg: airline.bg,
        rating: airline.rating
      },
      aircraft,
      from,
      to,
      departureDate: safeDepartureDate,
      departureTime: depTimeFormatted,
      arrivalTime: arrTimeFormatted,
      durationMinutes: totalDurationMinutes,
      stops: stopCount,
      layoverCity,
      layoverMinutes,
      nextDay,
      price: flightBasePrice,
      currency: 'USD',
      co2Reduction,
      seatsRemaining: 3 + (flightSeed % 7),
      fareTiers,
      amenities: [
        'Free Wi-Fi (texting)',
        'In-seat USB & power outlet',
        '4K on-demand entertainment screen',
        'Complimentary meals & drinks'
      ]
    };
  });

  // Calculate smart fare rankings: Cheapest, Fastest, and Best Score
  const sortedByPrice = [...flights].sort((a, b) => a.price - b.price);
  const sortedByDuration = [...flights].sort((a, b) => a.durationMinutes - b.durationMinutes);
  
  // Best score = lowest composite penalty (price + 0.3 * duration)
  const scoredFlights = flights.map(f => ({
    ...f,
    bestScore: f.price * 0.7 + (f.durationMinutes / 60) * 45 + (f.stops * 60)
  }));
  const sortedByBest = [...scoredFlights].sort((a, b) => a.bestScore - b.bestScore);

  const cheapestFlight = sortedByPrice[0];
  const fastestFlight = sortedByDuration[0];
  const bestFlight = sortedByBest[0];

  // Distinct airlines with starting prices for sidebar filters
  const airlineSummary = AIRLINES.map(airline => {
    const airlineFlights = flights.filter(f => f.airline.code === airline.code);
    if (airlineFlights.length === 0) return null;
    const minP = Math.min(...airlineFlights.map(f => f.price));
    return {
      code: airline.code,
      name: airline.name,
      minPrice: minP,
      count: airlineFlights.length
    };
  }).filter(Boolean);

  // Generate 14-day lowest fare calendar
  const fareCalendar = generateFareCalendar(from, to, safeDepartureDate, basePrice);

  res.json({
    from,
    to,
    departureDate: safeDepartureDate,
    returnDate: returnDate || null,
    tripType,
    passengers: numPassengers,
    cabinClass,
    specialFare,
    totalFlights: flights.length,
    cheapestPrice: cheapestFlight?.price || 0,
    fastestPrice: fastestFlight?.price || 0,
    bestPrice: bestFlight?.price || 0,
    cheapestId: cheapestFlight?.id,
    fastestId: fastestFlight?.id,
    bestId: bestFlight?.id,
    flights,
    airlineSummary,
    fareCalendar
  });
});

// GET /api/flights/:id/seats - Generate 2D cabin seat layout for a specific flight
router.get('/:id/seats', (req, res) => {
  const flightId = req.params.id;
  const seed = getSeedNumber(flightId);

  // Cabin layout: 24 rows
  // Rows 1-2: First Class (1-2-1 layout, rows A, C, D, F)
  // Rows 3-6: Business Class (2-2-2 layout, rows A, B, C, D, E, F)
  // Rows 7-9: Extra Legroom Economy (3-3 layout, rows A, B, C, D, E, F)
  // Row 14: Emergency Exit Row (3-3 layout, extra legroom)
  // Rows 10-13, 15-24: Standard Economy (3-3 layout)

  const rows = [];
  const columns = ['A', 'B', 'C', 'D', 'E', 'F'];

  for (let r = 1; r <= 24; r++) {
    const rowSeats = [];
    const isFirstClass = r <= 2;
    const isBusiness = r >= 3 && r <= 6;
    const isExtraLegroom = (r >= 7 && r <= 9) || r === 14;
    const isExitRow = r === 14;

    let seatType = 'economy';
    let seatPrice = 0;

    if (isFirstClass) {
      seatType = 'first';
      seatPrice = 120;
    } else if (isBusiness) {
      seatType = 'business';
      seatPrice = 65;
    } else if (isExtraLegroom) {
      seatType = 'extra_legroom';
      seatPrice = 25;
    } else {
      seatType = 'standard';
      seatPrice = 0; // free standard seat
    }

    columns.forEach((col, cIdx) => {
      // In first class, only keep 4 seats (A, C, D, F)
      if (isFirstClass && (col === 'B' || col === 'E')) {
        return;
      }

      const seatSeed = getSeedNumber(`${flightId}-${r}${col}`);
      // ~35% seats pre-occupied
      const isOccupied = (seatSeed % 100) < 35;

      rowSeats.push({
        id: `${r}${col}`,
        row: r,
        col,
        type: seatType,
        price: seatPrice,
        isOccupied,
        isExitRow,
        isWindow: col === 'A' || col === 'F',
        isAisle: col === 'C' || col === 'D'
      });
    });

    rows.push({
      rowNumber: r,
      isExitRow,
      isFirstClass,
      isBusiness,
      isExtraLegroom,
      seats: rowSeats
    });
  }

  res.json({
    flightId,
    aircraft: 'Boeing 787-9 Dreamliner',
    totalRows: 24,
    rows
  });
});

// GET /api/flights/promos - List promotional codes
router.get('/promos/all', (req, res) => {
  res.json(promos);
});

// POST /api/flights/promos/validate - Check coupon code and calculate savings
router.post('/promos/validate', (req, res) => {
  const { code, amount } = req.body;
  if (!code || typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ valid: false, message: 'Please provide a valid promo code.' });
  }

  const normalizedCode = code.trim().toUpperCase();
  const promo = promos.find((p) => p.code.toUpperCase() === normalizedCode);
  if (!promo) {
    return res.status(404).json({ valid: false, message: 'Invalid coupon code. Try FLYSKY or SKYWINGS50.' });
  }

  const subtotal = Math.max(0, Number(amount) || 0);
  if (promo.minSpend && subtotal < promo.minSpend) {
    return res.status(400).json({
      valid: false,
      message: `Coupon requires minimum booking amount of $${promo.minSpend}.`
    });
  }

  let discount = 0;
  if (promo.discountType === 'percentage') {
    discount = Math.min((subtotal * promo.discountValue) / 100, promo.maxDiscount || 9999);
  } else {
    discount = promo.discountValue;
  }

  res.json({
    valid: true,
    code: promo.code,
    description: promo.description,
    discountAmount: Math.round(discount),
    finalAmount: Math.max(0, Math.round(subtotal - discount))
  });
});

export default router;
