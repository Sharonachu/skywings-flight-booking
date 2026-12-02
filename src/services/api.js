const API_BASE = '/api';

function getAuthHeader(token) {
  if (token) return { Authorization: `Bearer ${token}` };
  const storedToken = typeof localStorage !== 'undefined' ? localStorage.getItem('skywings_token') : null;
  return storedToken ? { Authorization: `Bearer ${storedToken}` } : {};
}

export async function searchAirports(query = '') {
  const res = await fetch(`${API_BASE}/airports?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Failed to fetch airports');
  return res.json();
}

export async function searchFlights(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });

  const res = await fetch(`${API_BASE}/flights/search?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to search flights');
  return res.json();
}

export async function getFlightSeats(flightId) {
  const res = await fetch(`${API_BASE}/flights/${flightId}/seats`);
  if (!res.ok) throw new Error('Failed to fetch seat layout');
  return res.json();
}

export async function getPromos() {
  const res = await fetch(`${API_BASE}/flights/promos/all`);
  if (!res.ok) throw new Error('Failed to fetch promos');
  return res.json();
}

export async function validatePromo(code, amount) {
  const res = await fetch(`${API_BASE}/flights/promos/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: String(code || ''), amount: Number(amount) || 0 })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Promo validation failed');
  return data;
}

export async function createBooking(bookingData, token) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(token)
  };

  const res = await fetch(`${API_BASE}/bookings`, {
    method: 'POST',
    headers,
    body: JSON.stringify(bookingData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to process booking');
  return data;
}

export async function getAllBookings(token) {
  const res = await fetch(`${API_BASE}/bookings`, {
    headers: getAuthHeader(token)
  });
  if (!res.ok) throw new Error('Failed to retrieve bookings');
  return res.json();
}

export async function lookupBooking(pnr, lastName = '') {
  const res = await fetch(`${API_BASE}/bookings/${pnr}?lastName=${encodeURIComponent(lastName)}`, {
    headers: getAuthHeader()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Booking lookup failed');
  return data;
}

export async function checkinBooking(pnr, lastName = '') {
  const res = await fetch(`${API_BASE}/bookings/${pnr}/checkin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify({ lastName })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Web check-in failed');
  return data;
}

export async function cancelBooking(pnr, lastName = '') {
  const res = await fetch(`${API_BASE}/bookings/${pnr}/cancel`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify({ lastName })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Cancellation failed');
  return data;
}

// ================= AUTHENTICATION APIS =================

export async function loginUser(emailOrPhone, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrPhone, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function signupUser(userData) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Signup failed');
  return data;
}

export async function socialLogin(provider) {
  const res = await fetch(`${API_BASE}/auth/social`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Social login failed');
  return data;
}

export async function getCurrentUser(token) {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Session expired');
  return data;
}
