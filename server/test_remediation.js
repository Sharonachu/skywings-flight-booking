import { signToken, verifyTokenString } from './middleware/auth.js';
import { securityHeaders, createRateLimiter } from './middleware/security.js';

console.log('=== STARTING REMEDIATION VERIFICATION SUITE ===');

// Test 1: Cryptographic JWT
console.log('\n[Test 1] Testing RFC 7519 Cryptographic JWT Implementation:');
const payload = { id: 'usr_test', email: 'test@example.com' };
const token = signToken(payload, 3600);
console.log('Generated JWT:', token);
const verified = verifyTokenString(token);
if (verified && verified.id === 'usr_test' && verified.email === 'test@example.com') {
  console.log('✅ PASS: JWT signed and verified with claims matching.');
} else {
  console.error('❌ FAIL: JWT verification failed.');
  process.exit(1);
}

// Test 1b: Forged JWT rejection
const forged = 'skywings_jwt_usr_001_12345';
const forgedResult = verifyTokenString(forged);
if (forgedResult === null) {
  console.log('✅ PASS: Forged pseudo-token correctly rejected.');
} else {
  console.error('❌ FAIL: Forged token was accepted!');
  process.exit(1);
}

// Test 1c: Tampered JWT signature rejection
const tampered = token.slice(0, -5) + 'AAAAA';
const tamperedResult = verifyTokenString(tampered);
if (tamperedResult === null) {
  console.log('✅ PASS: Tampered signature correctly rejected.');
} else {
  console.error('❌ FAIL: Tampered signature was accepted!');
  process.exit(1);
}

// Test 2: Security Headers
console.log('\n[Test 2] Testing Security Headers Middleware:');
const headers = {};
const mockRes = {
  setHeader: (k, v) => { headers[k] = v; },
  removeHeader: (k) => { delete headers[k]; }
};
securityHeaders({}, mockRes, () => {});
if (headers['X-Frame-Options'] === 'SAMEORIGIN' &&
    headers['X-Content-Type-Options'] === 'nosniff' &&
    headers['Content-Security-Policy']) {
  console.log('✅ PASS: All critical security headers configured correctly.');
} else {
  console.error('❌ FAIL: Security headers missing.');
  process.exit(1);
}

// Test 3: Rate Limiter
console.log('\n[Test 3] Testing Sliding Window Rate Limiter:');
const limiter = createRateLimiter({ windowMs: 1000, max: 2 });
let blocked = false;
const req = { headers: {}, socket: { remoteAddress: '127.0.0.1' } };
const res = {
  setHeader: () => {},
  status: (code) => ({
    json: (data) => {
      if (code === 429) blocked = true;
    }
  })
};

limiter(req, res, () => {}); // Request 1
limiter(req, res, () => {}); // Request 2
limiter(req, res, () => {}); // Request 3 - should be blocked
if (blocked) {
  console.log('✅ PASS: Rate limiter correctly blocked excess requests with HTTP 429.');
} else {
  console.error('❌ FAIL: Rate limiter failed to block excess requests.');
  process.exit(1);
}

console.log('\n=== ALL REMEDIATION VERIFICATION TESTS PASSED SUCCESSFULLY ===');
