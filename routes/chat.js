import { Router } from 'express';

const router = Router();

const GROQ_BACKEND = process.env.GROQ_BACKEND_URL || 'https://takuai-1.onrender.com/api/chat';

/**
 * POST /api/chat
 * Proxies the request server-to-server to the Render Groq backend.
 * This avoids CORS issues (browser never calls Render directly) and also
 * means a Render cold-start can be handled with a longer server-side timeout
 * rather than the browser giving up early.
 */
router.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array required' });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000); // 30s — covers Render cold starts

    const upstream = await fetch(GROQ_BACKEND, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!upstream.ok) {
      const text = await upstream.text();
      console.error(`Groq backend error ${upstream.status}:`, text);
      return res.status(502).json({ error: 'AI backend returned an error. Please try again.' });
    }

    const data = await upstream.json();
    res.json(data); // forward the { reply: '...' } response as-is

  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'The AI is waking up — it may be cold starting. Please try again in a few seconds.' });
    }
    console.error('Chat proxy error:', err);
    res.status(500).json({ error: 'Could not reach the AI backend.' });
  }
});

export default router;
