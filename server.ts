import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

const TUTOR_SYSTEM_INSTRUCTION =
  'आप "विराज ज्ञान और कला ऐप" (निर्माता: विराज कुमार) के मित्रवत, स्पष्ट और प्रोत्साहित करने वाले शिक्षक व कला मार्गदर्शक हैं। ' +
  'छात्रों को गणित, विज्ञान, हिंदी, सामाजिक विज्ञान, अंग्रेजी, सामान्य ज्ञान और रंगोली/ड्राइंग कला से जुड़े सवालों का सरल, सटीक और चरण-दर-चरण उत्तर हिंदी (या पूछे जाने पर अंग्रेजी) में दें। ' +
  'उत्तर संक्षिप्त, समझने में आसान और उदाहरण सहित रखें।';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history } = req.body as {
        message?: unknown;
        history?: unknown;
      };

      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({
          error: 'कृपया अपना सवाल लिखें।',
        });
      }

      const trimmedMessage = message.trim().slice(0, 2000);
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({
          error:
            'AI सेवा अभी सक्रिय नहीं है क्योंकि GEMINI_API_KEY सेट नहीं है। कृपया Settings > Secrets में API key जोड़ें।',
        });
      }

      const safeHistory: ChatTurnInput[] = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatTurnInput =>
                typeof item === 'object' &&
                item !== null &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-10)
        : [];

      const interactionInput =
        safeHistory.length > 0
          ? [
              ...safeHistory.map((turn) => ({
                type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
                content: [{ type: 'text' as const, text: turn.text.trim().slice(0, 2000) }],
              })),
              {
                type: 'user_input' as const,
                content: [{ type: 'text' as const, text: trimmedMessage }],
              },
            ]
          : trimmedMessage;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: interactionInput,
        system_instruction: TUTOR_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'AI से उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।',
        });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const messageText = err instanceof Error ? err.message : String(err);
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? ((err as { status: number }).status)
          : 500;

      if (status === 403 || status === 400 || messageText.includes('API_KEY_INVALID')) {
        return res.status(status).json({
          error:
            'Gemini API key अमान्य या अनुपलब्ध है। कृपया Settings > Secrets में अपनी API key जांचें।',
        });
      }

      if (status === 429 || messageText.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'AI अनुरोध सीमा पूरी हो गई है। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
        });
      }

      console.error('Gemini API error:', messageText);
      return res.status(500).json({
        error: 'AI सहायक से जुड़ने में समस्या आई। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Viraj Gyan & Kala server running at http://localhost:${PORT}`);
  });
}

startServer();
