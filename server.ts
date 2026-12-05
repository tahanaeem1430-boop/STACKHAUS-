import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  requireAdminAuth,
  signAdminToken,
  updateAdminPasscode,
  verifyAdminPasscode,
} from './server/auth.ts';
import { runMultilingualAgentTurn, type ChatTurn } from './server/gemini.ts';
import {
  appendInquiry,
  deleteInquiry,
  readInquiries,
  readSiteContent,
  resetSiteContent,
  writeSiteContent,
} from './server/storage.ts';
import type { SiteContent, SupportedLanguageCode } from './src/types/site.ts';
import { createInquiryRecord, validateInquiry } from './src/utils/siteLogic.ts';

const PORT = Number(process.env.PORT ?? 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Public: Read live STACKHAUS site content
  app.get('/api/site-content', async (_req, res) => {
    try {
      const content = await readSiteContent();
      res.json(content);
    } catch (error) {
      console.error('Failed to read site content:', error);
      res.status(500).json({ error: 'Unable to load website content.' });
    }
  });

  // Public: Submit contact / package inquiry
  app.post('/api/inquiries', async (req, res) => {
    try {
      const body = req.body ?? {};
      const validation = validateInquiry({
        name: String(body.name ?? ''),
        email: String(body.email ?? ''),
        phone: String(body.phone ?? ''),
        selectedPackage: String(body.selectedPackage ?? ''),
        message: String(body.message ?? ''),
      });

      if (!validation.valid) {
        res.status(400).json({ error: 'Please fix the highlighted fields.', fieldErrors: validation.errors });
        return;
      }

      const record = createInquiryRecord({
        name: String(body.name),
        email: String(body.email),
        phone: String(body.phone ?? ''),
        selectedPackage: String(body.selectedPackage ?? 'General Consultation'),
        message: String(body.message),
      });

      await appendInquiry(record);
      res.status(201).json({ ok: true, inquiry: record });
    } catch (error) {
      console.error('Failed to submit inquiry:', error);
      res.status(500).json({ error: 'Unable to submit inquiry right now.' });
    }
  });

  // Public: Multilingual Gemini AI Concierge
  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body ?? {};
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }
      if (message.length > 2000) {
        res.status(400).json({ error: 'Message is too long (maximum 2000 characters).' });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const history: ChatTurn[] = rawHistory
        .filter(
          (item: unknown): item is { role: 'user' | 'assistant'; text: string } =>
            typeof item === 'object' &&
            item !== null &&
            ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
            typeof (item as ChatTurn).text === 'string'
        )
        .slice(-10);

      const allowedLangs: SupportedLanguageCode[] = ['auto', 'en', 'ur', 'hi', 'ja', 'de', 'nl', 'ar'];
      const preferredLanguage: SupportedLanguageCode = allowedLangs.includes(body.preferredLanguage)
        ? body.preferredLanguage
        : 'auto';

      const siteContent = await readSiteContent();
      const reply = await runMultilingualAgentTurn({
        message,
        history,
        preferredLanguage,
        siteContent,
      });

      res.json({ reply });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unable to reach Gemini AI service.';
      console.error('Gemini chat error:', errMsg);
      const status = errMsg.includes('GEMINI_API_KEY') ? 503 : 502;
      res.status(status).json({ error: errMsg });
    }
  });

  // Admin: Login with passcode
  app.post('/api/admin/login', async (req, res) => {
    try {
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const isValid = await verifyAdminPasscode(passcode);
      if (!isValid) {
        res.status(401).json({ error: 'Invalid admin password. Please check your passcode and try again.' });
        return;
      }
      const session = signAdminToken();
      res.json(session);
    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({ error: 'Authentication check failed.' });
    }
  });

  // Admin: Verify active Bearer token
  app.get('/api/admin/session', requireAdminAuth, (_req, res) => {
    res.json({ authenticated: true });
  });

  // Admin: Save updated site content
  app.put('/api/admin/content', requireAdminAuth, async (req, res) => {
    try {
      const payload = req.body as Partial<SiteContent>;
      if (!payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'Invalid site content payload.' });
        return;
      }
      const updated = await writeSiteContent(payload);
      res.json(updated);
    } catch (error) {
      console.error('Failed to update site content:', error);
      res.status(500).json({ error: 'Unable to save site changes.' });
    }
  });

  // Admin: Reset site content to factory STACKHAUS defaults
  app.post('/api/admin/reset-content', requireAdminAuth, async (_req, res) => {
    try {
      const defaults = await resetSiteContent();
      res.json(defaults);
    } catch (error) {
      console.error('Failed to reset site content:', error);
      res.status(500).json({ error: 'Unable to reset site content.' });
    }
  });

  // Admin: List and delete client inquiries
  app.get('/api/admin/inquiries', requireAdminAuth, async (_req, res) => {
    try {
      const inquiries = await readInquiries();
      res.json({ inquiries });
    } catch (error) {
      console.error('Failed to read inquiries:', error);
      res.status(500).json({ error: 'Unable to read inquiries.' });
    }
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    try {
      const inquiries = await deleteInquiry(req.params.id);
      res.json({ inquiries });
    } catch (error) {
      console.error('Failed to delete inquiry:', error);
      res.status(500).json({ error: 'Unable to delete inquiry.' });
    }
  });

  // Admin: Rotate Admin password
  app.post('/api/admin/change-password', requireAdminAuth, async (req, res) => {
    try {
      const newPasscode = typeof req.body?.newPasscode === 'string' ? req.body.newPasscode.trim() : '';
      if (newPasscode.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }
      await updateAdminPasscode(newPasscode);
      res.json({ ok: true });
    } catch (error) {
      console.error('Failed to update password:', error);
      res.status(500).json({ error: 'Unable to update admin password.' });
    }
  });

  if (IS_PRODUCTION && fs.existsSync(path.resolve(process.cwd(), 'dist'))) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STACKHAUS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start STACKHAUS server:', err);
  process.exit(1);
});
