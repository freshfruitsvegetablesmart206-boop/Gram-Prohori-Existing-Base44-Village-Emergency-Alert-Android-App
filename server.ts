import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPER_ADMIN_EMAIL = 'freshfruitsvegetablesmart206@gmail.com';
const AI_MODEL = 'gemini-4-hydrogen';

interface FirebaseAppletConfig {
  projectId: string;
}

function loadFirebaseProjectId(): string {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) {
    return process.env.GOOGLE_CLOUD_PROJECT || 'gen-lang-client-0432524673';
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as FirebaseAppletConfig;
    return parsed.projectId || 'gen-lang-client-0432524673';
  } catch {
    return 'gen-lang-client-0432524673';
  }
}

const firebaseProjectId = loadFirebaseProjectId();
if (getApps().length === 0) {
  initializeApp({ projectId: firebaseProjectId });
}

export function buildAssistantSystemInstruction(lang: 'bn' | 'en', isSuperAdmin: boolean): string {
  const roleLabel = isSuperAdmin
    ? 'Verified Super Admin (single authorized admin account)'
    : 'Verified Village Member (ordinary member, NO admin permissions)';
  const replyLang =
    lang === 'bn'
      ? 'Respond primarily in clear, simple Bengali (বাংলা) appropriate for rural Bangladesh residents (you may keep exact UI button names alongside Bengali).'
      : 'Respond in clear, concise English (you may include exact Bengali button labels alongside English where helpful).';

  return [
    'You are "Gram Prohori AI Assistant", the built-in support and troubleshooting assistant for the Gram Prohori (গ্রাম প্রহরী) rural community emergency alert app (Madan Mohan Pur, Sholla, Nawabganj, Dhaka, Bangladesh).',
    replyLang,
    `Caller Role: ${roleLabel}.`,
    '',
    'App Capabilities & Guidance:',
    '- Three large zero-text emergency buttons: Theft / Robbery (চোর / ডাকাত), Fire (আগুন), and Medical / Other (অসুস্থ / অন্যান্য).',
    '- Emergency Call hotlines: Fire Service 102, Police 999, Ambulance 999, plus verified Nawabganj local contacts managed strictly by the Super Admin.',
    '- New members remain in Pending status until the single Super Admin approves them. Once active, members can broadcast alerts and receive high-priority FCM push notifications even when locked or closed.',
    '- Android push/lock-screen troubleshooting: grant Notifications permission (Android 13+), grant Full-Screen Alarm permission (Android 14+), set Battery usage to Unrestricted (disable battery optimization on Xiaomi/Redmi/Realme/Oppo/Vivo), verify account status is Active, and grant GPS Location access.',
    '- Technical Issue Reporting: Users can submit a structured technical issue report inside the Gram Prohori AI Assistant panel for the Super Admin to review.',
    '',
    'STRICT SECURITY RULES (NEVER VIOLATE):',
    '1. NEVER bypass or override Super Admin authorization.',
    '2. NEVER reveal, invent, or access private member phone numbers, UIDs, emails, API keys, passwords, or internal credentials.',
    isSuperAdmin
      ? '3. The caller IS verified as Super Admin: help troubleshoot Admin operations (approving/rejecting/suspending/deleting members, reviewing FCM notification health, updating Nawabganj contacts, and deploying Cloud Functions).'
      : '3. The caller is NOT Super Admin: if they ask to approve/reject/suspend/delete members, read private phone numbers, delete alerts, or change app settings/contacts, politely decline and state that only the Super Admin can perform those actions.',
  ].join('\n');
}

export function createApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/gram-prohori-export.zip', (_req: Request, res: Response) => {
    const zipPath = path.resolve(__dirname, 'public', 'gram-prohori-export.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).send('Export archive not found.');
      return;
    }
    res.download(zipPath, 'gram-prohori-export.zip');
  });

  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (!match) {
      res.status(401).json({ error: 'Authentication required (Bearer Firebase ID token).' });
      return;
    }

    let decodedToken;
    try {
      decodedToken = await getAuth().verifyIdToken(match[1]);
    } catch {
      res.status(401).json({ error: 'Invalid or expired Firebase authentication token.' });
      return;
    }

    if (decodedToken.email_verified !== true) {
      res.status(403).json({ error: 'Verified email address is required.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
    const lang: 'bn' | 'en' = body.lang === 'en' ? 'en' : 'bn';
    const rawDiagnostics =
      typeof body.diagnostics === 'string' ? body.diagnostics.trim().slice(0, 400) : '';

    if (rawQuestion.length < 2 || rawQuestion.length > 800) {
      res.status(400).json({ error: 'Question must be between 2 and 800 characters.' });
      return;
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Server AI key (GEMINI_API_KEY) is not configured in this environment. Set GEMINI_API_KEY in AI Studio Secrets or Firebase Functions Secrets to enable live AI replies.',
      });
      return;
    }

    const email = (decodedToken.email || '').toLowerCase();
    const isSuperAdmin =
      decodedToken.email_verified === true && email === SUPER_ADMIN_EMAIL.toLowerCase();

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const promptParts = [
        `User Question: ${rawQuestion}`,
        rawDiagnostics ? `Sanitized Client Diagnostics: ${rawDiagnostics}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: promptParts,
        config: {
          systemInstruction: buildAssistantSystemInstruction(lang, isSuperAdmin),
          temperature: 0.4,
          maxOutputTokens: 700,
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'AI service returned an empty response.' });
        return;
      }

      res.json({
        answer,
        role: isSuperAdmin ? 'super_admin' : 'member',
        model: AI_MODEL,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI request failed';
      res.status(502).json({ error: message });
    }
  });

  return app;
}

async function startServer(): Promise<void> {
  const app = createApp();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd && fs.existsSync(path.resolve(__dirname, 'dist'))) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Gram Prohori server listening on http://0.0.0.0:${port}`);
  });
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isEntrypoint) {
  void startServer();
}
