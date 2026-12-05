import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

// Pre-hashed initial credential seed (salted scrypt digest, never plaintext)
const DEFAULT_SALT = '52a237a9b9883005d477c55092f0afb0';
const DEFAULT_HASH =
  '0e68d701603d32b4621baacb594c91c9038a41741a168659791de0d93e4f89d8d3501ffc5ceda32c18c575bf350806378366e10432a12644ae57637079fe3882';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

interface StoredAuthRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

function getSigningSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret || EPHEMERAL_SECRET;
}

export function hashPasscode(passcode: string, salt = crypto.randomBytes(16).toString('hex')): { salt: string; hash: string } {
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeMatchString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

async function readStoredAuth(): Promise<StoredAuthRecord> {
  try {
    const raw = await fs.readFile(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
  } catch {
    // Fall back to default seeded hash if file does not exist yet
  }
  return {
    salt: DEFAULT_SALT,
    hash: DEFAULT_HASH,
    updatedAt: new Date(0).toISOString(),
  };
}

export async function verifyAdminPasscode(candidate: string): Promise<boolean> {
  if (typeof candidate !== 'string' || !candidate.trim()) {
    return false;
  }
  const envOverride = process.env.ADMIN_PASSCODE?.trim();
  if (envOverride) {
    return timingSafeMatchString(candidate, envOverride);
  }
  const record = await readStoredAuth();
  const derived = crypto.scryptSync(candidate, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

export async function updateAdminPasscode(newPasscode: string): Promise<void> {
  if (typeof newPasscode !== 'string' || newPasscode.trim().length < 6) {
    throw new Error('New passcode must be at least 6 characters.');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const { salt, hash } = hashPasscode(newPasscode.trim());
  const payload: StoredAuthRecord = {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(AUTH_FILE, JSON.stringify(payload, null, 2), 'utf8');
}

export function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt, nonce })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Portal.' });
    return;
  }
  next();
}
