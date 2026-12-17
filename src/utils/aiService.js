const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

const MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
];

const requestGeminiModel = async (apiKey, model, userQuery) => {
  const endpoint = `${GEMINI_BASE_URL}/${model}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: userQuery }],
        },
      ],
    }),
  });

  const rawText = await response.text();
  let data = null;

  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    throw new Error(`${response.status}: ${rawText || 'Invalid response from Gemini'}`);
  }

  if (!response.ok) {
    const errMsg =
      data?.error?.message || data?.error || data?.message || `HTTP ${response.status}`;
    throw new Error(`${response.status}: ${errMsg}`);
  }

  const parts = data?.candidates?.[0]?.content?.parts;
  const reply = Array.isArray(parts)
    ? parts
        .map((part) => part?.text || '')
        .join('')
        .trim()
    : '';

  if (!reply) {
    throw new Error('Empty response received from Gemini.');
  }

  return reply;
};

export const askOmniStoreAI = async (userQuery) => {
  const apiKey =
    import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_HF_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY is missing in your .env file.');
  }

  const errors = [];

  for (const model of MODEL_CANDIDATES) {
    try {
      return await requestGeminiModel(apiKey, model, userQuery);
    } catch (error) {
      errors.push(`${model} -> ${error.message}`);
    }
  }

  throw new Error(errors.join(' | ') || 'Gemini request failed.');
};