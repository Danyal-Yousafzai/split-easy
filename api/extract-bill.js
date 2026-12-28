const VISION_PROMPT = `You are analyzing a photo of a Pakistani utility bill (electricity, gas, or water).

Your ONLY job is to find the TOTAL AMOUNT DUE in Pakistani Rupees.

Important context:
- The bill may contain both Urdu and English text.
- The amount may be handwritten or printed.
- There may be multiple numbers on the bill (meter readings, account numbers, previous balances). IGNORE THEM ALL.

Look specifically for labels like:
- "Total Amount Due"
- "Amount Payable"
- "Payable Within Due Date"
- "Current Charges"
- A large bold number near the bottom of the bill, usually preceded by "Rs." or "PKR"

RULES:
1. Return ONLY the number. No currency symbols. No commas. No text.
2. If there is a decimal (paisa), include it as a period (e.g., 4520.50).
3. If you see multiple possible totals, return the LARGEST one.
4. If you cannot find ANY amount with high confidence, return EXACTLY the word: "MANUAL"

Example valid responses:
4520
12750
893.50
MANUAL`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server missing GEMINI_API_KEY configuration.' });
  }

  const { imageBase64, mimeType } = req.body || {};
  if (
    typeof imageBase64 !== 'string' ||
    imageBase64.length === 0 ||
    typeof mimeType !== 'string' ||
    !mimeType.startsWith('image/')
  ) {
    return res.status(400).json({ error: 'Invalid request. Expected base64 image and image/* mimeType.' });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: VISION_PROMPT },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API call failed',
      });
    }

    const extractedText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'MANUAL';

    return res.status(200).json({ extractedText });
  } catch (err) {
    console.error('Bill extraction proxy error:', err);
    return res.status(500).json({ error: 'Failed to process bill image.' });
  }
}
