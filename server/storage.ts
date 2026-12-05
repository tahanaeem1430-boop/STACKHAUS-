import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_SITE_CONTENT } from '../src/data/defaultSiteData.ts';
import type { ClientInquiry, SiteContent } from '../src/types/site.ts';
import { mergeSiteContent } from '../src/utils/siteLogic.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readSiteContent(): Promise<SiteContent> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    return mergeSiteContent(DEFAULT_SITE_CONTENT, parsed);
  } catch {
    await fs.writeFile(CONTENT_FILE, JSON.stringify(DEFAULT_SITE_CONTENT, null, 2), 'utf8');
    return DEFAULT_SITE_CONTENT;
  }
}

export async function writeSiteContent(incoming: Partial<SiteContent>): Promise<SiteContent> {
  await ensureDataDir();
  const current = await readSiteContent();
  const merged = mergeSiteContent(current, incoming);
  await fs.writeFile(CONTENT_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

export async function resetSiteContent(): Promise<SiteContent> {
  await ensureDataDir();
  await fs.writeFile(CONTENT_FILE, JSON.stringify(DEFAULT_SITE_CONTENT, null, 2), 'utf8');
  return DEFAULT_SITE_CONTENT;
}

export async function readInquiries(): Promise<ClientInquiry[]> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(INQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClientInquiry[]) : [];
  } catch {
    return [];
  }
}

export async function appendInquiry(record: ClientInquiry): Promise<ClientInquiry[]> {
  await ensureDataDir();
  const existing = await readInquiries();
  const next = [record, ...existing].slice(0, 200);
  await fs.writeFile(INQUIRIES_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

export async function deleteInquiry(id: string): Promise<ClientInquiry[]> {
  await ensureDataDir();
  const existing = await readInquiries();
  const next = existing.filter((item) => item.id !== id);
  await fs.writeFile(INQUIRIES_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}
