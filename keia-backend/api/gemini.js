// api/gemini.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { prompt, model = 'gemini-pro' } = req.body || {};
    if (!prompt) return res.status(400).json({ error: 'Missing prompt in body' });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const body = {
      content: [
        { role: "user", parts: [{ text: prompt }] }
      ],
      temperature: 0.2,
      maxOutputTokens: 512
    };

    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!r.ok) {
      const txt = await r.text();
      console.error('Gemini non-ok:', r.status, txt);
      return res.status(502).json({ error: 'Error from Gemini', details: txt });
    }

    const data = await r.json();
    return res.status(200).json({ ok: true, data });
  } catch (err) {
    console.error('Function error:', err);
    return res.status(500).json({ error: 'Internal server error', message: err.message });
  }
}
