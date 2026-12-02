import express from 'express';
import crypto from 'crypto';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

/**
 * Cryptographic Password Hashing & Salt Verification via Node.js crypto.scrypt
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

function verifyPassword(password, storedPasswordHash) {
  try {
    const [salt, key] = storedPasswordHash.split(':');
    if (!salt || !key) return false;

    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = crypto.scryptSync(password, salt, 64);

    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch {
    return false;
  }
}

// Initial Mock Database with securely hashed passwords
let users = [
  {
    id: 'usr_001',
    name: 'Sharon Roy',
    email: 'sharon@example.com',
    passwordHash: hashPassword('password123'),
    phone: '+91 98765 43210',
    miles: 14850,
    tier: 'Gold Frequent Flyer',
    passport: 'A84729105',
    nationality: 'India',
    memberSince: '2023-04-12',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'usr_002',
    name: 'Alex Morgan',
    email: 'demo@skywings.com',
    passwordHash: hashPassword('demo123'),
    phone: '+1 (555) 321-9876',
    miles: 8200,
    tier: 'Silver Member',
    passport: 'K99214721',
    nationality: 'United States',
    memberSince: '2024-01-18',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  }
];

// Helper to strip sensitive credentials
export const sanitizeUser = (u) => {
  const { password, passwordHash, ...safeUser } = u;
  return safeUser;
};

export const findUserById = (id) => users.find((u) => u.id === id);
export const findUserByEmail = (email) => users.find((u) => u.email.toLowerCase() === email.toLowerCase());

// 1. POST /api/auth/login
router.post('/login', (req, res) => {
  const { password } = req.body;
  const emailOrPhone = req.body.emailOrPhone || req.body.email;

  if (!emailOrPhone || typeof emailOrPhone !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Please provide both email/phone and password.' });
  }

  const query = emailOrPhone.trim().toLowerCase();
  const user = users.find(
    (u) =>
      u.email.toLowerCase() === query ||
      (u.phone && u.phone.replace(/\D/g, '') === query.replace(/\D/g, ''))
  );

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email/phone or password. Please try again.' });
  }

  // Issue cryptographic signed JWT
  const token = signToken({
    id: user.id,
    email: user.email,
    name: user.name
  });

  res.json({
    success: true,
    message: `Welcome back, ${user.name.split(' ')[0]}!`,
    user: sanitizeUser(user),
    token
  });
});

// 2. POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { name, email, password, phone, joinClub } = req.body;

  if (!name || typeof name !== 'string' || !email || typeof email !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  }

  // Create new user profile with securely hashed password
  const newUser = {
    id: `usr_${Date.now().toString(36)}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    phone: phone && typeof phone === 'string' ? phone.trim() : '',
    miles: joinClub !== false ? 1000 : 0, // 1,000 bonus welcome miles
    tier: joinClub !== false ? 'Silver Club Member' : 'Standard Member',
    passport: '',
    nationality: 'India',
    memberSince: new Date().toISOString().split('T')[0],
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=2563eb&color=fff&bold=true`
  };

  users.push(newUser);

  const token = signToken({
    id: newUser.id,
    email: newUser.email,
    name: newUser.name
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully! 1,000 bonus miles added to your account.',
    user: sanitizeUser(newUser),
    token
  });
});

// 3. POST /api/auth/social
router.post('/social', (req, res) => {
  const { provider } = req.body; // 'google' | 'apple'
  if (!provider || (provider !== 'google' && provider !== 'apple')) {
    return res.status(400).json({ error: 'Invalid social authentication provider.' });
  }

  const providerName = provider === 'apple' ? 'Apple ID' : 'Google';
  const socialEmail = provider === 'apple' ? 'traveler.apple@icloud.com' : 'traveler.google@gmail.com';

  // Check if existing social account already exists to avoid duplicate memory explosion
  let user = users.find((u) => u.email.toLowerCase() === socialEmail.toLowerCase());

  if (!user) {
    user = {
      id: `usr_${provider}_${Date.now().toString(36)}`,
      name: provider === 'apple' ? 'Apple Traveler' : 'Google Traveler',
      email: socialEmail,
      passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
      phone: '+91 98000 12345',
      miles: 1500,
      tier: 'Silver Club Member',
      passport: '',
      nationality: 'India',
      memberSince: new Date().toISOString().split('T')[0],
      avatar:
        provider === 'google'
          ? 'https://lh3.googleusercontent.com/a/default-user=s96-c'
          : 'https://ui-avatars.com/api/?name=Apple+User&background=000&color=fff'
    };
    users.push(user);
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    name: user.name
  });

  res.json({
    success: true,
    message: `Signed in successfully via ${providerName}!`,
    user: sanitizeUser(user),
    token
  });
});

// 4. GET /api/auth/me (Protected with Cryptographic Verification)
router.get('/me', requireAuth, (req, res) => {
  const user = users.find((u) => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({ error: 'User account not found.' });
  }

  res.json({
    user: sanitizeUser(user)
  });
});

export default router;
