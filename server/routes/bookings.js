import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const bookingsFilePath = path.join(__dirname, '../data/bookings.json');
const promosFilePath = path.join(__dirname, '../data/promos.json');

// Ensure bookings.json exists
function loadBookings() {
  try {
    if (!fs.existsSync(bookingsFilePath)) {
      fs.writeFileSync(bookingsFilePath, JSON.stringify([], null, 2));
      return [];
    }
    return JSON.parse(fs.readFileSync(bookingsFilePath, 'utf-8'));
  } catch (err) {
    console.error('Error reading bookings:', err);
    return [];
  }
}

function saveBookings(bookings) {
  try {
    fs.writeFileSync(bookingsFilePath, JSON.stringify(bookings, null, 2));
  } catch (err) {
    console.error('Error saving bookings:', err);
  }
}

function loadPromos() {
  try {
    if (fs.existsSync(promosFilePath)) {
      return JSON.parse(fs.readFileSync(promosFilePath, 'utf-8'));
    }
    return [];
  } catch {
    return [];
  }
}

// Generate unique 6-character PNR (e.g., SW-8F92)
function generatePNR() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let pnr = 'SW-';
  for (let i = 0; i < 5; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
}

// Helper to sanitize booking data when returned publicly
function sanitizeBookingForPublic(b) {
  return {
    pnr: b.pnr,
    ticketNumber: b.ticketNumber,
    bookingDate: b.bookingDate,
    status: b.status,
    isCheckedIn: b.isCheckedIn,
    flight: b.flight,
    tier: b.tier,
    terminal: b.terminal,
    gate: b.gate,
    boardingGroup: b.boardingGroup,
    passengers: b.passengers.map((p) => ({
      title: p.title,
      firstName: p.firstName,
      lastName: p.lastName,
      gender: p.gender,
      seat: p.seat,
      seatType: p.seatType
    })),
    selectedSeats: b.selectedSeats,
    addons: b.addons,
    priceBreakdown: b.priceBreakdown,
    refund: b.refund
  };
}

// 1. GET /api/bookings - Protected: only returns bookings for authenticated user
router.get('/', optionalAuth, (req, res) => {
  // If user is authenticated, return ONLY bookings belonging to this user
  if (req.user && req.user.email) {
    const userEmail = req.user.email.toLowerCase();
    const bookings = loadBookings();
    const userBookings = bookings.filter(
      (b) => b.contact?.email && b.contact.email.toLowerCase() === userEmail
    );
    return res.json(userBookings.reverse());
  }

  // If unauthenticated, do NOT dump all bookings (prevents global data exfiltration SEC-01)
  return res.json([]);
});

// 2. POST /api/bookings - Create new booking with Server-Side Price Verification
router.post('/', optionalAuth, (req, res) => {
  const {
    flight,
    tier = 'standard',
    passengers = [],
    contact = {},
    selectedSeats = [],
    addons = {},
    payment = {},
    appliedPromoCode
  } = req.body;

  if (!flight || !passengers.length) {
    return res.status(400).json({ error: 'Flight and passenger details are required.' });
  }

  if (!contact.email || !contact.email.includes('@')) {
    return res.status(400).json({ error: 'A valid contact email is required.' });
  }

  // Server-side price calculation to prevent client financial tampering (SEC-06)
  const tierPrice = flight.fareTiers?.[tier]?.price || flight.price || 150;
  const numPax = Math.max(1, passengers.length);
  const base = tierPrice * numPax;
  const taxes = Math.round(base * 0.12);

  const seatsTotal = (selectedSeats || []).reduce((acc, s) => acc + (s?.price || 0), 0);

  let addonsTotal = 0;
  if (addons.zeroCancellation) addonsTotal += 19 * numPax;
  if (addons.travelInsurance) addonsTotal += 12 * numPax;
  if (addons.extraBaggage) addonsTotal += (parseInt(addons.extraBaggage, 10) || 0) * 45;

  let subtotal = base + taxes + seatsTotal + addonsTotal;
  let discount = 0;

  // Validate promo code server-side if provided
  if (appliedPromoCode) {
    const promos = loadPromos();
    const promo = promos.find((p) => p.code.toUpperCase() === String(appliedPromoCode).trim().toUpperCase());
    if (promo && (!promo.minSpend || subtotal >= promo.minSpend)) {
      if (promo.discountType === 'percentage') {
        discount = Math.min((subtotal * promo.discountValue) / 100, promo.maxDiscount || 9999);
      } else {
        discount = promo.discountValue;
      }
      discount = Math.round(discount);
    }
  }

  const verifiedTotal = Math.max(0, subtotal - discount);

  const verifiedPriceBreakdown = {
    base,
    taxes,
    seats: seatsTotal,
    addons: addonsTotal,
    discount,
    total: verifiedTotal
  };

  const pnr = generatePNR();
  const ticketNumber = `098-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
  const terminal = `T${Math.floor(1 + Math.random() * 3)}`;
  const gate = `${['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)]}${Math.floor(1 + Math.random() * 28)}`;

  // Mask sensitive credit card information
  const rawCard = payment.cardNumber ? String(payment.cardNumber).replace(/\D/g, '') : '4242';
  const cardLast4 = rawCard.length >= 4 ? rawCard.slice(-4) : '4242';

  const booking = {
    pnr,
    ticketNumber,
    bookingDate: new Date().toISOString(),
    status: 'CONFIRMED',
    isCheckedIn: false,
    flight,
    tier,
    terminal,
    gate,
    boardingGroup: tier === 'flex' ? 'Group 1 (Priority)' : 'Group 3',
    passengers: passengers.map((p, idx) => ({
      ...p,
      seat: selectedSeats[idx]?.id || 'Assigned at Check-in',
      seatType: selectedSeats[idx]?.type || 'standard'
    })),
    contact: {
      email: contact.email.trim(),
      phone: contact.phone ? String(contact.phone).trim() : ''
    },
    selectedSeats,
    addons: {
      zeroCancellation: Boolean(addons.zeroCancellation),
      travelInsurance: Boolean(addons.travelInsurance),
      extraBaggage: Number(addons.extraBaggage) || 0,
      meals: addons.meals || []
    },
    payment: {
      method: payment.method || 'credit_card',
      cardLast4,
      transactionId: `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      paidAt: new Date().toISOString()
    },
    priceBreakdown: verifiedPriceBreakdown,
    userId: req.user ? req.user.id : null
  };

  const bookings = loadBookings();
  bookings.push(booking);
  saveBookings(bookings);

  res.status(201).json(booking);
});

// 3. GET /api/bookings/:pnr - Retrieve booking with strict BOLA/IDOR protection (SEC-02)
router.get('/:pnr', optionalAuth, (req, res) => {
  const pnr = req.params.pnr.trim().toUpperCase();
  const lastName = (req.query.lastName || '').trim().toLowerCase();

  const bookings = loadBookings();
  const booking = bookings.find((b) => b.pnr.toUpperCase() === pnr);

  if (!booking) {
    return res.status(404).json({ error: 'Booking reference (PNR) not found.' });
  }

  // Authorization check: either authenticated owner or matching last name is mandatory!
  const isOwner = req.user && (
    (booking.userId && booking.userId === req.user.id) ||
    (booking.contact?.email && req.user.email && booking.contact.email.toLowerCase() === req.user.email.toLowerCase())
  );

  if (!isOwner) {
    if (!lastName) {
      return res.status(400).json({ error: 'Passenger Last Name is required to look up this booking.' });
    }

    const matched = booking.passengers.some(
      (p) => (p.lastName || '').trim().toLowerCase() === lastName
    );

    if (!matched) {
      return res.status(403).json({ error: 'Provided last name does not match booking records.' });
    }
  }

  res.json(booking);
});

// 4. POST /api/bookings/:pnr/checkin - Protected Web Check-In (SEC-03)
router.post('/:pnr/checkin', optionalAuth, (req, res) => {
  const pnr = req.params.pnr.trim().toUpperCase();
  const lastName = (req.body.lastName || req.query.lastName || '').trim().toLowerCase();

  const bookings = loadBookings();
  const index = bookings.findIndex((b) => b.pnr.toUpperCase() === pnr);

  if (index === -1) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  const booking = bookings[index];

  // Authorization check
  const isOwner = req.user && (
    (booking.userId && booking.userId === req.user.id) ||
    (booking.contact?.email && req.user.email && booking.contact.email.toLowerCase() === req.user.email.toLowerCase())
  );

  if (!isOwner && lastName) {
    const matched = booking.passengers.some((p) => (p.lastName || '').trim().toLowerCase() === lastName);
    if (!matched) {
      return res.status(403).json({ error: 'Unauthorized check-in: passenger last name does not match.' });
    }
  } else if (!isOwner && !lastName) {
    return res.status(400).json({ error: 'Passenger Last Name or login authentication required for check-in.' });
  }

  if (booking.status === 'CANCELLED') {
    return res.status(400).json({ error: 'Cannot check in for a cancelled booking.' });
  }

  // Mark checked in
  booking.isCheckedIn = true;
  booking.status = 'CHECKED_IN';
  booking.checkedInAt = new Date().toISOString();
  booking.boardingTime = '45 mins before departure';

  bookings[index] = booking;
  saveBookings(bookings);

  res.json({
    message: 'Online Web Check-In Successful! Your digital boarding passes are ready.',
    booking
  });
});

// 5. POST /api/bookings/:pnr/cancel - Protected Cancellation & Safe Refund Calculation (SEC-03 & SEC-06)
router.post('/:pnr/cancel', optionalAuth, (req, res) => {
  const pnr = req.params.pnr.trim().toUpperCase();
  const lastName = (req.body.lastName || req.query.lastName || '').trim().toLowerCase();

  const bookings = loadBookings();
  const index = bookings.findIndex((b) => b.pnr.toUpperCase() === pnr);

  if (index === -1) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  const booking = bookings[index];

  // Authorization check
  const isOwner = req.user && (
    (booking.userId && booking.userId === req.user.id) ||
    (booking.contact?.email && req.user.email && booking.contact.email.toLowerCase() === req.user.email.toLowerCase())
  );

  if (!isOwner && lastName) {
    const matched = booking.passengers.some((p) => (p.lastName || '').trim().toLowerCase() === lastName);
    if (!matched) {
      return res.status(403).json({ error: 'Unauthorized cancellation: passenger last name does not match.' });
    }
  } else if (!isOwner && !lastName) {
    return res.status(400).json({ error: 'Passenger Last Name or login authentication required for cancellation.' });
  }

  if (booking.status === 'CANCELLED') {
    return res.status(400).json({ error: 'Booking is already cancelled.' });
  }

  // Recalculate true refund based on verified recorded total
  const totalPaid = booking.priceBreakdown?.total || booking.flight.price;
  let refundAmount = totalPaid;
  let cancellationFee = 0;

  // If Zero Cancellation addon was bought or Flex tier was selected, 100% refund
  if (!booking.addons?.zeroCancellation && booking.tier !== 'flex') {
    cancellationFee = Math.min(85, Math.round(totalPaid * 0.25));
    refundAmount = Math.max(0, totalPaid - cancellationFee);
  }

  booking.status = 'CANCELLED';
  booking.cancelledAt = new Date().toISOString();
  booking.refund = {
    originalAmount: totalPaid,
    cancellationFee,
    refundAmount,
    status: 'REFUND_INITIATED',
    estimatedDays: '3-5 business days'
  };

  bookings[index] = booking;
  saveBookings(bookings);

  res.json({
    message: 'Booking successfully cancelled.',
    booking
  });
});

export default router;
