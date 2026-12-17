import { fetchProductsFromDB } from './productService';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

const MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
];

const formatProductsForPrompt = (products) => {
  if (!Array.isArray(products) || products.length === 0) {
    return 'CURRENT STORE INVENTORY: Empty (0 products currently available in the database).';
  }

  const lines = products.map((item, index) => {
    const name = item?.name || item?.title || 'Unnamed Product';
    const category = item?.category || 'General';
    const price =
      item?.price !== undefined && item?.price !== null && item?.price !== ''
        ? `$${item.price}`
        : 'Price not listed';
    const description = item?.description ? ` — ${item.description}` : '';
    return `${index + 1}. ${name} | Category: ${category} | Price: ${price}${description}`;
  });

  return `CURRENT STORE INVENTORY (${products.length} product(s) available):\n${lines.join('\n')}`;
};

const buildStorePrompt = (userQuery, products) => {
  const inventoryText = formatProductsForPrompt(products);

  return `You are the official AI Assistant for OmniStore.
Answer strictly based on the store's current product inventory below. Do NOT invent or assume any products that are not listed.

Rules:
1. If the inventory has 0 products and the user asks about available products or what to buy, clearly state that there are currently no products available in the store.
2. When products exist, list or recommend only matching items from the inventory with their name, category, and price when helpful.
3. Keep answers clear, concise, and helpful for OmniStore shoppers, matching the user's language (Roman Urdu, Urdu, or English).
4. If a question is unrelated to OmniStore or its products, politely note that you can only help with OmniStore products and shopping, and mention current product availability.

${inventoryText}

Customer Message: ${userQuery}`;
};

const requestGeminiModel = async (apiKey, model, promptText) => {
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
          parts: [{ text: promptText }],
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

export const askOmniStoreAI = async (userQuery, productsOverride = null) => {
  const apiKey =
    import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_HF_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY is missing in your .env file.');
  }

  let products = Array.isArray(productsOverride) ? productsOverride : null;

  if (!products) {
    try {
      products = await fetchProductsFromDB();
    } catch {
      products = [];
    }
  }

  const promptText = buildStorePrompt(userQuery, products || []);
  const errors = [];

  for (const model of MODEL_CANDIDATES) {
    try {
      return await requestGeminiModel(apiKey, model, promptText);
    } catch (error) {
      errors.push(`${model} -> ${error.message}`);
    }
  }

  throw new Error(errors.join(' | ') || 'Gemini request failed.');
};