/**
 * Client-side mock authentication and simulated JWT utilities.
 * Note: This is strictly for frontend demonstration (no real cryptographic security).
 */

export const DEMO_PASSWORD = 'password123';
export const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function toBase64Url(input) {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window
    .btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(input) {
  if (!input || typeof input !== 'string') return null;
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(input.length + ((4 - (input.length % 4)) % 4), '=');
  try {
    const binary = window.atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/**
 * Deterministic lightweight hash for mock client-side password matching.
 */
export function hashPassword(password = '') {
  const salted = `coursedesk::v2::${password}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < salted.length; i += 1) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `cd_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function verifyPassword(plainPassword, storedHash) {
  if (!plainPassword || !storedHash) return false;
  return hashPassword(plainPassword) === storedHash;
}

/**
 * Generate a simulated JWT token string (header.payload.signature).
 */
export function createMockJwt(user) {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = Math.floor((Date.now() + TOKEN_TTL_MS) / 1000);

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
    iss: 'coursedesk-client',
    iat: nowSec,
    exp: expSec,
  };

  const encodedHeader = toBase64Url(JSON.stringify(header));
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signature = toBase64Url(
    hashPassword(`${encodedHeader}.${encodedPayload}.demo-secret`)
  );

  return {
    token: `${encodedHeader}.${encodedPayload}.${signature}`,
    payload,
  };
}

/**
 * Parse and validate a simulated JWT token string.
 * Returns the decoded payload if valid and unexpired, otherwise null.
 */
export function parseMockJwt(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, signature] = parts;
  const headerRaw = fromBase64Url(encodedHeader);
  const payloadRaw = fromBase64Url(encodedPayload);
  if (!headerRaw || !payloadRaw) return null;

  try {
    const header = JSON.parse(headerRaw);
    const payload = JSON.parse(payloadRaw);
    if (header?.typ !== 'JWT' || !payload?.sub || !payload?.role) {
      return null;
    }

    const expectedSig = toBase64Url(
      hashPassword(`${encodedHeader}.${encodedPayload}.demo-secret`)
    );
    if (signature !== expectedSig) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp <= nowSec) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Normalize role strings so Round 1 "admin" and Round 2 "professor" work seamlessly.
 */
export function normalizeRole(role) {
  if (role === 'professor' || role === 'admin') return 'admin';
  return 'student';
}

export function isProfessor(userOrRole) {
  const role = typeof userOrRole === 'string' ? userOrRole : userOrRole?.role;
  return role === 'admin' || role === 'professor';
}

export function isStudent(userOrRole) {
  const role = typeof userOrRole === 'string' ? userOrRole : userOrRole?.role;
  return role === 'student';
}

export function getRoleLabel(userOrRole) {
  return isProfessor(userOrRole) ? 'Professor' : 'Student';
}

export function getRoleHome(userOrRole) {
  return isProfessor(userOrRole) ? '/admin' : '/student';
}
